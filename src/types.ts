import type { Timestamp } from "firebase/firestore";

export type PortalMode = "overview" | "youth" | "admin";

export type BedelauPillar =
  | "beranda"
  | "bimbing"
  | "edukasi"
  | "dampingi"
  | "eksplorasi"
  | "lindungi"
  | "aksi_unggul"
  | "survei";

export type AdminTab =
  | "analitik"
  | "remaja"
  | "chat"
  | "modul"
  | "survei"
  | "wilayah"
  | "aksi_unggul"
  | "lindungi";

export type ChatChannel =
  | "bimbing_konsultasi"
  | "dampingi_konselor"
  | "lindungi_darurat";

export type MoodLabel =
  | "Sangat Berat"
  | "Kurang Baik"
  | "Netral"
  | "Baik"
  | "Sangat Bahagia";

export interface OperatorProfile {
  operatorId: string;
  adminEmail: string;
  adminName: string;
  institutionName: string;
  region: string;
  loginCode: string;
  protectionPhone: string;
  protectionWhatsapp: string;
  protectionNote: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface OperatorCodeDoc {
  code: string;
  operatorId: string;
  institutionName: string;
  region: string;
  protectionPhone: string;
  protectionWhatsapp: string;
  protectionNote: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface YouthProfile {
  uid: string;
  displayName: string;
  age: number;
  region: string;
  operatorId: string;
  operatorCode: string;
  institutionName: string;
  role: "youth";
  completedModules: string[];
  lastMoodScore: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ConsultationThread {
  threadId: string;
  userId: string;
  userName: string;
  operatorId: string;
  channel: ChatChannel;
  status: "open" | "resolved";
  lastMessage: string;
  lastSenderRole: "youth" | "admin";
  unreadByAdmin: boolean;
  unreadByUser: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderRole: "youth" | "admin";
  senderName: string;
  userId: string;
  operatorId: string;
  text: string;
  createdAt?: Timestamp;
}

export interface MentalHealthLog {
  id: string;
  userId: string;
  operatorId: string;
  userName: string;
  dateKey: string;
  moodScore: number;
  moodLabel: MoodLabel;
  stressLevel: number;
  energyLevel: number;
  triggers: string[];
  journalNote: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ModuleProgressDoc {
  id: string;
  userId: string;
  operatorId: string;
  moduleId: string;
  moduleTitle: string;
  pillar: "bimbing" | "edukasi";
  completedChapters: string[];
  quizScore: number;
  isCompleted: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CustomModuleDoc {
  id: string;
  operatorId: string;
  institutionName: string;
  pillar: "bimbing" | "edukasi";
  title: string;
  category: string;
  subtitle: string;
  chapterTitle: string;
  durationMinutes: number;
  summary: string;
  keyPoints: string[];
  reflectionPrompt: string;
  quizQuestion: string;
  quizOptions: string[];
  correctIndex: number;
  quizExplanation: string;
  isPublished: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SurveyResponseDoc {
  id: string;
  userId: string;
  operatorId: string;
  userName: string;
  overallRating: number;
  easeOfUseRating: number;
  materialQualityRating: number;
  npsRecommend: boolean;
  favoriteFeature:
    | "Bimbing"
    | "Edukasi"
    | "Dampingi"
    | "Eksplorasi"
    | "Lindungi"
    | "Aksi Unggul";
  criticism: string;
  suggestion: string;
  createdAt?: Timestamp;
}

export interface AksiUnggulPost {
  id: string;
  operatorId: string;
  institutionName: string;
  region: string;
  title: string;
  category: "Program GenRe" | "Program Kerja Instansi" | "Kegiatan Wilayah";
  summary: string;
  content: string;
  eventDate: string;
  targetAudience: string;
  participantsCount: number;
  isPublished: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RegionalProgressDoc {
  id: string;
  operatorId: string;
  institutionName: string;
  region: string;
  activeYouthCount: number;
  pikrCount: number;
  sessionsHeld: number;
  moduleCompletionRate: number;
  mentalCheckinRate: number;
  highlightProgram: string;
  status: "Aktif" | "Prioritas" | "Unggulan";
  isPublished: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AiChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}
