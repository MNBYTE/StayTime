export interface LeaderboardEntry {
  rank: number;
  username: string;
  totalTime: number; // in seconds
  sessions: number;
}

export const mockLeaderboard: LeaderboardEntry[] = [
  { rank: 1, username: "ZenMaster", totalTime: 18720, sessions: 42 },
  { rank: 2, username: "StillWaters", totalTime: 15300, sessions: 35 },
  { rank: 3, username: "PresentMoment", totalTime: 12600, sessions: 28 },
  { rank: 4, username: "NoDistraction", totalTime: 10800, sessions: 24 },
  { rank: 5, username: "CalmMind", totalTime: 9000, sessions: 20 },
  { rank: 6, username: "FocusedOne", totalTime: 7200, sessions: 18 },
  { rank: 7, username: "Mindful_User", totalTime: 5400, sessions: 15 },
  { rank: 8, username: "PatientSoul", totalTime: 4500, sessions: 12 },
  { rank: 9, username: "SteadyBreath", totalTime: 3600, sessions: 10 },
  { rank: 10, username: "QuietTime", totalTime: 2700, sessions: 8 },
  { rank: 11, username: "InTheZone", totalTime: 1800, sessions: 6 },
  { rank: 12, username: "StayStrong", totalTime: 1200, sessions: 4 },
];
