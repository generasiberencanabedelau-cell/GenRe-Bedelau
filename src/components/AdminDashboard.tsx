import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BookPlus,
  CheckCircle2,
  ClipboardList,
  Copy,
  MapPin,
  Megaphone,
  MessageSquare,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Users,
} from "lucide-react";
import {
  BIMBING_MODULES,
  EDUKASI_MODULES,
  MOOD_OPTIONS,
} from "../data/bedelauContent";
import {
  createAksiUnggulPost,
  createCustomModule,
  removeAksiUnggulPost,
  removeCustomModule,
  removeRegionalProgress,
  saveRegionalProgress,
  subscribeOperatorMentalLogs,
  subscribeOperatorModuleProgress,
  subscribeOperatorSurveys,
  subscribeOperatorThreads,
  subscribeOperatorYouthUsers,
  toggleThreadStatus,
  updateOperatorProtectionSettings,
} from "../services/firestoreService";
import type {
  AdminTab,
  AksiUnggulPost,
  ChatChannel,
  ConsultationThread,
  CustomModuleDoc,
  MentalHealthLog,
  ModuleProgressDoc,
  OperatorProfile,
  RegionalProgressDoc,
  SurveyResponseDoc,
  YouthProfile,
} from "../types";
import { RealtimeChatPanel } from "./RealtimeChatPanel";

interface AdminDashboardProps {
  operator: OperatorProfile;
  onOperatorUpdated: (updated: OperatorProfile) => void;
  allAksiPosts: AksiUnggulPost[];
  allRegionalProgress: RegionalProgressDoc[];
  customModules: CustomModuleDoc[];
}

const CHANNEL_LABELS: Record<ChatChannel, string> = {
  bimbing_konsultasi: "Bimbing · Konsultasi",
  dampingi_konselor: "Dampingi · Konselor Sebaya",
  lindungi_darurat: "Lindungi · Laporan Darurat",
};

