import type { SchoolLevel } from '@/app/lib/school-level';
export type { SchoolLevel };

export interface ClassItem {
  id: string;
  name: string;
  subject: string;
  schoolLevel: string;
  code: string;
  teacherName: string;
  teacherUsername: string;
  teacherAvatarUrl?: string | null;
  bannerTheme: 'cyan' | 'purple' | 'emerald' | 'amber';
  students: string[];
  createdAt: string;
}

export type ContentType = 'Materi' | 'Tugas' | 'Ulangan' | 'Pengumuman';

export interface AttachmentFile {
  name: string;
  url: string;
  type: string;
  size?: number;
  isRisky?: boolean;
  warningMessage?: string;
}

export interface ClassComment {
  id: string;
  authorUsername: string;
  authorName: string;
  authorRole: string;
  message: string;
  createdAt: string;
}

export interface PrivateComment {
  id: string;
  studentUsername: string;
  senderUsername: string;
  senderName: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

export interface QuizSubmissionResult {
  quizCode: string;
  quizTitle: string;
  correctCount: number;
  totalQuestions: number;
  score: number;
}

export interface StudentSubmission {
  studentUsername: string;
  studentName: string;
  files: AttachmentFile[];
  note?: string;
  submittedAt: string;
  isLate?: boolean;
  status: 'submitted' | 'accepted' | 'returned' | 'unsubmitted';
  grade?: number;
  feedback?: string;
  gradedAt?: string;
  quizResult?: QuizSubmissionResult;
}

export interface ClassContentItem {
  id: string;
  classId: string;
  type: ContentType;
  title: string;
  description: string;
  authorUsername: string;
  authorName: string;
  createdAt: string;
  dueDate?: string;
  dueTime?: string;
  allowLateSubmission?: boolean;
  linkUrl?: string;
  attachments?: AttachmentFile[];
  submissions?: StudentSubmission[];
  classComments?: ClassComment[];
  privateComments?: PrivateComment[];
  linkedQuizCode?: string;
  linkedQuizTitle?: string;
  isGradePublished?: boolean;
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  xpReward: number;
  coinReward: number;
  claimed: boolean;
}

export type BadgeArtwork =
  | 'owl'
  | 'star'
  | 'hourglass'
  | 'lantern'
  | 'telescope'
  | 'medal'
  | 'key'
  | 'chest'
  | 'moon_owl'
  | 'books'
  | 'compass'
  | 'sprout'
  | 'lightning'
  | 'shield'
  | 'crown'
  | 'trophy';

export interface BadgeItem {
  id: string;
  title: string;
  subtitle: string;
  requirement: string;
  artwork: BadgeArtwork;
  theme: 'cyan' | 'gold' | 'emerald' | 'rose' | 'purple' | 'amber' | 'indigo';
  unlocked: boolean;
  xpBonus: number;
}

export interface QuizAttemptRecord {
  id: string;
  username: string;
  studentName: string;
  studentSchoolLevel: SchoolLevel;
  quizId: string;
  gameCode: string;
  quizTitle: string;
  subject: string;
  quizSchoolLevel: SchoolLevel;
  mode: 'Latihan' | 'Ulangan';
  correctCount: number;
  totalQuestions: number;
  accuracyPercent: number;
  score: number;
  earnedPoints: number;
  durationSeconds?: number;
  classId?: string;
  className?: string;
  contentId?: string;
  teacherUsername?: string;
  teacherName?: string;
  completedAt: string;
  isDailyChallenge?: boolean;
}

export interface AvailableQuizProgressItem {
  id: string;
  gameCode: string;
  title: string;
  subject: string;
  schoolLevel: SchoolLevel;
  mode: 'Latihan' | 'Ulangan';
  authorName: string;
  authorRole: string;
  totalQuestions: number;
  createdAt: string;
  status: 'completed' | 'pending';
  attemptsCount: number;
  bestScore?: number;
  lastScore?: number;
  lastCorrectCount?: number;
  lastTotalQuestions?: number;
  lastCompletedAt?: string;
  isGradePublished: boolean;
  playUrl: string;
}

export interface QuizLeaderboardEntry {
  rank: number;
  username: string;
  name: string;
  role: string;
  schoolLevel: string;
  avatarUrl?: string | null;
  earnedPoints: number;
  score: number;
  accuracyPercent: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds?: number;
  completedAt: string;
  isCurrentUser: boolean;
}

export interface QuizLatihanLeaderboard {
  quizId: string;
  gameCode: string;
  quizTitle: string;
  subject: string;
  totalParticipants: number;
  userAttemptCount: number;
  currentUserRank: number | null;
  currentUserEntry: QuizLeaderboardEntry | null;
  entries: QuizLeaderboardEntry[];
}

export interface AssignedQuizProgressItem {
  contentId: string;
  classId: string;
  className: string;
  classSchoolLevel: SchoolLevel;
  teacherUsername: string;
  teacherName: string;
  title: string;
  linkedQuizCode: string;
  linkedQuizTitle: string;
  subject: string;
  quizSchoolLevel: SchoolLevel;
  mode: 'Latihan' | 'Ulangan';
  totalQuestions: number;
  dueDate?: string;
  dueTime?: string;
  createdAt: string;
  status: 'completed' | 'pending';
  correctCount?: number;
  score?: number;
  accuracyPercent?: number;
  submittedAt?: string;
  isGradePublished: boolean;
  playUrl: string;
}

export interface QuizLeaderboardEntry {
  rank: number;
  username: string;
  name: string;
  role: string;
  schoolLevel: string;
  avatarUrl?: string | null;
  earnedPoints: number;
  score: number;
  accuracyPercent: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds?: number;
  completedAt: string;
  isCurrentUser: boolean;
}

export interface QuizLatihanLeaderboard {
  quizId: string;
  gameCode: string;
  quizTitle: string;
  subject: string;
  totalParticipants: number;
  userAttemptCount: number;
  currentUserRank: number | null;
  currentUserEntry: QuizLeaderboardEntry | null;
  entries: QuizLeaderboardEntry[];
}
