import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import type {
  AksiUnggulPost,
  ChatChannel,
  ChatMessage,
  ConsultationThread,
  CustomModuleDoc,
  MentalHealthLog,
  ModuleProgressDoc,
  MoodLabel,
  OperatorCodeDoc,
  OperatorProfile,
  RegionalProgressDoc,
  SurveyResponseDoc,
  YouthProfile,
} from "../types";

function cleanString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function generateOperatorLoginCode(region: string): string {
  const letters = region
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 3)
    .padEnd(3, "G");
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `GRB-${letters}${digits}`;
}

export async function lookupOperatorCode(rawCode: string): Promise<OperatorCodeDoc | null> {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (code.length < 4 || code.length > 16) return null;
  const path = `operatorCodes/${code}`;
  try {
    const snap = await getDoc(doc(db, "operatorCodes", code));
    if (!snap.exists()) return null;
    return snap.data() as OperatorCodeDoc;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function registerOperatorAccount(params: {
  operatorId: string;
  adminEmail: string;
  adminName: string;
  institutionName: string;
  region: string;
  protectionPhone?: string;
  protectionWhatsapp?: string;
  protectionNote?: string;
}): Promise<OperatorProfile> {
  const code = generateOperatorLoginCode(params.region);
  const adminName = cleanString(params.adminName, 100);
  const institutionName = cleanString(params.institutionName, 120);
  const region = cleanString(params.region, 100);
  const protectionPhone = cleanString(params.protectionPhone || "", 40);
  const protectionWhatsapp = cleanString(params.protectionWhatsapp || "", 40);
  const protectionNote = cleanString(
    params.protectionNote ||
      "Hubungi nomor layanan instansi kami atau mulai chat langsung di portal Lindungi.",
    500
  );

  const operatorPayload = {
    operatorId: params.operatorId,
    adminEmail: cleanString(params.adminEmail, 150),
    adminName,
    institutionName,
    region,
    loginCode: code,
    protectionPhone,
    protectionWhatsapp,
    protectionNote,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const codePayload = {
    code,
    operatorId: params.operatorId,
    institutionName,
    region,
    protectionPhone,
    protectionWhatsapp,
    protectionNote,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "operators", params.operatorId), operatorPayload);
    batch.set(doc(db, "operatorCodes", code), codePayload);
    await batch.commit();

    return {
      operatorId: params.operatorId,
      adminEmail: operatorPayload.adminEmail,
      adminName,
      institutionName,
      region,
      loginCode: code,
      protectionPhone,
      protectionWhatsapp,
      protectionNote,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `operators/${params.operatorId}`);
  }
}

export async function updateOperatorProtectionSettings(params: {
  operatorId: string;
  loginCode: string;
  institutionName: string;
  region: string;
  adminName: string;
  protectionPhone: string;
  protectionWhatsapp: string;
  protectionNote: string;
}): Promise<void> {
  const institutionName = cleanString(params.institutionName, 120);
  const region = cleanString(params.region, 100);
  const adminName = cleanString(params.adminName, 100);
  const protectionPhone = cleanString(params.protectionPhone, 40);
  const protectionWhatsapp = cleanString(params.protectionWhatsapp, 40);
  const protectionNote = cleanString(params.protectionNote, 500);

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, "operators", params.operatorId), {
      adminName,
      institutionName,
      region,
      protectionPhone,
      protectionWhatsapp,
      protectionNote,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, "operatorCodes", params.loginCode), {
      institutionName,
      region,
      protectionPhone,
      protectionWhatsapp,
      protectionNote,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `operators/${params.operatorId}`);
  }
}

