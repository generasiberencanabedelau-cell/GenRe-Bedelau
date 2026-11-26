import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  HeartHandshake,
  MapPin,
  Megaphone,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import { GENERATED_IMAGES } from "../data/bedelauContent";
import type {
  AksiUnggulPost,
  BedelauPillar,
  RegionalProgressDoc,
} from "../types";
import { PWAInstallButton } from "./PWAInstallButton";

interface PublicOverviewProps {
  regionalProgress: RegionalProgressDoc[];
  aksiUnggulPosts: AksiUnggulPost[];
  isAuthenticated: boolean;
  userRole: "youth" | "admin" | null;
  onOpenAuth: (defaultRole?: "youth" | "admin") => void;
  onNavigatePillar: (pillar: BedelauPillar) => void;
  onOpenAdmin: () => void;
}

const PILLARS: {
  id: BedelauPillar;
  letter: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "bimbing",
    letter: "B",
    title: "Bimbing",
    description:
      "40+ modul pembelajaran interaktif dengan kuis refleksi dan sistem chat konsultasi real-time bersama Admin wilayah.",
    icon: BookOpen,
  },
  {
    id: "edukasi",
    letter: "E",
    title: "Edukasi",
    description:
      "60+ materi sistematis seputar organ reproduksi, kesehatan mental, perencanaan keluarga, hingga pembentukan karakter.",
    icon: Sparkles,
  },
  {
    id: "dampingi",
    letter: "D",
    title: "Dampingi",
    description:
      "Curhat dengan AI UDIN (Utarakan Dilema Ikuti Nasehat), konselor sebaya real-time, dan pantau mood harian.",
    icon: HeartHandshake,
  },
  {
    id: "eksplorasi",
    letter: "E",
    title: "Eksplorasi",
    description:
      "Tanya jawab cerdas bersama AI SiCerdik mengenai pubertas, Triad KRR, dan kesiapan berkeluarga.",
    icon: Compass,
  },
  {
    id: "lindungi",
    letter: "L",
    title: "Lindungi",
    description:
      "Hotline pelaporan instansi, chat langsung Admin perlindungan, serta direktori layanan pemerintah anak & perempuan.",
    icon: ShieldAlert,
  },
  {
    id: "aksi_unggul",
    letter: "AU",
    title: "Aksi Unggul",
    description:
      "Publikasi program kerja instansi dan pengembangan inisiatif GenRe di berbagai daerah.",
    icon: Megaphone,
  },
];

