import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../../db/pool.js';
import { EmailService } from '../services/emailService.js';

export const signup = async (req, res) => {
  const { username, email, password } = req.body;

  // Basic validation
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email, and password are required' });
  }

  if (username.length < 3 || username.length > 50) {
    return res.status(400).json({ error: 'Username must be between 3 and 50 characters' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  try {
    // Check if user exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS));
    const passwordHash = await bcrypt.hash(password, salt);

    // Generate 6-digit verification code
    const verificationCode = EmailService.generateVerificationCode();
    const verificationCodeExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Create user (email not verified yet)
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, verification_code, verification_code_expires)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, username, email, email_verified`,
      [username, email, passwordHash, verificationCode, verificationCodeExpires]
    );

    const user = result.rows[0];

    // Send verification email
    try {
      await EmailService.sendVerificationEmail(email, verificationCode, username);
      console.log(`✅ Verification email sent to ${email}`);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Don't fail the signup, just log it
    }

    res.status(201).json({
      success: true,
      message: 'Account created. Please check your email for the verification code.',
      requires_verification: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        email_verified: user.email_verified
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    // Find user with verification info
    const result = await pool.query(
      `SELECT id, username, email, password_hash, email_verified, 
              verification_code, verification_code_expires
       FROM users WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if email is verified
    if (!user.email_verified) {
      // Check if verification code expired, generate new one if needed
      let verificationCode = user.verification_code;
      let verificationCodeExpires = user.verification_code_expires;
      
      if (!verificationCode || new Date() > verificationCodeExpires) {
        verificationCode = EmailService.generateVerificationCode();
        verificationCodeExpires = new Date(Date.now() + 15 * 60 * 1000);
        
        await pool.query(
          `UPDATE users 
           SET verification_code = $1, verification_code_expires = $2 
           WHERE id = $3`,
          [verificationCode, verificationCodeExpires, user.id]
        );
        
        // Resend verification email
        try {
          await EmailService.sendVerificationEmail(email, verificationCode, user.username);
          console.log(`✅ Resent verification email to ${email}`);
        } catch (emailError) {
          console.error('Failed to resend verification email:', emailError);
        }
      }
      
      return res.status(403).json({
        error: 'Email verification required',
        requires_verification: true,
        message: 'Please check your email for the verification code'
      });
    }

    // Generate JWT (only for verified users)
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        email_verified: user.email_verified
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        email_verified: user.email_verified
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const verifyEmail = async (req, res) => {
  const { email, code } = req.body;

  if (!email || !code) {
    return res.status(400).json({ error: 'Email and verification code are required' });
  }

  try {
    // Find user and check verification code
    const result = await pool.query(
      `UPDATE users 
       SET email_verified = TRUE, 
           verification_code = NULL,
           verification_code_expires = NULL,
           updated_at = NOW()
       WHERE email = $1 
         AND verification_code = $2
         AND verification_code_expires > NOW()
         AND email_verified = FALSE
       RETURNING id, username, email, email_verified`,
      [email, code]
    );

    if (result.rows.length === 0) {
      // Check if already verified
      const checkUser = await pool.query(
        'SELECT email_verified FROM users WHERE email = $1',
        [email]
      );
      
      if (checkUser.rows.length > 0 && checkUser.rows[0].email_verified) {
        return res.status(400).json({ error: 'Email is already verified' });
      }
      
      return res.status(400).json({ error: 'Invalid or expired verification code' });
    }

    const user = result.rows[0];

    // Generate JWT after successful verification
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        email_verified: user.email_verified
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: 'Email verified successfully! You can now access Competitive Mode.',
      token,
      user: user
    });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
};

export const resendVerification = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    // Find user
    const result = await pool.query(
      'SELECT id, username, email, email_verified FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];

    if (user.email_verified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }

    // Generate new 6-digit code
    const verificationCode = EmailService.generateVerificationCode();
    const verificationCodeExpires = new Date(Date.now() + 15 * 60 * 1000);

    // Update user with new code
    await pool.query(
      `UPDATE users 
       SET verification_code = $1, verification_code_expires = $2 
       WHERE id = $3`,
      [verificationCode, verificationCodeExpires, user.id]
    );

    // Send new verification email
    try {
      await EmailService.sendVerificationEmail(email, verificationCode, user.username);
      res.json({
        success: true,
        message: 'New verification code sent to your email'
      });
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      res.status(500).json({ error: 'Failed to send verification email' });
    }
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: 'Failed to resend verification code' });
  }
};