import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  HeartHandshake,
  HelpCircle,
  Megaphone,
  MessageSquare,
  PhoneCall,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import {
  BIMBING_MODULES,
  EDUKASI_MODULES,
  GENERATED_IMAGES,
  GOVERNMENT_PROTECTION_HOTLINES,
  MENTAL_TRIGGER_TAGS,
  MOOD_OPTIONS,
  type LearningModule,
} from "../data/bedelauContent";
import {
  saveDailyMentalLog,
  saveModuleProgress,
  submitSurveyResponse,
  subscribeOperatorCodeInfo,
  subscribeUserMentalLogs,
  subscribeUserModuleProgress,
  subscribeUserSurveys,
  subscribeUserThreads,
} from "../services/firestoreService";
import type {
  AksiUnggulPost,
  BedelauPillar,
  ConsultationThread,
  CustomModuleDoc,
  MentalHealthLog,
  ModuleProgressDoc,
  OperatorCodeDoc,
  SurveyResponseDoc,
  YouthProfile,
} from "../types";
import { AiCompanionPanel } from "./AiCompanionPanel";
import { PWAInstallButton } from "./PWAInstallButton";
import { RealtimeChatPanel } from "./RealtimeChatPanel";

interface YouthWorkspaceProps {
  activePillar: BedelauPillar;
  onChangePillar: (pillar: BedelauPillar) => void;
  youthProfile: YouthProfile | null;
  aksiUnggulPosts: AksiUnggulPost[];
  customModules: CustomModuleDoc[];
  onRequireLogin: () => void;
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function customDocToLearningModule(
  docItem: CustomModuleDoc,
  indexOffset: number
): LearningModule {
  const num = String(indexOffset).padStart(2, "0");
  return {
    id: `custom-${docItem.id}`,
    pillar: docItem.pillar,
    order: `Tambahan ${num}`,
    title: docItem.title,
    category: docItem.category,
    subtitle: `${docItem.subtitle} · Diterbitkan oleh ${docItem.institutionName}`,
    coverImage:
      docItem.pillar === "bimbing"
        ? GENERATED_IMAGES.edukasiKeluarga
        : GENERATED_IMAGES.edukasiReproduksi,
    chapters: [
      {
        id: `custom-ch-${docItem.id}`,
        title: docItem.chapterTitle,
        durationMinutes: docItem.durationMinutes,
        summary: docItem.summary,
        keyPoints: docItem.keyPoints,
        reflectionPrompt: docItem.reflectionPrompt,
      },
    ],
    quiz: [
      {
        id: `custom-q-${docItem.id}`,
        question: docItem.quizQuestion,
        options: docItem.quizOptions,
        correctIndex: docItem.correctIndex,
        explanation: docItem.quizExplanation,
      },
    ],
  };
}

export function YouthWorkspace({
  activePillar,
  onChangePillar,
  youthProfile,
  aksiUnggulPosts,
  customModules,
  onRequireLogin,
}: YouthWorkspaceProps) {
  const [mentalLogs, setMentalLogs] = useState<MentalHealthLog[]>([]);
  const [moduleProgress, setModuleProgress] = useState<ModuleProgressDoc[]>([]);
  const [threads, setThreads] = useState<ConsultationThread[]>([]);
  const [operatorInfo, setOperatorInfo] = useState<OperatorCodeDoc | null>(null);
  const [userSurveys, setUserSurveys] = useState<SurveyResponseDoc[]>([]);

  // Bimbing & Edukasi state
  const [selectedBimbingId, setSelectedBimbingId] = useState(
    BIMBING_MODULES[0].id
  );
  const [selectedEdukasiId, setSelectedEdukasiId] = useState(
    EDUKASI_MODULES[0].id
  );
  const [bimbingSearch, setBimbingSearch] = useState("");
  const [bimbingCatFilter, setBimbingCatFilter] = useState("all");
  const [edukasiSearch, setEdukasiSearch] = useState("");
  const [edukasiCatFilter, setEdukasiCatFilter] = useState("all");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>(
    {}
  );
  const [savingModule, setSavingModule] = useState(false);

  // Dampingi sub-tab & daily mental check-in state
  const [dampingiTab, setDampingiTab] = useState<
    "udin" | "konselor" | "mental"
  >("udin");
  const [moodScore, setMoodScore] = useState<number>(4);
  const [stressLevel, setStressLevel] = useState<number>(2);
  const [energyLevel, setEnergyLevel] = useState<number>(4);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [journalNote, setJournalNote] = useState("");
  const [savingMental, setSavingMental] = useState(false);
  const [mentalSavedNotice, setMentalSavedNotice] = useState(false);

  // Survey state
  const [overallRating, setOverallRating] = useState<number>(5);
  const [easeOfUseRating, setEaseOfUseRating] = useState<number>(5);
  const [materialQualityRating, setMaterialQualityRating] = useState<number>(5);
  const [npsRecommend, setNpsRecommend] = useState<boolean>(true);
  const [favoriteFeature, setFavoriteFeature] = useState<
    | "Bimbing"
    | "Edukasi"
    | "Dampingi"
    | "Eksplorasi"
    | "Lindungi"
    | "Aksi Unggul"
  >("Edukasi");
  const [surveyCriticism, setSurveyCriticism] = useState("");
  const [surveySuggestion, setSurveySuggestion] = useState("");
  const [surveyAnonymous, setSurveyAnonymous] = useState(false);
  const [savingSurvey, setSavingSurvey] = useState(false);
  const [surveySavedNotice, setSurveySavedNotice] = useState(false);

  // Aksi Unggul filter & reader
  const [aksiFilter, setAksiFilter] = useState<"all" | "mine">("all");
  const [readingPost, setReadingPost] = useState<AksiUnggulPost | null>(null);

  useEffect(() => {
    if (!youthProfile) return;
    const unsubLogs = subscribeUserMentalLogs(youthProfile.uid, setMentalLogs);
    const unsubProg = subscribeUserModuleProgress(
      youthProfile.uid,
      setModuleProgress
    );
    const unsubThreads = subscribeUserThreads(youthProfile.uid, setThreads);
    const unsubOp = subscribeOperatorCodeInfo(
      youthProfile.operatorCode,
      setOperatorInfo
    );
    const unsubSurveys = subscribeUserSurveys(youthProfile.uid, setUserSurveys);

    return () => {
      unsubLogs();
      unsubProg();
      unsubThreads();
      unsubOp();
      unsubSurveys();
    };
  }, [youthProfile]);

  const progressMap = useMemo(() => {
    const map = new Map<string, ModuleProgressDoc>();
    for (const p of moduleProgress) {
      map.set(p.moduleId, p);
    }
    return map;
  }, [moduleProgress]);

  const todayKey = getTodayDateKey();
  const todayLog = useMemo(
    () => mentalLogs.find((l) => l.dateKey === todayKey),
    [mentalLogs, todayKey]
  );

  useEffect(() => {
    if (todayLog) {
      setMoodScore(todayLog.moodScore);
      setStressLevel(todayLog.stressLevel);
      setEnergyLevel(todayLog.energyLevel);
      setSelectedTriggers(todayLog.triggers);
      setJournalNote(todayLog.journalNote);
    }
  }, [todayLog?.id]);

  const unreadCount = useMemo(
    () => threads.filter((t) => t.unreadByUser).length,
    [threads]
  );

  const filteredAksiPosts = useMemo(() => {
    if (aksiFilter === "mine" && youthProfile) {
      return aksiUnggulPosts.filter(
        (p) => p.operatorId === youthProfile.operatorId
      );
    }
    return aksiUnggulPosts;
  }, [aksiUnggulPosts, aksiFilter, youthProfile]);

  const scopedCustomModules = useMemo(() => {
    if (!youthProfile) return customModules;
    return customModules.filter(
      (m) => m.operatorId === youthProfile.operatorId
    );
  }, [customModules, youthProfile]);

  const allBimbingModules = useMemo(() => {
    const customBimbing = scopedCustomModules
      .filter((m) => m.pillar === "bimbing")
      .map((m, idx) => customDocToLearningModule(m, idx + 1));
    return [...customBimbing, ...BIMBING_MODULES];
  }, [scopedCustomModules]);

  const allEdukasiModules = useMemo(() => {
    const customEdukasi = scopedCustomModules
      .filter((m) => m.pillar === "edukasi")
      .map((m, idx) => customDocToLearningModule(m, idx + 1));
    return [...customEdukasi, ...EDUKASI_MODULES];
  }, [scopedCustomModules]);

  const bimbingCategories = useMemo(
    () => Array.from(new Set(allBimbingModules.map((m) => m.category))),
    [allBimbingModules]
  );

  const edukasiCategories = useMemo(
    () => Array.from(new Set(allEdukasiModules.map((m) => m.category))),
    [allEdukasiModules]
  );

  const filteredBimbingModules = useMemo(() => {
    const q = bimbingSearch.trim().toLowerCase();
    return allBimbingModules.filter((m) => {
      const catOk = bimbingCatFilter === "all" || m.category === bimbingCatFilter;
      const qOk =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.order.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [allBimbingModules, bimbingSearch, bimbingCatFilter]);

  const filteredEdukasiModules = useMemo(() => {
    const q = edukasiSearch.trim().toLowerCase();
    return allEdukasiModules.filter((m) => {
      const catOk = edukasiCatFilter === "all" || m.category === edukasiCatFilter;
      const qOk =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.order.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [allEdukasiModules, edukasiSearch, edukasiCatFilter]);

  async function handleToggleChapter(mod: LearningModule, chapterId: string) {
    if (!youthProfile) {
      onRequireLogin();
      return;
    }
    const existing = progressMap.get(mod.id);
    const currentChapters = existing?.completedChapters || [];
    const nextChapters = currentChapters.includes(chapterId)
      ? currentChapters.filter((c) => c !== chapterId)
      : [...currentChapters, chapterId];

    const allChaptersDone = nextChapters.length >= mod.chapters.length;
    const quizScore = existing?.quizScore ?? 0;
    const isCompleted = allChaptersDone && quizScore >= 60;

    setSavingModule(true);
    try {
      await saveModuleProgress({
        userId: youthProfile.uid,
        operatorId: youthProfile.operatorId,
        moduleId: mod.id,
        moduleTitle: mod.title,
        pillar: mod.pillar,
        completedChapters: nextChapters,
        quizScore,
        isCompleted,
        allCompletedModules: youthProfile.completedModules || [],
      });
    } finally {
      setSavingModule(false);
    }
  }

  async function handleSubmitQuiz(mod: LearningModule) {
    if (!youthProfile) {
      onRequireLogin();
      return;
    }
    let correct = 0;
    for (const q of mod.quiz) {
      if (quizAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const score = Math.round((correct / mod.quiz.length) * 100);
    setQuizSubmitted((prev) => ({ ...prev, [mod.id]: true }));

    const existing = progressMap.get(mod.id);
    const chapters =
      existing?.completedChapters && existing.completedChapters.length > 0
        ? existing.completedChapters
        : mod.chapters.map((c) => c.id);

    setSavingModule(true);
    try {
      await saveModuleProgress({
        userId: youthProfile.uid,
        operatorId: youthProfile.operatorId,
        moduleId: mod.id,
        moduleTitle: mod.title,
        pillar: mod.pillar,
        completedChapters: chapters,
        quizScore: score,
        isCompleted: score >= 60,
        allCompletedModules: youthProfile.completedModules || [],
      });
    } finally {
      setSavingModule(false);
    }
  }

  async function handleSaveMentalCheckin(e: React.FormEvent) {
    e.preventDefault();
    if (!youthProfile) {
      onRequireLogin();
      return;
    }
    const moodObj =
      MOOD_OPTIONS.find((m) => m.score === moodScore) || MOOD_OPTIONS[2];
    setSavingMental(true);
    setMentalSavedNotice(false);
    try {
      await saveDailyMentalLog({
        userId: youthProfile.uid,
        operatorId: youthProfile.operatorId,
        userName: youthProfile.displayName,
        dateKey: todayKey,
        moodScore: moodObj.score,
        moodLabel: moodObj.label,
        stressLevel,
        energyLevel,
        triggers: selectedTriggers,
        journalNote,
      });
      setMentalSavedNotice(true);
      setTimeout(() => setMentalSavedNotice(false), 3500);
    } finally {
      setSavingMental(false);
    }
  }

  async function handleSubmitSurvey(e: React.FormEvent) {
    e.preventDefault();
    if (!youthProfile) {
      onRequireLogin();
      return;
    }
    setSavingSurvey(true);
    setSurveySavedNotice(false);
    try {
      await submitSurveyResponse({
        userId: youthProfile.uid,
        operatorId: youthProfile.operatorId,
        userName: surveyAnonymous ? "Anonim" : youthProfile.displayName,
        overallRating,
        easeOfUseRating,
        materialQualityRating,
        npsRecommend,
        favoriteFeature,
        criticism: surveyCriticism.trim() || "-",
        suggestion: surveySuggestion.trim() || "-",
      });
      setSurveyCriticism("");
      setSurveySuggestion("");
      setSurveySavedNotice(true);
      setTimeout(() => setSurveySavedNotice(false), 4000);
    } finally {
      setSavingSurvey(false);
    }
  }

  function renderModuleReader(mod: LearningModule) {
    const prog = progressMap.get(mod.id);
    const doneChapters = prog?.completedChapters || [];
    const quizDone = quizSubmitted[mod.id] || (prog?.quizScore ?? 0) > 0;

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-5 bg-slate-100 min-h-[180px]">
              <img
                src={mod.coverImage}
                alt={mod.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-7 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span className="font-semibold text-teal-700">
                    {mod.order}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{mod.category}</span>
                  {prog?.isCompleted && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-teal-700">
                        Selesai (Skor {prog.quizScore})
                      </span>
                    </>
                  )}
                </div>
                <h3 className="text-xl font-bold text-slate-900 font-display">
                  {mod.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {mod.subtitle}
                </p>
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-3 tabular-nums">
                <span>
                  Bab diselesaikan: {doneChapters.length}/{mod.chapters.length}
                </span>
                {savingModule && <span>Menyimpan progres...</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Chapters */}
        <div className="space-y-4">
          {mod.chapters.map((ch, idx) => {
            const isChecked = doneChapters.includes(ch.id);
            return (
              <div
                key={ch.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Bagian {idx + 1} · Estimasi {ch.durationMinutes} menit
                    </p>
                    <h4 className="text-lg font-semibold text-slate-900 font-display mt-0.5">
                      {ch.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleChapter(mod, ch.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      isChecked
                        ? "bg-teal-50 border-teal-300 text-teal-800"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isChecked ? "Sudah Dipelajari" : "Tandai Selesai"}
                    </span>
                  </button>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {ch.summary}
                </p>

                <ul className="space-y-2 pt-1">
                  {ch.keyPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <span className="font-mono text-xs text-teal-700 mt-1 shrink-0 tabular-nums">
                        0{i + 1}.
                      </span>
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 leading-relaxed">
                  <strong className="font-semibold text-slate-900 block mb-1">
                    Refleksi Pribadi:
                  </strong>
                  {ch.reflectionPrompt}
                </div>
              </div>
            );
          })}
        </div>

        {/* Myths vs Facts if available */}
        {mod.mythsVsFacts && mod.mythsVsFacts.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h4 className="text-base font-semibold text-slate-900 font-display">
              Mitos vs Fakta Ilmiah
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mod.mythsVsFacts.map((item, idx) => (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50/50"
                >
                  <p className="text-xs font-semibold text-rose-700">
                    Mitos: {item.myth}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong className="text-teal-800">Fakta:</strong>{" "}
                    {item.fact}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Quiz */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <div>
              <h4 className="text-base font-semibold text-slate-900 font-display">
                Kuis Pemahaman Interaktif
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Skor kuis otomatis tersinkronisasi ke progres belajar wilayahmu.
              </p>
            </div>
            {prog && prog.quizScore > 0 && (
              <span className="font-mono text-xs font-semibold text-teal-700 tabular-nums">
                Skor Tersimpan: {prog.quizScore}/100
              </span>
            )}
          </div>

          <div className="space-y-5">
            {mod.quiz.map((q, qIdx) => (
              <div key={q.id} className="space-y-2.5">
                <p className="text-sm font-medium text-slate-900">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = quizAnswers[q.id] === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    const showFeedback = quizSubmitted[mod.id];

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setQuizAnswers((prev) => ({
                            ...prev,
                            [q.id]: optIdx,
                          }))
                        }
                        className={`w-full text-left px-4 py-2.5 text-sm rounded-lg border transition-colors ${
                          showFeedback
                            ? isCorrect
                              ? "bg-teal-50 border-teal-400 text-teal-900"
                              : selected
                              ? "bg-rose-50 border-rose-300 text-rose-800"
                              : "bg-white border-slate-200 text-slate-600"
                            : selected
                            ? "bg-slate-900 border-slate-900 text-white"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted[mod.id] && (
                  <p className="text-xs text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                    {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="pt-2 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleSubmitQuiz(mod)}
              disabled={savingModule}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              {quizDone ? "Kirim Ulang Jawaban Kuis" : "Periksa & Simpan Skor"}
            </button>
            {!youthProfile && (
              <span className="text-xs text-slate-500">
                Masuk dengan Kode Operator untuk menyimpan progres.
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  const pillarTabs: {
    id: BedelauPillar;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "bimbing", label: "Bimbing", icon: BookOpen },
    { id: "edukasi", label: "Edukasi", icon: Sparkles },
    { id: "dampingi", label: "Dampingi", icon: HeartHandshake },
    { id: "eksplorasi", label: "Eksplorasi", icon: Compass },
    { id: "lindungi", label: "Lindungi", icon: ShieldAlert },
    { id: "aksi_unggul", label: "Aksi Unggul", icon: Megaphone },
    { id: "survei", label: "Survei & Saran", icon: ClipboardCheck },
  ];

  const activeBimbingModule =
    allBimbingModules.find((m) => m.id === selectedBimbingId) ||
    allBimbingModules[0];
  const activeEdukasiModule =
    allEdukasiModules.find((m) => m.id === selectedEdukasiId) ||
    allEdukasiModules[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Youth Context Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-teal-700">
              Portal Pengguna GenRe Bedelau
            </span>
            {youthProfile && (
              <>
                <span aria-hidden="true">·</span>
                <span>{youthProfile.institutionName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{youthProfile.operatorCode}</span>
              </>
            )}
          </div>
          <h1 className="text-xl font-bold text-slate-900 font-display">
            {youthProfile
              ? `Selamat datang, ${youthProfile.displayName}`
              : "Eksplorasi Layanan Remaja GenRe Bedelau"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <PWAInstallButton variant="compact" label="Unduh Aplikasi" />
          {youthProfile ? (
            <div className="flex items-center gap-5 text-xs text-slate-600 tabular-nums shrink-0">
              <div>
                <span className="block text-slate-400">Modul Selesai</span>
                <span className="font-semibold text-slate-900 text-sm">
                  {youthProfile.completedModules.length} modul
                </span>
              </div>
              <div className="h-8 w-px bg-slate-200" />
              <div>
                <span className="block text-slate-400">Pesan Belum Dibaca</span>
                <span className="font-semibold text-teal-700 text-sm">
                  {unreadCount} kanal
                </span>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRequireLogin}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              Masuk dengan Kode Operator
            </button>
          )}
        </div>
      </div>

      {/* Segmented Pillar Switcher */}
      <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 overflow-x-auto">
        {pillarTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activePillar === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangePillar(tab.id)}
              className={`flex-1 min-w-[110px] inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* PILLAR 1: BIMBING */}
      {activePillar === "bimbing" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            {/* Searchable Module Catalog for 40+ Bimbing Modules */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 font-display">
                    Katalog Modul Bimbing ({allBimbingModules.length} Modul)
                  </h2>
                  <p className="text-xs text-slate-500">
                    40 modul bawaan GenRe +{" "}
                    {allBimbingModules.length - BIMBING_MODULES.length} modul
                    tambahan instansi
                  </p>
                </div>
                <span className="text-xs font-mono text-teal-700 font-semibold tabular-nums">
                  Menampilkan {filteredBimbingModules.length} modul
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-7 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bimbingSearch}
                    onChange={(e) => setBimbingSearch(e.target.value)}
                    placeholder="Cari topik bimbingan, karier, atau keterampilan..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div className="sm:col-span-5">
                  <select
                    value={bimbingCatFilter}
                    onChange={(e) => setBimbingCatFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    <option value="all">Semua Kategori</option>
                    {bimbingCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {filteredBimbingModules.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 text-center">
                    Tidak ada modul yang cocok dengan pencarian Anda.
                  </p>
                ) : (
                  filteredBimbingModules.map((m) => {
                    const prog = progressMap.get(m.id);
                    const active = activeBimbingModule.id === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedBimbingId(m.id)}
                        className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                          active
                            ? "bg-teal-50 text-teal-950"
                            : "bg-white hover:bg-slate-50 text-slate-800"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] text-slate-500 flex items-center gap-2">
                            <span
                              className={`font-semibold ${
                                active ? "text-teal-700" : "text-slate-600"
                              }`}
                            >
                              {m.order}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{m.category}</span>
                          </div>
                          <p className="text-xs font-semibold truncate mt-0.5">
                            {m.title}
                          </p>
                        </div>
                        {prog?.isCompleted && (
                          <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {renderModuleReader(activeBimbingModule)}
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
            {youthProfile ? (
              <RealtimeChatPanel
                userId={youthProfile.uid}
                userName={youthProfile.displayName}
                operatorId={youthProfile.operatorId}
                channel="bimbing_konsultasi"
                currentRole="youth"
                currentUid={youthProfile.uid}
                currentName={youthProfile.displayName}
                title="Konsultasi Bimbing ke Admin"
                subtitle={`Terhubung ke ${youthProfile.institutionName}`}
                emptyPrompt="Tanyakan materi modul, perencanaan studi, atau topik GenRe langsung kepada Admin pembimbing wilayahmu."
              />
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <MessageSquare className="w-6 h-6 text-teal-700" />
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Chat Konsultasi Real-Time dengan Admin
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Masuk menggunakan Kode Login Pengguna dari instansi wilayahmu
                  untuk memulai konsultasi langsung yang dibalas secara real-time
                  oleh Admin.
                </p>
                <button
                  type="button"
                  onClick={onRequireLogin}
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
                >
                  Masuk Sekarang
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PILLAR 2: EDUKASI */}
      {activePillar === "edukasi" && (
        <div className="space-y-6">
          {/* Searchable Catalog for 60+ Edukasi Modules */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 font-display">
                  Kurikulum Sistematis GenRe ({allEdukasiModules.length} Modul)
                </h2>
                <p className="text-xs text-slate-500">
                  60 modul bawaan (kesehatan reproduksi, mental, perencanaan
                  keluarga, karakter) +{" "}
                  {allEdukasiModules.length - EDUKASI_MODULES.length} modul
                  tambahan instansi
                </p>
              </div>
              <span className="text-xs font-mono text-teal-700 font-semibold tabular-nums">
                {filteredEdukasiModules.length} materi tersedia
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={edukasiSearch}
                  onChange={(e) => setEdukasiSearch(e.target.value)}
                  placeholder="Cari materi reproduksi, kesehatan mental, keluarga, atau karakter..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div className="sm:col-span-5">
                <select
                  value={edukasiCatFilter}
                  onChange={(e) => setEdukasiCatFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="all">Semua Bidang Materi</option>
                  {edukasiCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pr-1">
              {filteredEdukasiModules.length === 0 ? (
                <p className="col-span-full py-6 text-center text-xs text-slate-500">
                  Materi tidak ditemukan untuk kata kunci tersebut.
                </p>
              ) : (
                filteredEdukasiModules.map((mod) => {
                  const prog = progressMap.get(mod.id);
                  const active = activeEdukasiModule.id === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setSelectedEdukasiId(mod.id)}
                      className={`text-left p-3.5 rounded-xl border transition-colors space-y-1 ${
                        active
                          ? "bg-slate-900 border-slate-900 text-white"
                          : "bg-slate-50/70 border-slate-200 text-slate-900 hover:border-teal-600 hover:bg-white"
                      }`}
                    >
                      <div
                        className={`text-[11px] flex items-center justify-between ${
                          active ? "text-teal-300" : "text-teal-700"
                        }`}
                      >
                        <span className="font-semibold">{mod.order}</span>
                        {prog?.isCompleted && <span>Selesai</span>}
                      </div>
                      <p className="text-xs font-semibold font-display leading-snug line-clamp-2">
                        {mod.title}
                      </p>
                      <p
                        className={`text-[11px] truncate ${
                          active ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {mod.category}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {renderModuleReader(activeEdukasiModule)}
        </div>
      )}

      {/* PILLAR 3: DAMPINGI */}
      {activePillar === "dampingi" && (
        <div className="space-y-6">
          <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setDampingiTab("udin")}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                dampingiTab === "udin"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Curhat AI UDIN
            </button>
            <button
              type="button"
              onClick={() => setDampingiTab("konselor")}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                dampingiTab === "konselor"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Chat Konselor Sebaya
            </button>
            <button
              type="button"
              onClick={() => setDampingiTab("mental")}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                dampingiTab === "mental"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Pemantauan Kesehatan Mental Harian
            </button>
          </div>

          {dampingiTab === "udin" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8">
                <AiCompanionPanel
                  assistantName="UDIN — Utarakan Dilema Ikuti Nasehat"
                  assistantTagline="Sahabat curhat AI empatik untuk mendengarkan dilema remaja tanpa menghakimi"
                  endpoint="/api/ai/udin"
                  welcomeMessage="Halo! Aku UDIN (Utarakan Dilema Ikuti Nasehat). Apa pun yang sedang kamu rasakan—soal sekolah, keluarga, pertemanan, atau tekanan batin—kamu aman bercerita di sini. Ceritakan apa yang sedang mengganggu pikiranmu hari ini."
                  starterPrompts={[
                    "Aku merasa tertekan dengan ekspektasi nilai dari orang tua.",
                    "Temanku sering menjauh dan aku merasa sendirian di sekolah.",
                    "Aku bingung mengelola kecemasan tentang masa depan setelah lulus.",
                  ]}
                  extraPayload={{
                    userName: youthProfile?.displayName || "Sahabat",
                    moodContext: todayLog
                      ? `Mood hari ini: ${todayLog.moodLabel} (${todayLog.moodScore}/5), stres ${todayLog.stressLevel}/5`
                      : "",
                  }}
                  placeholder="Ceritakan dilemamu kepada UDIN..."
                  safetyNotice="UDIN memberikan pendampingan awal berbasis AI. Untuk konseling manusia secara langsung, gunakan tab Chat Konselor Sebaya atau hubungi layanan darurat 119 ext. 8 / SAPA 129."
                />
              </div>
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Tentang UDIN
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  <strong>Utarakan Dilema Ikuti Nasehat (UDIN)</strong>{" "}
                  dirancang untuk memberi ruang aman pertama saat kamu butuh
                  teman bercerita kapan saja, lalu membantu mengarahkan langkah
                  kecil yang sehat.
                </p>
                <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                  <p className="font-semibold text-slate-800">
                    Butuh respons manusia langsung?
                  </p>
                  <button
                    type="button"
                    onClick={() => setDampingiTab("konselor")}
                    className="text-teal-700 font-semibold hover:text-teal-800"
                  >
                    Beralih ke Chat Konselor Sebaya →
                  </button>
                </div>
              </div>
            </div>
          )}

          {dampingiTab === "konselor" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8">
                {youthProfile ? (
                  <RealtimeChatPanel
                    userId={youthProfile.uid}
                    userName={youthProfile.displayName}
                    operatorId={youthProfile.operatorId}
                    channel="dampingi_konselor"
                    currentRole="youth"
                    currentUid={youthProfile.uid}
                    currentName={youthProfile.displayName}
                    title="Curhat Langsung dengan Konselor Sebaya"
                    subtitle={`Konselor & Admin ${youthProfile.institutionName} membalas real-time`}
                    emptyPrompt="Sapa konselor sebaya di wilayahmu. Percakapan ini hanya dapat diakses oleh kamu dan admin konselor instansimu."
                  />
                ) : (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
                    <HeartHandshake className="w-8 h-8 text-teal-700 mx-auto" />
                    <h3 className="text-base font-semibold text-slate-900 font-display">
                      Masuk untuk Terhubung dengan Konselor Sebaya
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      Curhat sebaya terhubung langsung ke Admin instansi
                      berdasarkan Kode Login Pengguna Anda.
                    </p>
                    <button
                      type="button"
                      onClick={onRequireLogin}
                      className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800"
                    >
                      Masuk Portal
                    </button>
                  </div>
                )}
              </div>
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Jaminan Privasi Konseling
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Seluruh pesanmu tersinkronisasi secara terenkripsi ke ruang
                  konselor instansi wilayahmu dan tidak dapat dilihat oleh
                  operator wilayah lain maupun sesama pengguna.
                </p>
              </div>
            </div>
          )}

          {dampingiTab === "mental" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Daily Check-in Form */}
              <form
                onSubmit={handleSaveMentalCheckin}
                className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 font-display">
                      Check-in Kesehatan Mental Hari Ini
                    </h3>
                    <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      Tanggal: {todayKey}
                    </p>
                  </div>
                  {todayLog && (
                    <span className="text-xs font-semibold text-teal-700">
                      Sudah Tercatat
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Bagaimana suasana hatimu hari ini?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {MOOD_OPTIONS.map((opt) => {
                      const active = moodScore === opt.score;
                      return (
                        <button
                          key={opt.score}
                          type="button"
                          onClick={() => setMoodScore(opt.score)}
                          className={`p-3 rounded-lg border text-left transition-colors ${
                            active
                              ? "bg-teal-700 border-teal-700 text-white"
                              : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100"
                          }`}
                        >
                          <span className="font-mono text-xs font-bold block tabular-nums">
                            {opt.score}/5
                          </span>
                          <span className="text-xs font-semibold block mt-0.5">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <span>Tingkat Stres</span>
                      <span className="font-mono tabular-nums">
                        {stressLevel} / 5
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={stressLevel}
                      onChange={(e) => setStressLevel(Number(e.target.value))}
                      className="w-full accent-teal-700"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>1 Tenang</span>
                      <span>5 Sangat Tinggi</span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <span>Tingkat Energi</span>
                      <span className="font-mono tabular-nums">
                        {energyLevel} / 5
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={energyLevel}
                      onChange={(e) => setEnergyLevel(Number(e.target.value))}
                      className="w-full accent-teal-700"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>1 Lelah</span>
                      <span>5 Bugar</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Faktor yang Memengaruhi Hari Ini (Maks. 8)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {MENTAL_TRIGGER_TAGS.map((tag) => {
                      const active = selectedTriggers.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setSelectedTriggers((prev) =>
                              prev.includes(tag)
                                ? prev.filter((t) => t !== tag)
                                : prev.length < 8
                                ? [...prev, tag]
                                : prev
                            )
                          }
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                            active
                              ? "bg-slate-900 border-slate-900 text-white"
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Catatan Refleksi Singkat
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={journalNote}
                    onChange={(e) => setJournalNote(e.target.value)}
                    placeholder="Apa hal utama yang kamu rasakan atau syukuri hari ini?"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={savingMental}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors disabled:opacity-50"
                  >
                    {savingMental
                      ? "Menyimpan..."
                      : todayLog
                      ? "Perbarui Catatan Hari Ini"
                      : "Simpan Pantauan Harian"}
                  </button>
                  {mentalSavedNotice && (
                    <span className="text-xs font-semibold text-teal-700">
                      Tersimpan & tersinkron ke analitik wilayah!
                    </span>
                  )}
                </div>
              </form>

              {/* 7-Day Trend & History */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 font-display">
                    Riwayat Pemantauan 7 Hari Terakhir
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Grafik skor suasana hati harianmu (1 = Sangat Berat, 5 =
                    Sangat Bahagia)
                  </p>
                </div>

                {mentalLogs.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">
                    Belum ada catatan harian. Mulai catat kondisi mentalmu hari
                    ini di formulir sebelah.
                  </p>
                ) : (
                  <>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <div className="flex items-end justify-between gap-2 h-32">
                        {mentalLogs
                          .slice(0, 7)
                          .reverse()
                          .map((log) => (
                            <div
                              key={log.id}
                              className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                            >
                              <span className="text-[11px] font-mono tabular-nums text-slate-600">
                                {log.moodScore}
                              </span>
                              <div
                                className="w-full max-w-[28px] bg-teal-600 rounded-t-md transition-all"
                                style={{ height: `${(log.moodScore / 5) * 84}px` }}
                                title={`${log.dateKey}: ${log.moodLabel}`}
                              />
                              <span className="text-[10px] font-mono tabular-nums text-slate-500">
                                {log.dateKey.slice(5)}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                      {mentalLogs.slice(0, 7).map((log) => (
                        <div key={log.id} className="py-3 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-900">
                              {log.moodLabel} ({log.moodScore}/5)
                            </span>
                            <span className="font-mono tabular-nums text-slate-500">
                              {log.dateKey}
                            </span>
                          </div>
                          {log.journalNote && (
                            <p className="text-xs text-slate-600 line-clamp-2">
                              {log.journalNote}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PILLAR 4: EKSPLORASI (AI SiCerdik) */}
      {activePillar === "eksplorasi" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <AiCompanionPanel
              assistantName="SiCerdik — Asisten Eksplorasi GenRe"
              assistantTagline="Tanya jawab ilmiah seputar pubertas, kesehatan reproduksi, dan kesiapan berkeluarga"
              endpoint="/api/ai/sicerdik"
              welcomeMessage="Hai! Aku SiCerdik. Kamu bisa bertanya apa saja seputar perubahan pubertas, kesehatan reproduksi, kesiapan berkeluarga, Pendewasaan Usia Perkawinan (PUP), hingga program Keluarga Berencana. Topik apa yang ingin kamu eksplorasi?"
              starterPrompts={[
                "Bagaimana cara menghadapi masa pubertas secara sehat dan percaya diri?",
                "Apa saja syarat kesiapan berkeluarga menurut konsep GenRe?",
                "Jelaskan 8 Fungsi Keluarga dan perannya dalam mencegah stunting.",
                "Apa hubungan perencanaan keluarga berencana dengan masa depan karier remaja?",
              ]}
              placeholder="Tanyakan apa saja ke SiCerdik tentang pubertas atau keluarga berencana..."
            />
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-teal-700">
              <HelpCircle className="w-5 h-5" />
              <h3 className="text-base font-semibold text-slate-900 font-display">
                Panduan Eksplorasi SiCerdik
              </h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              SiCerdik membantu menjawab rasa ingin tahu remaja secara objektif,
              ilmiah, dan sesuai nilai ketahanan keluarga Indonesia agar kamu
              terhindar dari hoaks kesehatan.
            </p>
            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">
                Topik Populer yang Bisa Ditanyakan:
              </p>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Perubahan fisik & emosional saat pubertas</li>
                <li>Pendewasaan Usia Perkawinan (21 & 25 tahun)</li>
                <li>Kesiapan finansial, fisik, dan mental pra-nikah</li>
                <li>Pencegahan Triad KRR & gizi bebas anemia</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* PILLAR 5: LINDUNGI */}
      {activePillar === "lindungi" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Institution Hotline + Direct Admin Chat */}
            <div className="lg:col-span-6 space-y-5">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-rose-700">
                      Kanal Pelaporan Kekerasan Instansi Terhubung
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 font-display mt-1">
                      {operatorInfo?.institutionName ||
                        youthProfile?.institutionName ||
                        "Layanan Perlindungan Wilayah"}
                    </h3>
                  </div>
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                </div>

                {youthProfile ? (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {operatorInfo?.protectionNote ||
                        "Hubungi nomor resmi di bawah ini atau gunakan ruang chat langsung ke Admin untuk melaporkan tindak kekerasan, perundungan, atau kondisi tidak aman."}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                        <span className="text-[11px] text-slate-500 block">
                          Telepon Darurat Instansi
                        </span>
                        {operatorInfo?.protectionPhone ? (
                          <a
                            href={`tel:${operatorInfo.protectionPhone.replace(
                              /[^0-9+]/g,
                              ""
                            )}`}
                            className="font-mono text-sm font-bold text-rose-700 hover:underline mt-0.5 inline-block tabular-nums"
                          >
                            {operatorInfo.protectionPhone}
                          </a>
                        ) : (
                          <span className="text-xs text-slate-500 mt-0.5 block">
                            Belum diatur oleh Admin
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                        <span className="text-[11px] text-slate-500 block">
                          WhatsApp Pengaduan Instansi
                        </span>
                        <span className="font-mono text-sm font-bold text-slate-900 mt-0.5 block tabular-nums">
                          {operatorInfo?.protectionWhatsapp ||
                            "Belum diatur oleh Admin"}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600">
                      Masuk dengan Kode Operator untuk melihat nomor pengaduan
                      instansi wilayahmu dan chat langsung dengan Admin
                      perlindungan.
                    </p>
                    <button
                      type="button"
                      onClick={onRequireLogin}
                      className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 rounded-lg hover:bg-rose-800"
                    >
                      Masuk Portal
                    </button>
                  </div>
                )}
              </div>

              {youthProfile && (
                <RealtimeChatPanel
                  userId={youthProfile.uid}
                  userName={youthProfile.displayName}
                  operatorId={youthProfile.operatorId}
                  channel="lindungi_darurat"
                  currentRole="youth"
                  currentUid={youthProfile.uid}
                  currentName={youthProfile.displayName}
                  title="Chat Langsung Pelaporan ke Admin"
                  subtitle="Laporan ditangani langsung oleh Admin instansi wilayahmu"
                  emptyPrompt="Jika kamu atau temanmu mengalami kekerasan, ancaman, atau perundungan, sampaikan secara aman di sini."
                  urgentAccent
                />
              )}
            </div>

            {/* Government Protection Hotlines */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-display">
                  Layanan Resmi Pemerintah Perlindungan Anak & Perempuan
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Hubungi layanan negara bebas pulsa / resmi di bawah ini kapan
                  pun terjadi kekerasan atau keadaan darurat.
                </p>
              </div>

              <div className="divide-y divide-slate-100">
                {GOVERNMENT_PROTECTION_HOTLINES.map((hotline) => (
                  <div key={hotline.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          {hotline.agency} · {hotline.coverage}
                        </p>
                        <h4 className="text-sm font-bold text-slate-900 font-display">
                          {hotline.serviceName}
                        </h4>
                      </div>
                      <a
                        href={hotline.telHref}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-rose-700 rounded-lg hover:bg-rose-800 transition-colors whitespace-nowrap shrink-0 tabular-nums"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>{hotline.phone}</span>
                      </a>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {hotline.description}
                    </p>
                    <p className="text-xs font-mono text-slate-700">
                      Kanal tambahan: {hotline.secondaryContact}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PILLAR 6: AKSI UNGGUL */}
      {activePillar === "aksi_unggul" && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
              <p className="text-xs font-semibold text-teal-700">
                Pilar Aksi Unggul · Program Kerja & Inovasi GenRe
              </p>
              <h2 className="text-2xl font-bold text-slate-900 font-display">
                Inisiatif Nyata Pengembangan GenRe & Program Instansi
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Ikuti agenda sosialisasi, lokakarya konselor sebaya, dan
                program kerja instansi yang dipublikasikan langsung oleh Admin
                di wilayahmu maupun nasional.
              </p>
              {youthProfile && (
                <div className="pt-2 inline-flex gap-1 p-1 bg-slate-100 rounded-lg self-start">
                  <button
                    type="button"
                    onClick={() => setAksiFilter("all")}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      aksiFilter === "all"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Semua Wilayah
                  </button>
                  <button
                    type="button"
                    onClick={() => setAksiFilter("mine")}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      aksiFilter === "mine"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Instansi Saya ({youthProfile.institutionName})
                  </button>
                </div>
              )}
            </div>
            <div className="md:col-span-5 min-h-[180px] bg-slate-100">
              <img
                src={GENERATED_IMAGES.aksiUnggul}
                alt="Aksi Unggul Program GenRe"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {filteredAksiPosts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <Megaphone className="w-8 h-8 text-slate-300 mx-auto" />
              <h3 className="text-base font-semibold text-slate-900 font-display">
                Belum Ada Publikasi Aksi Unggul
              </h3>
              <p className="text-sm text-slate-500">
                Program pengembangan GenRe yang diterbitkan oleh Admin instansi
                akan muncul di sini secara otomatis.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAksiPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-teal-700">
                        {post.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{post.region}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 font-display leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {post.summary}
                    </p>
                  </div>
                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {post.eventDate}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="w-3.5 h-3.5" />
                        {post.participantsCount} peserta
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium truncate pr-2">
                        {post.institutionName}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReadingPost(post)}
                        className="font-semibold text-teal-700 hover:text-teal-800 shrink-0"
                      >
                        Baca Lengkap
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {readingPost && (
            <div
              className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-teal-700">
                      {readingPost.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{readingPost.institutionName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{readingPost.region}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReadingPost(null)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Tutup
                  </button>
                </div>
                <h3 className="text-xl font-bold text-slate-900 font-display">
                  {readingPost.title}
                </h3>
                <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 flex flex-wrap gap-3">
                  <span>Jadwal: {readingPost.eventDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>Sasaran: {readingPost.targetAudience}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Target: {readingPost.participantsCount} peserta
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {readingPost.content}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PILLAR 7: SURVEI KEPUASAN, KRITIK & SARAN */}
      {activePillar === "survei" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSubmitSurvey}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
          >
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-semibold text-teal-700">
                Evaluasi Layanan GenRe Bedelau
              </p>
              <h2 className="text-xl font-bold text-slate-900 font-display mt-1">
                Survei Kepuasan, Kritik & Saran
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Masukanmu langsung tersinkronisasi ke statistik dasbor Admin
                instansi untuk peningkatan kualitas layanan remaja.
              </p>
            </div>

            {!youthProfile && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-amber-900">
                  Masuk terlebih dahulu menggunakan Kode Login Operator agar
                  survei Anda tercatat ke operator wilayah terkait.
                </p>
                <button
                  type="button"
                  onClick={onRequireLogin}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 shrink-0"
                >
                  Masuk Sekarang
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  label: "Kepuasan Umum",
                  val: overallRating,
                  setter: setOverallRating,
                },
                {
                  label: "Kemudahan Aplikasi",
                  val: easeOfUseRating,
                  setter: setEaseOfUseRating,
                },
                {
                  label: "Kualitas Materi",
                  val: materialQualityRating,
                  setter: setMaterialQualityRating,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {item.label}
                    </span>
                    <span className="font-mono font-bold text-teal-700 tabular-nums">
                      {item.val}/5
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button
                        key={score}
                        type="button"
                        onClick={() => item.setter(score)}
                        aria-label={`${item.label} ${score} bintang`}
                        className={`flex-1 py-1.5 rounded-md border flex items-center justify-center transition-colors ${
                          score <= item.val
                            ? "bg-teal-700 border-teal-700 text-white"
                            : "bg-white border-slate-200 text-slate-400 hover:bg-slate-100"
                        }`}
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Fitur yang Paling Membantu
                </label>
                <select
                  value={favoriteFeature}
                  onChange={(e) =>
                    setFavoriteFeature(
                      e.target.value as
                        | "Bimbing"
                        | "Edukasi"
                        | "Dampingi"
                        | "Eksplorasi"
                        | "Lindungi"
                        | "Aksi Unggul"
                    )
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="Bimbing">Bimbing (Modul & Konsultasi)</option>
                  <option value="Edukasi">Edukasi (Kurikulum GenRe)</option>
                  <option value="Dampingi">Dampingi (AI UDIN, Konselor, Mental)</option>
                  <option value="Eksplorasi">Eksplorasi (AI SiCerdik)</option>
                  <option value="Lindungi">Lindungi (Perlindungan & Hotline)</option>
                  <option value="Aksi Unggul">Aksi Unggul (Program Instansi)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Rekomendasikan ke Teman?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNpsRecommend(true)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      npsRecommend
                        ? "bg-teal-700 border-teal-700 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    Ya, Sangat Layak
                  </button>
                  <button
                    type="button"
                    onClick={() => setNpsRecommend(false)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      !npsRecommend
                        ? "bg-slate-900 border-slate-900 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    Perlu Perbaikan
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kritik (Apa yang perlu dibenahi?)
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                required
                value={surveyCriticism}
                onChange={(e) => setSurveyCriticism(e.target.value)}
                placeholder="Tuliskan kendala atau hal yang menurutmu masih kurang optimal..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Saran Pengembangan
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                required
                value={surveySuggestion}
                onChange={(e) => setSurveySuggestion(e.target.value)}
                placeholder="Ide modul baru, topik diskusi, atau fitur yang ingin kamu lihat di GenRe Bedelau..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={surveyAnonymous}
                onChange={(e) => setSurveyAnonymous(e.target.checked)}
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span>Sembunyikan nama saya (kirim sebagai Anonim)</span>
            </label>

            <div className="flex items-center justify-between gap-4 pt-1">
              <button
                type="submit"
                disabled={savingSurvey}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors disabled:opacity-50"
              >
                {savingSurvey ? "Mengirim Survei..." : "Kirim Survei & Masukan"}
              </button>
              {surveySavedNotice && (
                <span className="text-xs font-semibold text-teal-700">
                  Terima kasih! Survei masuk ke statistik Admin wilayah.
                </span>
              )}
            </div>
          </form>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 font-display">
                Riwayat Masukan Anda ({userSurveys.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Semua kritik dan saran Anda membantu Admin meninjau kebutuhan
                remaja wilayah.
              </p>
            </div>

            {userSurveys.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Belum ada survei yang Anda kirimkan.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                {userSurveys.map((sv) => (
                  <div key={sv.id} className="py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-teal-700">
                        Skor {sv.overallRating}/5 · Favorit {sv.favoriteFeature}
                      </span>
                      <span className="text-slate-400">
                        {sv.npsRecommend ? "Direkomendasikan" : "Perlu Perbaikan"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">
                      <strong className="text-slate-900">Kritik:</strong>{" "}
                      {sv.criticism}
                    </p>
                    <p className="text-xs text-slate-700">
                      <strong className="text-slate-900">Saran:</strong>{" "}
                      {sv.suggestion}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