export function PublicOverview({
  regionalProgress,
  aksiUnggulPosts,
  isAuthenticated,
  userRole,
  onOpenAuth,
  onNavigatePillar,
  onOpenAdmin,
}: PublicOverviewProps) {
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [selectedPost, setSelectedPost] = useState<AksiUnggulPost | null>(null);

  const summary = useMemo(() => {
    if (regionalProgress.length === 0) {
      return {
        totalRegions: 0,
        totalYouth: 0,
        totalPikr: 0,
        avgModuleRate: 0,
      };
    }
    const totalYouth = regionalProgress.reduce(
      (acc, r) => acc + r.activeYouthCount,
      0
    );
    const totalPikr = regionalProgress.reduce((acc, r) => acc + r.pikrCount, 0);
    const avgModuleRate = Math.round(
      regionalProgress.reduce((acc, r) => acc + r.moduleCompletionRate, 0) /
        regionalProgress.length
    );
    return {
      totalRegions: regionalProgress.length,
      totalYouth,
      totalPikr,
      avgModuleRate,
    };
  }, [regionalProgress]);

  const uniqueRegions = useMemo(
    () => Array.from(new Set(regionalProgress.map((r) => r.region))),
    [regionalProgress]
  );

  const filteredRegions = useMemo(() => {
    if (regionFilter === "all") return regionalProgress;
    return regionalProgress.filter((r) => r.region === regionFilter);
  }, [regionalProgress, regionFilter]);

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Split Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-medium text-teal-700 tracking-wide">
                Generasi Berencana Indonesia · 100+ Modul · Sinkronisasi Multi-Wilayah
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-slate-900 leading-[1.15] tracking-tight text-balance font-display">
                GenRe Bedelau: Ruang Tumbuh, Edukasi, dan Perlindungan Remaja
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                Platform terpusat yang menghubungkan remaja dengan operator
                wilayah dan instansi melalui enam pilar{" "}
                <strong className="font-semibold text-slate-800">
                  Bimbing, Edukasi, Dampingi, Eksplorasi, Lindungi, Aksi Unggul
                </strong>{" "}
                secara real-time. Dapat dipasang langsung di perangkat untuk
                akses satu klik.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth("youth")}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap"
                  >
                    <span>Masuk Portal Remaja</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth("admin")}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
                  >
                    <span>Daftar Admin / Instansi</span>
                  </button>
                </>
              ) : userRole === "admin" ? (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap"
                >
                  <span>Buka Dasbor Admin</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigatePillar("bimbing")}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap"
                >
                  <span>Lanjutkan Belajar di Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <PWAInstallButton variant="secondary" label="Unduh Aplikasi" />
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-full bg-slate-100">
            <img
              src={GENERATED_IMAGES.heroYouth}
              alt="Remaja GenRe Bedelau berdiskusi di ruang komunitas"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Full-Width 4-Column Regional KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Wilayah Terpantau</p>
            <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
              {summary.totalRegions}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Laporan aktif operator
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Remaja Terjangkau</p>
            <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
              {summary.totalYouth.toLocaleString("id-ID")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Partisipan terdata wilayah
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Unit PIK-R Aktif</p>
            <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums font-display">
              {summary.totalPikr.toLocaleString("id-ID")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Pusat informasi & konseling
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Rata-Rata Capaian Modul</p>
            <p className="text-2xl font-bold text-teal-700 mt-1 tabular-nums font-display">
              {summary.avgModuleRate}%
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Progres kurikulum GenRe
            </p>
          </div>
        </div>
      </section>

      {/* Regional Youth Activity Progress */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 font-display">
              Progres Kegiatan Remaja Setiap Wilayah
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Rekapitulasi komprehensif yang dikelola langsung oleh masing-masing
              Admin operator wilayah secara real-time.
            </p>
          </div>

          {uniqueRegions.length > 0 && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="region-filter"
                className="text-xs font-medium text-slate-600 whitespace-nowrap"
              >
                Filter Wilayah:
              </label>
              <select
                id="region-filter"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="all">Semua Wilayah</option>
                {uniqueRegions.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {filteredRegions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <MapPin className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="text-base font-semibold text-slate-900 font-display">
              Belum Ada Laporan Progres Wilayah yang Dipublikasikan
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Admin atau operator instansi dapat mempublikasikan progres
              kegiatan remaja wilayahnya langsung melalui menu Progres Wilayah di
              Dasbor Admin.
            </p>
            <button
              type="button"
              onClick={() =>
                userRole === "admin" ? onOpenAdmin() : onOpenAuth("admin")
              }
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <span>
                {userRole === "admin"
                  ? "Tambah Progres Wilayah di Dasbor"
                  : "Daftar Sebagai Admin Wilayah"}
              </span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Data Grid */}
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[12px] font-semibold text-slate-600">
                      <th className="py-3 px-4">Wilayah & Instansi</th>
                      <th className="py-3 px-4 text-right">Remaja Aktif</th>
                      <th className="py-3 px-4 text-right">Sesi</th>
                      <th className="py-3 px-4 text-right">Modul</th>
                      <th className="py-3 px-4 text-right">Pantau Mental</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredRegions.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">
                            {item.region}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {item.institutionName} · {item.highlightProgram}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                          {item.activeYouthCount.toLocaleString("id-ID")}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                          {item.sessionsHeld}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-teal-700 font-semibold">
                          {item.moduleCompletionRate}%
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                          {item.mentalCheckinRate}%
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium">
                          <span
                            className={
                              item.status === "Unggulan"
                                ? "text-teal-700"
                                : item.status === "Prioritas"
                                ? "text-amber-700"
                                : "text-slate-700"
                            }
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Visual Regional Comparison */}
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 font-display">
                  Capaian Modul & Check-in Mental
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbandingan persentase keaktifan per wilayah
                </p>
              </div>
              <div className="space-y-4">
                {filteredRegions.slice(0, 6).map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 truncate pr-2">
                        {item.region}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 shrink-0">
                        {item.moduleCompletionRate}% / {item.mentalCheckinRate}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                      <div
                        className="bg-teal-600 h-full"
                        style={{ width: `${item.moduleCompletionRate}%` }}
                        title={`Capaian Modul: ${item.moduleCompletionRate}%`}
                      />
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="bg-slate-700 h-full"
                        style={{ width: `${item.mentalCheckinRate}%` }}
                        title={`Pantau Mental: ${item.mentalCheckinRate}%`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center gap-4 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-teal-600 rounded-xs inline-block" />
                  Capaian Modul
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-slate-700 rounded-xs inline-block" />
                  Pantau Mental
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Six Pillars of BEDELAU */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-display">
            Enam Pilar Layanan Bedelau
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Ekosistem pendampingan remaja yang terintegrasi dari pembelajaran
            hingga pelaporan perlindungan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => {
                  if (
                    !isAuthenticated &&
                    pillar.id !== "aksi_unggul" &&
                    pillar.id !== "edukasi"
                  ) {
                    onOpenAuth("youth");
                  } else {
                    onNavigatePillar(pillar.id);
                  }
                }}
                className="text-left bg-white border border-slate-200 rounded-xl p-6 hover:border-teal-600 transition-colors flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-teal-700">
                      Pilar {pillar.letter}
                    </span>
                    <Icon className="w-5 h-5 text-slate-400 group-hover:text-teal-700 transition-colors" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 font-display">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                  <span>Buka Fitur {pillar.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Latest Aksi Unggul Feed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 font-display">
              Sorotan Aksi Unggul Instansi
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Inisiatif pengembangan program GenRe dan program kerja instansi
              dari berbagai wilayah.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePillar("aksi_unggul")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
          >
            <span>Lihat Semua Program</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {aksiUnggulPosts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col sm:flex-row items-center gap-6">
            <img
              src={GENERATED_IMAGES.aksiUnggul}
              alt="Kegiatan Aksi Unggul GenRe"
              referrerPolicy="no-referrer"
              className="w-full sm:w-56 h-36 object-cover rounded-lg shrink-0"
            />
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-slate-900 font-display">
                Siap Mempublikasikan Program Kerja Instansi Anda
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Belum ada postingan Aksi Unggul yang diterbitkan. Admin wilayah
                dapat mempublikasikan program kerja dan agenda pengembangan GenRe
                melalui Dasbor Admin.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {aksiUnggulPosts.slice(0, 3).map((post) => (
              <article
                key={post.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                    <span className="font-medium text-teal-700">
                      {post.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.region}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 font-display leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {post.summary}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate pr-2">{post.institutionName}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    className="font-semibold text-teal-700 hover:text-teal-800 shrink-0"
                  >
                    Baca Detail
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Detail Modal for Aksi Unggul Post */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-teal-700">
                  {selectedPost.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedPost.institutionName}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedPost.region}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Tutup
              </button>
            </div>
            <h3 className="text-xl font-bold text-slate-900 font-display">
              {selectedPost.title}
            </h3>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
              <span>Jadwal: {selectedPost.eventDate}</span>
              <span aria-hidden="true">·</span>
              <span>Sasaran: {selectedPost.targetAudience}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Users className="w-3.5 h-3.5" />
                Target {selectedPost.participantsCount.toLocaleString("id-ID")}{" "}
                peserta
              </span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {selectedPost.content}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