export function AdminDashboard({
  operator,
  onOperatorUpdated,
  allAksiPosts,
  allRegionalProgress,
  customModules,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("analitik");
  const [copiedCode, setCopiedCode] = useState(false);

  // Real-time synced operator-scoped datasets
  const [youthUsers, setYouthUsers] = useState<YouthProfile[]>([]);
  const [threads, setThreads] = useState<ConsultationThread[]>([]);
  const [mentalLogs, setMentalLogs] = useState<MentalHealthLog[]>([]);
  const [moduleProgress, setModuleProgress] = useState<ModuleProgressDoc[]>([]);
  const [surveys, setSurveys] = useState<SurveyResponseDoc[]>([]);

  // Youth search
  const [youthSearch, setYouthSearch] = useState("");

  // Chat inbox filter & active thread
  const [channelFilter, setChannelFilter] = useState<"all" | ChatChannel>("all");
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  // Regional Progress form
  const [regRegion, setRegRegion] = useState(operator.region);
  const [regYouthCount, setRegYouthCount] = useState("120");
  const [regPikrCount, setRegPikrCount] = useState("4");
  const [regSessions, setRegSessions] = useState("12");
  const [regModuleRate, setRegModuleRate] = useState("75");
  const [regMentalRate, setRegMentalRate] = useState("68");
  const [regHighlight, setRegHighlight] = useState("");
  const [regStatus, setRegStatus] = useState<"Aktif" | "Prioritas" | "Unggulan">(
    "Aktif"
  );
  const [savingRegion, setSavingRegion] = useState(false);

  // Aksi Unggul form
  const [postTitle, setPostTitle] = useState("");
  const [postCategory, setPostCategory] = useState<
    "Program GenRe" | "Program Kerja Instansi" | "Kegiatan Wilayah"
  >("Program GenRe");
  const [postSummary, setPostSummary] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postDate, setPostDate] = useState("");
  const [postAudience, setPostAudience] = useState("Remaja SMA/Mahasiswa");
  const [postParticipants, setPostParticipants] = useState("100");
  const [savingPost, setSavingPost] = useState(false);

  // Custom Module form
  const [modPillar, setModPillar] = useState<"bimbing" | "edukasi">("edukasi");
  const [modTitle, setModTitle] = useState("");
  const [modCategory, setModCategory] = useState("Kesehatan Reproduksi");
  const [modSubtitle, setModSubtitle] = useState("");
  const [modChapterTitle, setModChapterTitle] = useState("");
  const [modDuration, setModDuration] = useState("10");
  const [modSummary, setModSummary] = useState("");
  const [modKeyPoints, setModKeyPoints] = useState("");
  const [modReflection, setModReflection] = useState("");
  const [modQuizQuestion, setModQuizQuestion] = useState("");
  const [modQuizOpt0, setModQuizOpt0] = useState("");
  const [modQuizOpt1, setModQuizOpt1] = useState("");
  const [modQuizOpt2, setModQuizOpt2] = useState("");
  const [modQuizCorrect, setModQuizCorrect] = useState(0);
  const [modQuizExplain, setModQuizExplain] = useState("");
  const [savingCustomMod, setSavingCustomMod] = useState(false);
  const [customModSaved, setCustomModSaved] = useState(false);

  // Survey search
  const [surveySearch, setSurveySearch] = useState("");

  // Protection Settings form
  const [protInst, setProtInst] = useState(operator.institutionName);
  const [protRegion, setProtRegion] = useState(operator.region);
  const [protAdminName, setProtAdminName] = useState(operator.adminName);
  const [protPhone, setProtPhone] = useState(operator.protectionPhone);
  const [protWhatsapp, setProtWhatsapp] = useState(operator.protectionWhatsapp);
  const [protNote, setProtNote] = useState(operator.protectionNote);
  const [savingProt, setSavingProt] = useState(false);
  const [protSaved, setProtSaved] = useState(false);

  useEffect(() => {
    const unsubUsers = subscribeOperatorYouthUsers(
      operator.operatorId,
      setYouthUsers
    );
    const unsubThreads = subscribeOperatorThreads(
      operator.operatorId,
      setThreads
    );
    const unsubMental = subscribeOperatorMentalLogs(
      operator.operatorId,
      setMentalLogs
    );
    const unsubMods = subscribeOperatorModuleProgress(
      operator.operatorId,
      setModuleProgress
    );
    const unsubSurveys = subscribeOperatorSurveys(
      operator.operatorId,
      setSurveys
    );

    return () => {
      unsubUsers();
      unsubThreads();
      unsubMental();
      unsubMods();
      unsubSurveys();
    };
  }, [operator.operatorId]);

  const myAksiPosts = useMemo(
    () => allAksiPosts.filter((p) => p.operatorId === operator.operatorId),
    [allAksiPosts, operator.operatorId]
  );

  const myRegionalEntries = useMemo(
    () =>
      allRegionalProgress.filter((r) => r.operatorId === operator.operatorId),
    [allRegionalProgress, operator.operatorId]
  );

  const myCustomModules = useMemo(
    () => customModules.filter((m) => m.operatorId === operator.operatorId),
    [customModules, operator.operatorId]
  );

  const surveyStats = useMemo(() => {
    const total = surveys.length;
    if (total === 0) {
      return {
        total: 0,
        avgOverall: "0.0",
        avgEase: "0.0",
        avgMaterial: "0.0",
        recommendPct: 0,
        ratingDist: [5, 4, 3, 2, 1].map((score) => ({
          score,
          count: 0,
          pct: 0,
        })),
        featureBreakdown: [
          "Bimbing",
          "Edukasi",
          "Dampingi",
          "Eksplorasi",
          "Lindungi",
          "Aksi Unggul",
        ].map((feature) => ({ feature, count: 0, pct: 0 })),
      };
    }

    const avgOverall = (
      surveys.reduce((acc, s) => acc + s.overallRating, 0) / total
    ).toFixed(1);
    const avgEase = (
      surveys.reduce((acc, s) => acc + s.easeOfUseRating, 0) / total
    ).toFixed(1);
    const avgMaterial = (
      surveys.reduce((acc, s) => acc + s.materialQualityRating, 0) / total
    ).toFixed(1);
    const recommendPct = Math.round(
      (surveys.filter((s) => s.npsRecommend).length / total) * 100
    );

    const ratingDist = [5, 4, 3, 2, 1].map((score) => {
      const count = surveys.filter((s) => s.overallRating === score).length;
      return { score, count, pct: Math.round((count / total) * 100) };
    });

    const featureBreakdown = [
      "Bimbing",
      "Edukasi",
      "Dampingi",
      "Eksplorasi",
      "Lindungi",
      "Aksi Unggul",
    ]
      .map((feature) => {
        const count = surveys.filter((s) => s.favoriteFeature === feature).length;
        return { feature, count, pct: Math.round((count / total) * 100) };
      })
      .sort((a, b) => b.count - a.count);

    return {
      total,
      avgOverall,
      avgEase,
      avgMaterial,
      recommendPct,
      ratingDist,
      featureBreakdown,
    };
  }, [surveys]);

  const filteredSurveys = useMemo(() => {
    const q = surveySearch.trim().toLowerCase();
    if (!q) return surveys;
    return surveys.filter(
      (s) =>
        s.userName.toLowerCase().includes(q) ||
        s.criticism.toLowerCase().includes(q) ||
        s.suggestion.toLowerCase().includes(q) ||
        s.favoriteFeature.toLowerCase().includes(q)
    );
  }, [surveys, surveySearch]);

  const analytics = useMemo(() => {
    const unreadThreads = threads.filter((t) => t.unreadByAdmin).length;
    const urgentThreads = threads.filter(
      (t) => t.channel === "lindungi_darurat" && t.status === "open"
    ).length;
    const completedModCount = moduleProgress.filter((m) => m.isCompleted).length;
    const avgMood =
      mentalLogs.length > 0
        ? (
            mentalLogs.reduce((sum, l) => sum + l.moodScore, 0) /
            mentalLogs.length
          ).toFixed(1)
        : "0.0";

    const moodDist = [1, 2, 3, 4, 5].map((score) => {
      const opt = MOOD_OPTIONS.find((m) => m.score === score)!;
      const count = mentalLogs.filter((l) => l.moodScore === score).length;
      return { score, label: opt.label, count };
    });

    const triggerCounts: Record<string, number> = {};
    for (const log of mentalLogs) {
      for (const t of log.triggers) {
        triggerCounts[t] = (triggerCounts[t] || 0) + 1;
      }
    }
    const topTriggers = Object.entries(triggerCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const channelCounts: Record<ChatChannel, number> = {
      bimbing_konsultasi: threads.filter(
        (t) => t.channel === "bimbing_konsultasi"
      ).length,
      dampingi_konselor: threads.filter(
        (t) => t.channel === "dampingi_konselor"
      ).length,
      lindungi_darurat: threads.filter(
        (t) => t.channel === "lindungi_darurat"
      ).length,
    };

    return {
      unreadThreads,
      urgentThreads,
      completedModCount,
      avgMood,
      moodDist,
      topTriggers,
      channelCounts,
    };
  }, [threads, moduleProgress, mentalLogs]);

  const filteredUsers = useMemo(() => {
    const q = youthSearch.trim().toLowerCase();
    if (!q) return youthUsers;
    return youthUsers.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.region.toLowerCase().includes(q)
    );
  }, [youthUsers, youthSearch]);

  const filteredThreads = useMemo(() => {
    if (channelFilter === "all") return threads;
    return threads.filter((t) => t.channel === channelFilter);
  }, [threads, channelFilter]);

  const activeThread = useMemo(
    () =>
      filteredThreads.find((t) => t.threadId === selectedThreadId) ||
      filteredThreads[0] ||
      null,
    [filteredThreads, selectedThreadId]
  );

  function copyLoginCode() {
    navigator.clipboard.writeText(operator.loginCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  async function handleAddRegionalProgress(e: React.FormEvent) {
    e.preventDefault();
    if (!regRegion.trim() || !regHighlight.trim()) return;
    setSavingRegion(true);
    try {
      await saveRegionalProgress({
        operatorId: operator.operatorId,
        institutionName: operator.institutionName,
        region: regRegion.trim(),
        activeYouthCount: Number(regYouthCount) || 0,
        pikrCount: Number(regPikrCount) || 0,
        sessionsHeld: Number(regSessions) || 0,
        moduleCompletionRate: Number(regModuleRate) || 0,
        mentalCheckinRate: Number(regMentalRate) || 0,
        highlightProgram: regHighlight.trim(),
        status: regStatus,
      });
      setRegHighlight("");
    } finally {
      setSavingRegion(false);
    }
  }

  async function handlePublishAksiUnggul(e: React.FormEvent) {
    e.preventDefault();
    if (!postTitle.trim() || !postSummary.trim() || !postContent.trim()) return;
    setSavingPost(true);
    try {
      await createAksiUnggulPost({
        operatorId: operator.operatorId,
        institutionName: operator.institutionName,
        region: operator.region,
        title: postTitle.trim(),
        category: postCategory,
        summary: postSummary.trim(),
        content: postContent.trim(),
        eventDate: postDate.trim() || "Bulan Ini",
        targetAudience: postAudience.trim() || "Remaja GenRe",
        participantsCount: Number(postParticipants) || 0,
      });
      setPostTitle("");
      setPostSummary("");
      setPostContent("");
      setPostDate("");
    } finally {
      setSavingPost(false);
    }
  }

  async function handleSaveProtection(e: React.FormEvent) {
    e.preventDefault();
    setSavingProt(true);
    setProtSaved(false);
    try {
      await updateOperatorProtectionSettings({
        operatorId: operator.operatorId,
        loginCode: operator.loginCode,
        institutionName: protInst.trim(),
        region: protRegion.trim(),
        adminName: protAdminName.trim(),
        protectionPhone: protPhone.trim(),
        protectionWhatsapp: protWhatsapp.trim(),
        protectionNote: protNote.trim(),
      });
      onOperatorUpdated({
        ...operator,
        institutionName: protInst.trim(),
        region: protRegion.trim(),
        adminName: protAdminName.trim(),
        protectionPhone: protPhone.trim(),
        protectionWhatsapp: protWhatsapp.trim(),
        protectionNote: protNote.trim(),
      });
      setProtSaved(true);
      setTimeout(() => setProtSaved(false), 3000);
    } finally {
      setSavingProt(false);
    }
  }

  async function handleCreateCustomModule(e: React.FormEvent) {
    e.preventDefault();
    if (!modTitle.trim() || !modSummary.trim() || !modQuizQuestion.trim()) {
      return;
    }
    setSavingCustomMod(true);
    setCustomModSaved(false);
    try {
      const points = modKeyPoints
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
      await createCustomModule({
        operatorId: operator.operatorId,
        institutionName: operator.institutionName,
        pillar: modPillar,
        title: modTitle.trim(),
        category: modCategory.trim() || "Materi Instansi",
        subtitle: modSubtitle.trim() || modSummary.trim().slice(0, 140),
        chapterTitle: modChapterTitle.trim() || modTitle.trim(),
        durationMinutes: Number(modDuration) || 10,
        summary: modSummary.trim(),
        keyPoints: points.length > 0 ? points : [modSummary.trim()],
        reflectionPrompt:
          modReflection.trim() ||
          "Tuliskan satu hal penting yang bisa kamu terapkan setelah membaca materi ini.",
        quizQuestion: modQuizQuestion.trim(),
        quizOptions: [
          modQuizOpt0.trim() || "Pilihan A",
          modQuizOpt1.trim() || "Pilihan B",
          modQuizOpt2.trim() || "Pilihan C",
        ],
        correctIndex: modQuizCorrect,
        quizExplanation:
          modQuizExplain.trim() ||
          "Jawaban yang tepat mencerminkan prinsip utama dalam modul pembelajaran ini.",
      });
      setModTitle("");
      setModSubtitle("");
      setModChapterTitle("");
      setModSummary("");
      setModKeyPoints("");
      setModReflection("");
      setModQuizQuestion("");
      setModQuizOpt0("");
      setModQuizOpt1("");
      setModQuizOpt2("");
      setModQuizExplain("");
      setCustomModSaved(true);
      setTimeout(() => setCustomModSaved(false), 3500);
    } finally {
      setSavingCustomMod(false);
    }
  }

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "analitik", label: "Analitik Operator", icon: BarChart3 },
    { id: "remaja", label: "Remaja Terhubung", icon: Users },
    { id: "chat", label: "Pusat Chat Real-Time", icon: MessageSquare },
    { id: "modul", label: "Modul Belajar", icon: BookPlus },
    { id: "survei", label: "Survei & Saran", icon: ClipboardList },
    { id: "wilayah", label: "Progres Wilayah", icon: MapPin },
    { id: "aksi_unggul", label: "Aksi Unggul", icon: Megaphone },
    { id: "lindungi", label: "Nomor Lindungi", icon: ShieldAlert },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Operator Header + Shareable Login Code */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-teal-700">
              Dasbor Operator Terpusat
            </span>
            <span aria-hidden="true">·</span>
            <span>{operator.region}</span>
            <span aria-hidden="true">·</span>
            <span>Admin: {operator.adminName}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">
            {operator.institutionName}
          </h1>
          <p className="text-xs text-slate-500">
            Entitas terisolasi mandiri dengan sinkronisasi real-time ke database
            pusat GenRe Bedelau.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-[11px] font-medium text-slate-500 block">
              Kode Login Pengguna (Bagikan ke Remaja)
            </span>
            <span className="font-mono text-lg font-bold text-slate-900 tracking-wider tabular-nums">
              {operator.loginCode}
            </span>
          </div>
          <button
            type="button"
            onClick={copyLoginCode}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copiedCode ? "Tersalin" : "Salin Kode"}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.id === "chat" && analytics.unreadThreads > 0 && (
                <span className="font-mono text-[11px] text-rose-700 font-bold tabular-nums">
                  ({analytics.unreadThreads})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ANALYTICS */}
      {activeTab === "analitik" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Remaja Terhubung</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
                {youthUsers.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Menggunakan kode {operator.loginCode}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Rata-Rata Mood Harian</p>
              <p className="text-2xl font-bold text-teal-700 mt-1 tabular-nums font-display">
                {analytics.avgMood} / 5.0
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                Dari {mentalLogs.length} catatan harian
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Modul Diselesaikan</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
                {analytics.completedModCount}
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                Total progres Bimbing & Edukasi
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Chat Belum Dibalas</p>
              <p
                className={`text-2xl font-bold mt-1 tabular-nums font-display ${
                  analytics.unreadThreads > 0
                    ? "text-rose-700"
                    : "text-slate-900"
                }`}
              >
                {analytics.unreadThreads}
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                {analytics.urgentThreads} kanal Lindungi aktif
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Mental Health Mood Distribution */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Distribusi Kondisi Kesehatan Mental Remaja
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Akumulasi check-in harian dari remaja yang terhubung ke
                  operator Anda
                </p>
              </div>
              {mentalLogs.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  Belum ada catatan kesehatan mental yang masuk dari remaja.
                </p>
              ) : (
                <div className="space-y-3">
                  {analytics.moodDist.map((item) => {
                    const pct = Math.round(
                      (item.count / mentalLogs.length) * 100
                    );
                    return (
                      <div key={item.score} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-800">
                            {item.score}. {item.label}
                          </span>
                          <span className="font-mono tabular-nums text-slate-600">
                            {item.count} laporan ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.score <= 2
                                ? "bg-rose-600"
                                : item.score === 3
                                ? "bg-amber-500"
                                : "bg-teal-600"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Channel & Stress Triggers Breakdown */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Aktivitas Kanal Chat & Pemicu Stres Remaja
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ringkasan interaksi real-time dan isu terbanyak
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">
                    Bimbing
                  </span>
                  <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {analytics.channelCounts.bimbing_konsultasi}
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">
                    Konselor
                  </span>
                  <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {analytics.channelCounts.dampingi_konselor}
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">
                    Lindungi
                  </span>
                  <span className="font-mono text-lg font-bold text-rose-700 tabular-nums">
                    {analytics.channelCounts.lindungi_darurat}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <h4 className="text-xs font-semibold text-slate-700">
                  Pemicu Stres Paling Sering Dilaporkan
                </h4>
                {analytics.topTriggers.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada data pemicu yang dicatat.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {analytics.topTriggers.map(([tag, count]) => (
                      <div
                        key={tag}
                        className="py-2 flex items-center justify-between text-xs"
                      >
                        <span className="text-slate-700">{tag}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {count}x
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LINKED YOUTH USERS */}
      {activeTab === "remaja" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 font-display">
                Daftar Remaja Terhubung ({youthUsers.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Hanya menampilkan remaja yang mendaftar menggunakan kode{" "}
                <span className="font-mono">{operator.loginCode}</span>
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={youthSearch}
                onChange={(e) => setYouthSearch(e.target.value)}
                placeholder="Cari nama atau domisili..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Belum ada remaja terdaftar dengan kode{" "}
              <span className="font-mono font-semibold">
                {operator.loginCode}
              </span>
              . Bagikan kode tersebut agar remaja dapat bergabung.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Nama Remaja</th>
                    <th className="py-3 px-4">Domisili / Sekolah</th>
                    <th className="py-3 px-4 text-right">Usia</th>
                    <th className="py-3 px-4 text-right">Modul Selesai</th>
                    <th className="py-3 px-4 text-right">Mood Terakhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredUsers.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {u.displayName}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{u.region}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {u.age} th
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-teal-700 font-semibold">
                        {u.completedModules.length}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        {u.lastMoodScore > 0 ? `${u.lastMoodScore} / 5` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REALTIME CHAT INBOX */}
      {activeTab === "chat" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 space-y-3">
              <h3 className="text-base font-semibold text-slate-900 font-display">
                Antrean Konsultasi & Konseling
              </h3>
              <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    ["all", "Semua"],
                    ["bimbing_konsultasi", "Bimbing"],
                    ["dampingi_konselor", "Konselor"],
                    ["lindungi_darurat", "Lindungi"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setChannelFilter(val)}
                    className={`flex-1 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      channelFilter === val
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredThreads.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Belum ada percakapan masuk pada kanal ini.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
                {filteredThreads.map((t) => {
                  const active = activeThread?.threadId === t.threadId;
                  return (
                    <button
                      key={t.threadId}
                      type="button"
                      onClick={() => setSelectedThreadId(t.threadId)}
                      className={`w-full text-left p-4 transition-colors space-y-1.5 ${
                        active ? "bg-teal-50/70" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {t.userName}
                        </span>
                        <span
                          className={`text-[11px] font-semibold shrink-0 ${
                            t.unreadByAdmin
                              ? "text-rose-700"
                              : "text-slate-400"
                          }`}
                        >
                          {t.unreadByAdmin ? "Baru" : t.status === "resolved" ? "Selesai" : "Dibaca"}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-teal-700">
                        {CHANNEL_LABELS[t.channel]}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {t.lastMessage}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3">
            {activeThread ? (
              <>
                <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs">
                  <span className="text-slate-600">
                    Kanal aktif:{" "}
                    <strong className="text-slate-900">
                      {CHANNEL_LABELS[activeThread.channel]}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      toggleThreadStatus(
                        activeThread.threadId,
                        activeThread.status === "open" ? "resolved" : "open"
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold bg-slate-100 text-slate-800 rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {activeThread.status === "open"
                        ? "Tandai Selesai"
                        : "Buka Kembali"}
                    </span>
                  </button>
                </div>

                <RealtimeChatPanel
                  userId={activeThread.userId}
                  userName={activeThread.userName}
                  operatorId={operator.operatorId}
                  channel={activeThread.channel}
                  currentRole="admin"
                  currentUid={operator.operatorId}
                  currentName={`${operator.adminName} (${operator.institutionName})`}
                  title={`Percakapan dengan ${activeThread.userName}`}
                  subtitle={CHANNEL_LABELS[activeThread.channel]}
                  emptyPrompt="Mulai balas pesan remaja di sini."
                  urgentAccent={activeThread.channel === "lindungi_darurat"}
                />
              </>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
                Pilih salah satu percakapan di sebelah kiri untuk membalas
                secara real-time.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: REGIONAL PROGRESS */}
      {activeTab === "wilayah" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddRegionalProgress}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div>
              <h3 className="text-base font-semibold text-slate-900 font-display">
                Publikasi Progres Wilayah GenRe Bedelau
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Data ini langsung ditampilkan di halaman utama GenRe Bedelau.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Wilayah / Kabupaten / Kota
              </label>
              <input
                type="text"
                value={regRegion}
                onChange={(e) => setRegRegion(e.target.value)}
                maxLength={100}
                required
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Remaja Aktif
                </label>
                <input
                  type="number"
                  min={0}
                  value={regYouthCount}
                  onChange={(e) => setRegYouthCount(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Unit PIK-R
                </label>
                <input
                  type="number"
                  min={0}
                  value={regPikrCount}
                  onChange={(e) => setRegPikrCount(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sesi Berjalan
                </label>
                <input
                  type="number"
                  min={0}
                  value={regSessions}
                  onChange={(e) => setRegSessions(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Capaian Modul (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={regModuleRate}
                  onChange={(e) => setRegModuleRate(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Pantau Mental (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={regMentalRate}
                  onChange={(e) => setRegMentalRate(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Program Utama Wilayah
              </label>
              <input
                type="text"
                value={regHighlight}
                onChange={(e) => setRegHighlight(e.target.value)}
                maxLength={200}
                placeholder="Contoh: Edukasi Triad KRR & Konseling Sebaya Sekolah"
                required
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Status Wilayah
              </label>
              <select
                value={regStatus}
                onChange={(e) =>
                  setRegStatus(
                    e.target.value as "Aktif" | "Prioritas" | "Unggulan"
                  )
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="Aktif">Aktif</option>
                <option value="Unggulan">Unggulan</option>
                <option value="Prioritas">Prioritas</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={savingRegion}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>
                {savingRegion
                  ? "Menyimpan..."
                  : "Publikasikan Progres Wilayah"}
              </span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900 font-display">
              Laporan Wilayah Anda ({myRegionalEntries.length})
            </h3>
            {myRegionalEntries.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Belum ada laporan wilayah dari instansi Anda. Tambahkan melalui
                formulir di sebelah kiri.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myRegionalEntries.map((r) => (
                  <div
                    key={r.id}
                    className="py-4 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-teal-700">
                          {r.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {r.activeYouthCount} remaja · {r.pikrCount} PIK-R
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {r.region}
                      </h4>
                      <p className="text-xs text-slate-600">
                        {r.highlightProgram} (Modul {r.moduleCompletionRate}% ·
                        Mental {r.mentalCheckinRate}%)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeRegionalProgress(r.id)}
                      className="p-2 text-slate-400 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors"
                      aria-label="Hapus laporan wilayah"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: AKSI UNGGUL PUBLISHER */}
      {activeTab === "aksi_unggul" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handlePublishAksiUnggul}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div>
              <h3 className="text-base font-semibold text-slate-900 font-display">
                Buat Postingan Aksi Unggul
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Publikasikan pengembangan program GenRe dan program kerja
                instansi agar dilihat oleh pengguna.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Judul Program / Kegiatan
              </label>
              <input
                type="text"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                maxLength={160}
                required
                placeholder="Contoh: Sekolah Siaga Kependudukan & Duta GenRe 2026"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kategori
                </label>
                <select
                  value={postCategory}
                  onChange={(e) =>
                    setPostCategory(
                      e.target.value as
                        | "Program GenRe"
                        | "Program Kerja Instansi"
                        | "Kegiatan Wilayah"
                    )
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="Program GenRe">Program GenRe</option>
                  <option value="Program Kerja Instansi">
                    Program Kerja Instansi
                  </option>
                  <option value="Kegiatan Wilayah">Kegiatan Wilayah</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jadwal Pelaksanaan
                </label>
                <input
                  type="text"
                  value={postDate}
                  onChange={(e) => setPostDate(e.target.value)}
                  maxLength={40}
                  placeholder="Contoh: 15 Des 2026"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sasaran Peserta
                </label>
                <input
                  type="text"
                  value={postAudience}
                  onChange={(e) => setPostAudience(e.target.value)}
                  maxLength={100}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Target Jumlah Peserta
                </label>
                <input
                  type="number"
                  min={0}
                  value={postParticipants}
                  onChange={(e) => setPostParticipants(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Ringkasan Singkat
              </label>
              <textarea
                rows={2}
                maxLength={400}
                value={postSummary}
                onChange={(e) => setPostSummary(e.target.value)}
                required
                placeholder="Ringkasan program dalam 1-2 kalimat..."
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Detail Program Kerja & Rencana Pelaksanaan
              </label>
              <textarea
                rows={4}
                maxLength={4000}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                required
                placeholder="Uraikan tujuan, agenda kegiatan, dan cara remaja terlibat..."
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={savingPost}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              {savingPost ? "Menerbitkan..." : "Publikasikan ke Aksi Unggul"}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900 font-display">
              Daftar Postingan Aksi Unggul Anda ({myAksiPosts.length})
            </h3>
            {myAksiPosts.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Belum ada postingan Aksi Unggul yang diterbitkan oleh instansi
                Anda.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myAksiPosts.map((post) => (
                  <div
                    key={post.id}
                    className="py-4 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span className="font-semibold text-teal-700">
                          {post.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{post.eventDate}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {post.title}
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {post.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAksiUnggulPost(post.id)}
                      className="p-2 text-slate-400 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors shrink-0"
                      aria-label="Hapus postingan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: LINDUNGI SETTINGS */}
      {activeTab === "lindungi" && (
        <form
          onSubmit={handleSaveProtection}
          className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div>
            <h3 className="text-lg font-semibold text-slate-900 font-display">
              Pengaturan Nomor Layanan Perlindungan & Kekerasan
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung tersinkronisasi ke halaman Lindungi seluruh
              remaja yang terhubung dengan kode{" "}
              <span className="font-mono">{operator.loginCode}</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Instansi
              </label>
              <input
                type="text"
                value={protInst}
                onChange={(e) => setProtInst(e.target.value)}
                maxLength={120}
                required
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Wilayah
              </label>
              <input
                type="text"
                value={protRegion}
                onChange={(e) => setProtRegion(e.target.value)}
                maxLength={100}
                required
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nama Koordinator / Admin
            </label>
            <input
              type="text"
              value={protAdminName}
              onChange={(e) => setProtAdminName(e.target.value)}
              maxLength={100}
              required
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nomor Telepon Pelaporan Kekerasan
              </label>
              <input
                type="text"
                value={protPhone}
                onChange={(e) => setProtPhone(e.target.value)}
                maxLength={40}
                placeholder="Contoh: 0761-889900"
                className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nomor WhatsApp Pengaduan Cepat
              </label>
              <input
                type="text"
                value={protWhatsapp}
                onChange={(e) => setProtWhatsapp(e.target.value)}
                maxLength={40}
                placeholder="Contoh: 0812-3456-7890"
                className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Panduan & Catatan Pelaporan Instansi
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={protNote}
              onChange={(e) => setProtNote(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={savingProt}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-rose-700 rounded-lg hover:bg-rose-800 transition-colors"
            >
              {savingProt ? "Menyimpan..." : "Simpan Pengaturan Lindungi"}
            </button>
            {protSaved && (
              <span className="text-xs font-semibold text-teal-700">
                Pengaturan perlindungan berhasil diperbarui!
              </span>
            )}
          </div>
        </form>
      )}

      {/* TAB 7: MANAGE CUSTOM MODULES + 100 BUILT-IN MODULES OVERVIEW */}
      {activeTab === "modul" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Kurikulum Bawaan GenRe</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
                {BIMBING_MODULES.length + EDUKASI_MODULES.length} Modul
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                {BIMBING_MODULES.length} Bimbing · {EDUKASI_MODULES.length}{" "}
                Edukasi
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Modul Tambahan Instansi</p>
              <p className="text-2xl font-bold text-teal-700 mt-1 tabular-nums font-display">
                {myCustomModules.length} Modul
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Dibuat khusus untuk remaja wilayah Anda
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Total Modul Aktif</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
                {BIMBING_MODULES.length +
                  EDUKASI_MODULES.length +
                  myCustomModules.length}{" "}
                Modul
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Tersinkron ke Portal Pengguna
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateCustomModule}
              className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div>
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Tambah Modul Pembelajaran Baru
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Modul baru langsung tersedia di tab Bimbing atau Edukasi
                  remaja yang terhubung dengan kode{" "}
                  <span className="font-mono">{operator.loginCode}</span>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Pilar Tujuan
                  </label>
                  <select
                    value={modPillar}
                    onChange={(e) =>
                      setModPillar(e.target.value as "bimbing" | "edukasi")
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="edukasi">Edukasi (Materi GenRe)</option>
                    <option value="bimbing">Bimbing (Pendampingan)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Kategori / Topik
                  </label>
                  <input
                    type="text"
                    value={modCategory}
                    onChange={(e) => setModCategory(e.target.value)}
                    maxLength={80}
                    required
                    placeholder="Contoh: Kesehatan Reproduksi"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Judul Modul
                </label>
                <input
                  type="text"
                  value={modTitle}
                  onChange={(e) => setModTitle(e.target.value)}
                  maxLength={160}
                  required
                  placeholder="Contoh: Manajemen Stres Menghadapi Ujian Sekolah"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Subjudul Singkat
                </label>
                <input
                  type="text"
                  value={modSubtitle}
                  onChange={(e) => setModSubtitle(e.target.value)}
                  maxLength={280}
                  placeholder="Deskripsi singkat tujuan pembelajaran modul ini..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Judul Bagian Materi
                  </label>
                  <input
                    type="text"
                    value={modChapterTitle}
                    onChange={(e) => setModChapterTitle(e.target.value)}
                    maxLength={140}
                    placeholder="Contoh: Langkah Praktis Mengelola Pikiran"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Durasi (Menit)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={modDuration}
                    onChange={(e) => setModDuration(e.target.value)}
                    className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Ringkasan Materi Utama
                </label>
                <textarea
                  rows={3}
                  maxLength={2000}
                  required
                  value={modSummary}
                  onChange={(e) => setModSummary(e.target.value)}
                  placeholder="Tuliskan penjelasan inti modul yang mudah dipahami remaja..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Poin Penting (pisahkan dengan baris baru / Enter)
                </label>
                <textarea
                  rows={3}
                  value={modKeyPoints}
                  onChange={(e) => setModKeyPoints(e.target.value)}
                  placeholder={"Poin pertama...\nPoin kedua...\nPoin ketiga..."}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Pertanyaan Refleksi Diri
                </label>
                <input
                  type="text"
                  value={modReflection}
                  onChange={(e) => setModReflection(e.target.value)}
                  maxLength={350}
                  placeholder="Contoh: Apa langkah kecil yang ingin kamu mulai minggu ini?"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <p className="text-xs font-semibold text-slate-800">
                  Kuis Evaluasi Singkat
                </p>
                <input
                  type="text"
                  required
                  maxLength={350}
                  value={modQuizQuestion}
                  onChange={(e) => setModQuizQuestion(e.target.value)}
                  placeholder="Pertanyaan kuis untuk menguji pemahaman remaja..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={modQuizOpt0}
                    onChange={(e) => setModQuizOpt0(e.target.value)}
                    placeholder="Opsi A"
                    className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    value={modQuizOpt1}
                    onChange={(e) => setModQuizOpt1(e.target.value)}
                    placeholder="Opsi B"
                    className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    value={modQuizOpt2}
                    onChange={(e) => setModQuizOpt2(e.target.value)}
                    placeholder="Opsi C"
                    className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Jawaban Benar
                    </label>
                    <select
                      value={modQuizCorrect}
                      onChange={(e) => setModQuizCorrect(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    >
                      <option value={0}>Opsi A</option>
                      <option value={1}>Opsi B</option>
                      <option value={2}>Opsi C</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Pembahasan Jawaban
                    </label>
                    <input
                      type="text"
                      value={modQuizExplain}
                      onChange={(e) => setModQuizExplain(e.target.value)}
                      placeholder="Penjelasan singkat jawaban benar..."
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  disabled={savingCustomMod}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {savingCustomMod
                      ? "Menyimpan..."
                      : "Terbitkan Modul Baru"}
                  </span>
                </button>
                {customModSaved && (
                  <span className="text-xs font-semibold text-teal-700">
                    Modul berhasil ditambahkan!
                  </span>
                )}
              </div>
            </form>

            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Daftar Modul Tambahan Instansi ({myCustomModules.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Melengkapi 100 modul bawaan (40 Bimbing & 60 Edukasi) yang
                  sudah terpasang otomatis.
                </p>
              </div>

              {myCustomModules.length === 0 ? (
                <p className="text-sm text-slate-500 py-10 text-center">
                  Belum ada modul tambahan buatan instansi Anda. Tambahkan
                  modul lokal atau materi khusus melalui formulir di sebelah kiri.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
                  {myCustomModules.map((mod) => (
                    <div
                      key={mod.id}
                      className="py-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-xs text-slate-500 flex items-center gap-2">
                          <span className="font-semibold text-teal-700 uppercase">
                            {mod.pillar}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{mod.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {mod.durationMinutes} mnt
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {mod.title}
                        </h4>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {mod.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCustomModule(mod.id)}
                        className="p-2 text-slate-400 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors shrink-0"
                        aria-label="Hapus modul"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: SATISFACTION SURVEY STATISTICS & FEEDBACK */}
      {activeTab === "survei" && (
        <div className="space-y-6">
          {/* 4 KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Total Responden Survei</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
                {surveyStats.total}
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                {surveyStats.recommendPct}% merekomendasikan aplikasi
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Kepuasan Umum</p>
              <p className="text-2xl font-bold text-teal-700 mt-1 tabular-nums font-display">
                {surveyStats.avgOverall} / 5.0
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Skor rata-rata keseluruhan
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Kemudahan Aplikasi</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
                {surveyStats.avgEase} / 5.0
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Navigasi & aksesibilitas
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Kualitas Materi</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
                {surveyStats.avgMaterial} / 5.0
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Relevansi modul & pendampingan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Rating Distribution Chart */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Statistik Distribusi Skor Kepuasan (1–5)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Persentase penilaian responden terhadap layanan GenRe Bedelau
                </p>
              </div>
              {surveyStats.total === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  Belum ada responden survei yang masuk.
                </p>
              ) : (
                <div className="space-y-3">
                  {surveyStats.ratingDist.map((item) => (
                    <div key={item.score} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-800">
                          Bintang {item.score}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600">
                          {item.count} suara ({item.pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.score >= 4
                              ? "bg-teal-600"
                              : item.score === 3
                              ? "bg-amber-500"
                              : "bg-rose-600"
                          }`}
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Favorite Feature Statistical Breakdown */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Statistik Pilar Layanan Paling Membantu
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fitur yang paling banyak dipilih remaja sebagai favorit
                </p>
              </div>
              {surveyStats.total === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  Data statistik pilar favorit akan muncul setelah survei
                  terisi.
                </p>
              ) : (
                <div className="space-y-3">
                  {surveyStats.featureBreakdown.map((item) => (
                    <div key={item.feature} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-800">
                          {item.feature}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600">
                          {item.count} pemilih ({item.pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-slate-800 rounded-full"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* User Criticism & Suggestions List */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Daftar Kritik & Saran Pengguna ({filteredSurveys.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Umpan balik langsung dari remaja yang terhubung ke{" "}
                  {operator.institutionName}
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={surveySearch}
                  onChange={(e) => setSurveySearch(e.target.value)}
                  placeholder="Cari kritik, saran, atau nama..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            {filteredSurveys.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500">
                Belum ada kritik dan saran yang masuk.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredSurveys.map((sv) => (
                  <div key={sv.id} className="p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {sv.userName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-teal-700">
                          Favorit: {sv.favoriteFeature}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500">
                          {sv.npsRecommend
                            ? "Merekomendasikan"
                            : "Perlu Perbaikan"}
                        </span>
                      </div>
                      <span className="font-mono text-slate-700 font-semibold tabular-nums">
                        Umum {sv.overallRating}/5 · Mudah {sv.easeOfUseRating}/5 ·
                        Materi {sv.materialQualityRating}/5
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-lg">
                        <span className="text-[11px] font-semibold text-rose-800 block mb-0.5">
                          Kritik
                        </span>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {sv.criticism}
                        </p>
                      </div>
                      <div className="p-3 bg-teal-50/50 border border-teal-100 rounded-lg">
                        <span className="text-[11px] font-semibold text-teal-800 block mb-0.5">
                          Saran
                        </span>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {sv.suggestion}
                        </p>
                      </div>
                    </div>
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
