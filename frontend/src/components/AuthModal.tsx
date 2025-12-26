import { useState } from "react";
import PixelModal from "./PixelModal";
import PixelButton from "./PixelButton";
import { useAuth } from "@/contexts/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type AuthStep = "choice" | "login" | "signup" | "verify";

const AuthModal = ({ isOpen, onClose, onSuccess }: AuthModalProps) => {
  const { login, signup, verify, resendVerification } = useAuth();
  
  const [step, setStep] = useState<AuthStep>("choice");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const resetForm = () => {
    setStep("choice");
    setUsername("");
    setEmail("");
    setPassword("");
    setVerificationCode("");
    setError("");
    setIsLoading(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    setIsLoading(true);
    setError("");
    const result = await login(email, password);
    if (result.requiresVerification) {
      setStep("verify");
    } else if (result.success) {
      onSuccess();
      resetForm();
    } else {
      setError(result.error || "Login failed");
    }
    setIsLoading(false);
  };

  const handleSignup = async () => {
    if (!username || username.length < 3) {
      setError("Username must be at least 3 characters");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setIsLoading(true);
    setError("");
    const result = await signup(username, email, password);
    if (result.success) {
      setStep("verify");
    } else {
      setError(result.error || "Signup failed");
    }
    setIsLoading(false);
  };

  const handleVerify = async () => {
    if (verificationCode.length !== 6) return;
    setIsLoading(true);
    setError("");
    const result = await verify(email, verificationCode);
    if (result.success) {
      onSuccess();
      resetForm();
    } else {
      setError(result.error || "Verification failed");
    }
    setIsLoading(false);
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    await resendVerification(email);
    setResendCooldown(60);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <PixelModal isOpen={isOpen} onClose={handleClose} title="Join the Competition">
      <div className="space-y-6">
        {step === "choice" && (
          <>
            <p className="text-pixel-sm text-muted-foreground">Sign in or create an account.</p>
            <div className="flex flex-col gap-3">
              <PixelButton onClick={() => setStep("login")}>Sign In</PixelButton>
              <PixelButton variant="secondary" onClick={() => setStep("signup")}>Create Account</PixelButton>
            </div>
          </>
        )}

        {step === "login" && (
          <>
            <div className="space-y-4">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full p-3 bg-secondary border-4 border-border text-pixel-base font-pixel focus:outline-none focus:border-primary" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full p-3 bg-secondary border-4 border-border text-pixel-base font-pixel focus:outline-none focus:border-primary" />
            </div>
            {error && <p className="text-pixel-sm text-destructive">{error}</p>}
            <div className="flex justify-between pt-4 border-t-2 border-border">
              <PixelButton variant="ghost" onClick={() => setStep("choice")}>Back</PixelButton>
              <PixelButton onClick={handleLogin} disabled={isLoading}>{isLoading ? "..." : "Sign In"}</PixelButton>
            </div>
          </>
        )}

        {step === "signup" && (
          <>
            <div className="space-y-4">
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" maxLength={20} className="w-full p-3 bg-secondary border-4 border-border text-pixel-base font-pixel focus:outline-none focus:border-primary" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full p-3 bg-secondary border-4 border-border text-pixel-base font-pixel focus:outline-none focus:border-primary" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (8+ chars)" className="w-full p-3 bg-secondary border-4 border-border text-pixel-base font-pixel focus:outline-none focus:border-primary" />
            </div>
            {error && <p className="text-pixel-sm text-destructive">{error}</p>}
            <div className="flex justify-between pt-4 border-t-2 border-border">
              <PixelButton variant="ghost" onClick={() => setStep("choice")}>Back</PixelButton>
              <PixelButton onClick={handleSignup} disabled={isLoading}>{isLoading ? "..." : "Create"}</PixelButton>
            </div>
          </>
        )}

        {step === "verify" && (
          <>
            <p className="text-pixel-sm text-muted-foreground">Check your email for the 6-digit code.</p>
            <input type="text" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" maxLength={6} className="w-full p-3 bg-secondary border-4 border-border text-pixel-lg font-pixel tracking-[0.5em] text-center focus:outline-none focus:border-primary" />
            <button onClick={handleResend} disabled={resendCooldown > 0} className="text-pixel-xs text-muted-foreground hover:text-foreground disabled:opacity-50">
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
            </button>
            {error && <p className="text-pixel-sm text-destructive">{error}</p>}
            <div className="flex justify-between pt-4 border-t-2 border-border">
              <PixelButton variant="ghost" onClick={() => setStep("choice")}>Back</PixelButton>
              <PixelButton onClick={handleVerify} disabled={isLoading || verificationCode.length !== 6}>{isLoading ? "..." : "Verify"}</PixelButton>
            </div>
          </>
        )}
      </div>
    </PixelModal>
  );
};

export default AuthModal;