export async function registerYouthAccount(params: {
  uid: string;
  displayName: string;
  age: number;
  region: string;
  operatorCodeDoc: OperatorCodeDoc;
}): Promise<YouthProfile> {
  const displayName = cleanString(params.displayName, 100);
  const region = cleanString(params.region || params.operatorCodeDoc.region, 100);
  const safeAge = Math.min(35, Math.max(10, Math.round(params.age || 17)));

  const payload = {
    uid: params.uid,
    displayName,
    age: safeAge,
    region,
    operatorId: params.operatorCodeDoc.operatorId,
    operatorCode: params.operatorCodeDoc.code,
    institutionName: cleanString(params.operatorCodeDoc.institutionName, 120),
    role: "youth" as const,
    completedModules: [] as string[],
    lastMoodScore: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, "users", params.uid), payload);
    return {
      uid: params.uid,
      displayName,
      age: safeAge,
      region,
      operatorId: params.operatorCodeDoc.operatorId,
      operatorCode: params.operatorCodeDoc.code,
      institutionName: payload.institutionName,
      role: "youth",
      completedModules: [],
      lastMoodScore: 0,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${params.uid}`);
  }
}

export async function sendThreadMessage(params: {
  userId: string;
  userName: string;
  operatorId: string;
  channel: ChatChannel;
  senderId: string;
  senderRole: "youth" | "admin";
  senderName: string;
  text: string;
}): Promise<void> {
  const threadId = `${params.userId}_${params.channel}`;
  const cleanText = cleanString(params.text, 2000);
  if (!cleanText) return;

  const threadRef = doc(db, "threads", threadId);
  const msgCollection = collection(db, "threads", threadId, "messages");

  try {
    const existingThread = await getDoc(threadRef);
    const preview = cleanString(cleanText, 500);

    if (!existingThread.exists()) {
      await setDoc(threadRef, {
        threadId,
        userId: params.userId,
        userName: cleanString(params.userName, 100),
        operatorId: params.operatorId,
        channel: params.channel,
        status: "open",
        lastMessage: preview,
        lastSenderRole: params.senderRole,
        unreadByAdmin: params.senderRole === "youth",
        unreadByUser: params.senderRole === "admin",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(threadRef, {
        status: "open",
        lastMessage: preview,
        lastSenderRole: params.senderRole,
        unreadByAdmin: params.senderRole === "youth",
        unreadByUser: params.senderRole === "admin",
        updatedAt: serverTimestamp(),
      });
    }

    await addDoc(msgCollection, {
      senderId: params.senderId,
      senderRole: params.senderRole,
      senderName: cleanString(params.senderName, 100),
      userId: params.userId,
      operatorId: params.operatorId,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `threads/${threadId}/messages`);
  }
}

export async function markThreadRead(
  threadId: string,
  readerRole: "youth" | "admin"
): Promise<void> {
  try {
    const updatePayload =
      readerRole === "admin"
        ? { unreadByAdmin: false, updatedAt: serverTimestamp() }
        : { unreadByUser: false, updatedAt: serverTimestamp() };
    await updateDoc(doc(db, "threads", threadId), updatePayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `threads/${threadId}`);
  }
}

export async function toggleThreadStatus(
  threadId: string,
  status: "open" | "resolved"
): Promise<void> {
  try {
    await updateDoc(doc(db, "threads", threadId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `threads/${threadId}`);
  }
}

export async function saveDailyMentalLog(params: {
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
}): Promise<void> {
  const logId = `${params.userId}_${params.dateKey}`;
  const logRef = doc(db, "mentalLogs", logId);
  const safeMood = Math.min(5, Math.max(1, Math.round(params.moodScore)));
  const safeStress = Math.min(5, Math.max(1, Math.round(params.stressLevel)));
  const safeEnergy = Math.min(5, Math.max(1, Math.round(params.energyLevel)));
  const safeTriggers = params.triggers.slice(0, 8).map((t) => cleanString(t, 60));
  const safeJournal = cleanString(params.journalNote, 1000);

  try {
    const existing = await getDoc(logRef);
    if (!existing.exists()) {
      await setDoc(logRef, {
        userId: params.userId,
        operatorId: params.operatorId,
        userName: cleanString(params.userName, 100),
        dateKey: params.dateKey,
        moodScore: safeMood,
        moodLabel: params.moodLabel,
        stressLevel: safeStress,
        energyLevel: safeEnergy,
        triggers: safeTriggers,
        journalNote: safeJournal,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(logRef, {
        moodScore: safeMood,
        moodLabel: params.moodLabel,
        stressLevel: safeStress,
        energyLevel: safeEnergy,
        triggers: safeTriggers,
        journalNote: safeJournal,
        updatedAt: serverTimestamp(),
      });
    }

    await updateDoc(doc(db, "users", params.userId), {
      lastMoodScore: safeMood,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `mentalLogs/${logId}`);
  }
}

export async function saveModuleProgress(params: {
  userId: string;
  operatorId: string;
  moduleId: string;
  moduleTitle: string;
  pillar: "bimbing" | "edukasi";
  completedChapters: string[];
  quizScore: number;
  isCompleted: boolean;
  allCompletedModules: string[];
}): Promise<void> {
  const progressId = `${params.userId}_${params.moduleId}`;
  const progRef = doc(db, "moduleProgress", progressId);
  const chapters = params.completedChapters.slice(0, 20).map((c) => cleanString(c, 64));
  const score = Math.min(100, Math.max(0, Math.round(params.quizScore)));

  try {
    const existing = await getDoc(progRef);
    if (!existing.exists()) {
      await setDoc(progRef, {
        userId: params.userId,
        operatorId: params.operatorId,
        moduleId: params.moduleId,
        moduleTitle: cleanString(params.moduleTitle, 120),
        pillar: params.pillar,
        completedChapters: chapters,
        quizScore: score,
        isCompleted: params.isCompleted,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(progRef, {
        completedChapters: chapters,
        quizScore: score,
        isCompleted: params.isCompleted,
        updatedAt: serverTimestamp(),
      });
    }

    const updatedUserModules = params.isCompleted
      ? Array.from(new Set([...params.allCompletedModules, params.moduleId])).slice(0, 200)
      : params.allCompletedModules.slice(0, 200);

    await updateDoc(doc(db, "users", params.userId), {
      completedModules: updatedUserModules,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `moduleProgress/${progressId}`);
  }
}

export async function createAksiUnggulPost(params: {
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
}): Promise<void> {
  try {
    await addDoc(collection(db, "aksiUnggul"), {
      operatorId: params.operatorId,
      institutionName: cleanString(params.institutionName, 120),
      region: cleanString(params.region, 100),
      title: cleanString(params.title, 160),
      category: params.category,
      summary: cleanString(params.summary, 400),
      content: cleanString(params.content, 4000),
      eventDate: cleanString(params.eventDate, 40),
      targetAudience: cleanString(params.targetAudience, 100),
      participantsCount: Math.min(100000, Math.max(0, Math.round(params.participantsCount || 0))),
      isPublished: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "aksiUnggul");
  }
}

export async function removeAksiUnggulPost(postId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "aksiUnggul", postId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `aksiUnggul/${postId}`);
  }
}

export async function saveRegionalProgress(params: {
  id?: string;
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
}): Promise<void> {
  const payload = {
    institutionName: cleanString(params.institutionName, 120),
    region: cleanString(params.region, 100),
    activeYouthCount: Math.min(1000000, Math.max(0, Math.round(params.activeYouthCount))),
    pikrCount: Math.min(10000, Math.max(0, Math.round(params.pikrCount))),
    sessionsHeld: Math.min(10000, Math.max(0, Math.round(params.sessionsHeld))),
    moduleCompletionRate: Math.min(100, Math.max(0, Math.round(params.moduleCompletionRate))),
    mentalCheckinRate: Math.min(100, Math.max(0, Math.round(params.mentalCheckinRate))),
    highlightProgram: cleanString(params.highlightProgram, 200),
    status: params.status,
    isPublished: true,
    updatedAt: serverTimestamp(),
  };

  try {
    if (params.id) {
      await updateDoc(doc(db, "regionalProgress", params.id), payload);
    } else {
      await addDoc(collection(db, "regionalProgress"), {
        operatorId: params.operatorId,
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(
      err,
      params.id ? OperationType.UPDATE : OperationType.CREATE,
      params.id ? `regionalProgress/${params.id}` : "regionalProgress"
    );
  }
}

export async function removeRegionalProgress(regionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "regionalProgress", regionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `regionalProgress/${regionId}`);
  }
}

// ---------------------------------------------------------
// Real-time Subscriptions
// ---------------------------------------------------------

export function subscribePublishedAksiUnggul(
  onData: (posts: AksiUnggulPost[]) => void
) {
  const q = query(
    collection(db, "aksiUnggul"),
    where("isPublished", "==", true)
  );
  return onSnapshot(
    q,
    (snap) => {
      const posts = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AksiUnggulPost, "id">),
      }));
      posts.sort(
        (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
      );
      onData(posts);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "aksiUnggul")
  );
}

export function subscribePublishedRegionalProgress(
  onData: (regions: RegionalProgressDoc[]) => void
) {
  const q = query(
    collection(db, "regionalProgress"),
    where("isPublished", "==", true)
  );
  return onSnapshot(
    q,
    (snap) => {
      const regions = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<RegionalProgressDoc, "id">),
      }));
      regions.sort(
        (a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0)
      );
      onData(regions);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "regionalProgress")
  );
}

export function subscribeThreadMessages(
  threadId: string,
  readerRole: "youth" | "admin",
  readerUid: string,
  onData: (messages: ChatMessage[]) => void
) {
  const filterField = readerRole === "admin" ? "operatorId" : "userId";
  const q = query(
    collection(db, "threads", threadId, "messages"),
    where(filterField, "==", readerUid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const msgs = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ChatMessage, "id">),
      }));
      msgs.sort(
        (a, b) => (a.createdAt?.toMillis() ?? Date.now()) - (b.createdAt?.toMillis() ?? Date.now())
      );
      onData(msgs);
    },
    (err) =>
      handleFirestoreError(err, OperationType.LIST, `threads/${threadId}/messages`)
  );
}

export function subscribeUserThreads(
  userId: string,
  onData: (threads: ConsultationThread[]) => void
) {
  const q = query(collection(db, "threads"), where("userId", "==", userId));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as ConsultationThread));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "threads")
  );
}

export function subscribeOperatorThreads(
  operatorId: string,
  onData: (threads: ConsultationThread[]) => void
) {
  const q = query(collection(db, "threads"), where("operatorId", "==", operatorId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as ConsultationThread);
      list.sort(
        (a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0)
      );
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "threads")
  );
}

export function subscribeUserMentalLogs(
  userId: string,
  onData: (logs: MentalHealthLog[]) => void
) {
  const q = query(collection(db, "mentalLogs"), where("userId", "==", userId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MentalHealthLog, "id">),
      }));
      list.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "mentalLogs")
  );
}

export function subscribeOperatorMentalLogs(
  operatorId: string,
  onData: (logs: MentalHealthLog[]) => void
) {
  const q = query(collection(db, "mentalLogs"), where("operatorId", "==", operatorId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MentalHealthLog, "id">),
      }));
      list.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "mentalLogs")
  );
}

export function subscribeUserModuleProgress(
  userId: string,
  onData: (items: ModuleProgressDoc[]) => void
) {
  const q = query(collection(db, "moduleProgress"), where("userId", "==", userId));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ModuleProgressDoc, "id">),
        }))
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "moduleProgress")
  );
}

export function subscribeOperatorModuleProgress(
  operatorId: string,
  onData: (items: ModuleProgressDoc[]) => void
) {
  const q = query(
    collection(db, "moduleProgress"),
    where("operatorId", "==", operatorId)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ModuleProgressDoc, "id">),
        }))
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "moduleProgress")
  );
}

export function subscribeOperatorYouthUsers(
  operatorId: string,
  onData: (users: YouthProfile[]) => void
) {
  const q = query(collection(db, "users"), where("operatorId", "==", operatorId));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as YouthProfile));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "users")
  );
}

export function subscribeOperatorCodeInfo(
  code: string,
  onData: (info: OperatorCodeDoc | null) => void
) {
  return onSnapshot(
    doc(db, "operatorCodes", code),
    (snap) => {
      onData(snap.exists() ? (snap.data() as OperatorCodeDoc) : null);
    },
    (err) => handleFirestoreError(err, OperationType.GET, `operatorCodes/${code}`)
  );
}

// ---------------------------------------------------------
// Custom Admin Modules
// ---------------------------------------------------------

export async function createCustomModule(params: {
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
  quizOptions: [string, string, string];
  correctIndex: number;
  quizExplanation: string;
}): Promise<void> {
  const safePoints = params.keyPoints
    .map((p) => cleanString(p, 300))
    .filter((p) => p.length > 0)
    .slice(0, 8);
  if (safePoints.length === 0) {
    safePoints.push(cleanString(params.summary, 200));
  }

  const safeOpts = params.quizOptions.map((o) => cleanString(o, 250) || "Pilihan");

  try {
    await addDoc(collection(db, "customModules"), {
      operatorId: params.operatorId,
      institutionName: cleanString(params.institutionName, 120),
      pillar: params.pillar,
      title: cleanString(params.title, 160),
      category: cleanString(params.category, 80),
      subtitle: cleanString(params.subtitle, 300),
      chapterTitle: cleanString(params.chapterTitle, 140),
      durationMinutes: Math.min(180, Math.max(1, Math.round(params.durationMinutes || 10))),
      summary: cleanString(params.summary, 2000),
      keyPoints: safePoints,
      reflectionPrompt: cleanString(params.reflectionPrompt, 400),
      quizQuestion: cleanString(params.quizQuestion, 400),
      quizOptions: safeOpts,
      correctIndex: Math.min(2, Math.max(0, Math.round(params.correctIndex || 0))),
      quizExplanation: cleanString(params.quizExplanation, 500),
      isPublished: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "customModules");
  }
}

export async function removeCustomModule(moduleId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "customModules", moduleId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `customModules/${moduleId}`);
  }
}

export function subscribePublishedCustomModules(
  onData: (modules: CustomModuleDoc[]) => void
) {
  const q = query(
    collection(db, "customModules"),
    where("isPublished", "==", true)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CustomModuleDoc, "id">),
      }));
      list.sort(
        (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
      );
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "customModules")
  );
}

// ---------------------------------------------------------
// Satisfaction Surveys, Criticism & Suggestions
// ---------------------------------------------------------

export async function submitSurveyResponse(params: {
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
}): Promise<void> {
  try {
    await addDoc(collection(db, "surveys"), {
      userId: params.userId,
      operatorId: params.operatorId,
      userName: cleanString(params.userName, 100),
      overallRating: Math.min(5, Math.max(1, Math.round(params.overallRating))),
      easeOfUseRating: Math.min(5, Math.max(1, Math.round(params.easeOfUseRating))),
      materialQualityRating: Math.min(
        5,
        Math.max(1, Math.round(params.materialQualityRating))
      ),
      npsRecommend: Boolean(params.npsRecommend),
      favoriteFeature: params.favoriteFeature,
      criticism: cleanString(params.criticism, 1000),
      suggestion: cleanString(params.suggestion, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "surveys");
  }
}

export function subscribeOperatorSurveys(
  operatorId: string,
  onData: (surveys: SurveyResponseDoc[]) => void
) {
  const q = query(collection(db, "surveys"), where("operatorId", "==", operatorId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SurveyResponseDoc, "id">),
      }));
      list.sort(
        (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
      );
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "surveys")
  );
}

export function subscribeUserSurveys(
  userId: string,
  onData: (surveys: SurveyResponseDoc[]) => void
) {
  const q = query(collection(db, "surveys"), where("userId", "==", userId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SurveyResponseDoc, "id">),
      }));
      list.sort(
        (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
      );
      onData(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "surveys")
  );
}

