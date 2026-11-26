import React, { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import {
  auth,
  db,
  handleFirestoreError,
  logoutAccount,
  OperationType,
  testFirestoreConnection,
} from "./firebase";
import {
  subscribePublishedAksiUnggul,
  subscribePublishedCustomModules,
  subscribePublishedRegionalProgress,
} from "./services/firestoreService";
import type {
  AksiUnggulPost,
  BedelauPillar,
  CustomModuleDoc,
  OperatorProfile,
  PortalMode,
  RegionalProgressDoc,
  YouthProfile,
} from "./types";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AuthGateModal } from "./components/AuthGateModal";
import { PublicOverview } from "./components/PublicOverview";
import { YouthWorkspace } from "./components/YouthWorkspace";
import { AdminDashboard } from "./components/AdminDashboard";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { PWAInstallButton } from "./components/PWAInstallButton";

function AppShell() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [operatorProfile, setOperatorProfile] =
    useState<OperatorProfile | null>(null);
  const [youthProfile, setYouthProfile] = useState<YouthProfile | null>(null);

  const [portalMode, setPortalMode] = useState<PortalMode>("overview");
  const [activePillar, setActivePillar] = useState<BedelauPillar>("bimbing");

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalRole, setAuthModalRole] = useState<"youth" | "admin">(
    "youth"
  );

  const [aksiUnggulPosts, setAksiUnggulPosts] = useState<AksiUnggulPost[]>([]);
  const [regionalProgress, setRegionalProgress] = useState<
    RegionalProgressDoc[]
  >([]);
  const [customModules, setCustomModules] = useState<CustomModuleDoc[]>([]);

  useEffect(() => {
    testFirestoreConnection();

    const unsubAksi = subscribePublishedAksiUnggul(setAksiUnggulPosts);
    const unsubReg = subscribePublishedRegionalProgress(setRegionalProgress);
    const unsubMods = subscribePublishedCustomModules(setCustomModules);

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setOperatorProfile(null);
        setYouthProfile(null);
        setAuthReady(true);
        return;
      }

      try {
        const opSnap = await getDoc(doc(db, "operators", user.uid));
        if (opSnap.exists()) {
          setOperatorProfile(opSnap.data() as OperatorProfile);
          setYouthProfile(null);
          setAuthReady(true);
          return;
        }

        const userSnap = await getDoc(doc(db, "users", user.uid));
        if (userSnap.exists()) {
          setYouthProfile(userSnap.data() as YouthProfile);
          setOperatorProfile(null);
          setAuthReady(true);
          return;
        }

        setOperatorProfile(null);
        setYouthProfile(null);
        setAuthReady(true);
      } catch (err) {
        setAuthReady(true);
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      }
    });

    return () => {
      unsubAksi();
      unsubReg();
      unsubMods();
      unsubAuth();
    };
  }, []);

  function openAuthModal(defaultRole: "youth" | "admin" = "youth") {
    setAuthModalRole(defaultRole);
    setAuthModalOpen(true);
  }

  function handleNavigatePillar(pillar: BedelauPillar) {
    setActivePillar(pillar);
    setPortalMode("youth");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleOpenAdminPortal() {
    if (operatorProfile) {
      setPortalMode("admin");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      openAuthModal("admin");
    }
  }

  async function handleSignOut() {
    await logoutAccount();
    setOperatorProfile(null);
    setYouthProfile(null);
    setPortalMode("overview");
  }

  const resolvedRole: "youth" | "admin" | null = operatorProfile
    ? "admin"
    : youthProfile
    ? "youth"
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 Clean Zones */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => setPortalMode("overview")}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display hover:text-teal-700 transition-colors"
          >
            GenRe Bedelau
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setPortalMode("overview")}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                portalMode === "overview"
                  ? "text-teal-700 font-semibold"
                  : ""
              }`}
            >
              Beranda Wilayah
            </button>
            <button
              type="button"
              onClick={() => handleNavigatePillar("bimbing")}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                portalMode === "youth" && activePillar !== "aksi_unggul"
                  ? "text-teal-700 font-semibold"
                  : ""
              }`}
            >
              Portal Remaja
            </button>
            <button
              type="button"
              onClick={handleOpenAdminPortal}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                portalMode === "admin" ? "text-teal-700 font-semibold" : ""
              }`}
            >
              Portal Admin
            </button>
            <button
              type="button"
              onClick={() => handleNavigatePillar("lindungi")}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                portalMode === "youth" && activePillar === "lindungi"
                  ? "text-rose-700 font-semibold"
                  : ""
              }`}
            >
              Lindungi
            </button>
            <button
              type="button"
              onClick={() => handleNavigatePillar("aksi_unggul")}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                portalMode === "youth" && activePillar === "aksi_unggul"
                  ? "text-teal-700 font-semibold"
                  : ""
              }`}
            >
              Aksi Unggul
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            {!authReady ? (
              <span className="text-xs text-slate-400 whitespace-nowrap">
                Memuat...
              </span>
            ) : resolvedRole ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                Keluar Akun
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openAuthModal(portalMode === "admin" ? "admin" : "youth")
                }
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                {firebaseUser ? "Lengkapi Pendaftaran" : "Masuk / Daftar"}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Secondary Quick Nav */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setPortalMode("overview")}
            className={`whitespace-nowrap shrink-0 ${
              portalMode === "overview" ? "text-teal-700 font-semibold" : ""
            }`}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => handleNavigatePillar("bimbing")}
            className={`whitespace-nowrap shrink-0 ${
              portalMode === "youth" ? "text-teal-700 font-semibold" : ""
            }`}
          >
            Portal Remaja
          </button>
          <button
            type="button"
            onClick={handleOpenAdminPortal}
            className={`whitespace-nowrap shrink-0 ${
              portalMode === "admin" ? "text-teal-700 font-semibold" : ""
            }`}
          >
            Portal Admin
          </button>
          <button
            type="button"
            onClick={() => handleNavigatePillar("lindungi")}
            className="whitespace-nowrap shrink-0 text-rose-700"
          >
            Lindungi
          </button>
          <button
            type="button"
            onClick={() => handleNavigatePillar("aksi_unggul")}
            className="whitespace-nowrap shrink-0"
          >
            Aksi Unggul
          </button>
        </div>
      </header>

      {/* Main Viewport */}
      <main className="flex-1">
        {portalMode === "overview" && (
          <PublicOverview
            regionalProgress={regionalProgress}
            aksiUnggulPosts={aksiUnggulPosts}
            isAuthenticated={Boolean(resolvedRole)}
            userRole={resolvedRole}
            onOpenAuth={openAuthModal}
            onNavigatePillar={handleNavigatePillar}
            onOpenAdmin={handleOpenAdminPortal}
          />
        )}

        {portalMode === "youth" && (
          <YouthWorkspace
            activePillar={activePillar}
            onChangePillar={setActivePillar}
            youthProfile={youthProfile}
            aksiUnggulPosts={aksiUnggulPosts}
            customModules={customModules}
            onRequireLogin={() => openAuthModal("youth")}
          />
        )}

        {portalMode === "admin" && operatorProfile && (
          <AdminDashboard
            operator={operatorProfile}
            onOperatorUpdated={setOperatorProfile}
            allAksiPosts={aksiUnggulPosts}
            allRegionalProgress={regionalProgress}
            customModules={customModules}
          />
        )}

        {portalMode === "admin" && !operatorProfile && (
          <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
            <h2 className="text-xl font-bold text-slate-900 font-display">
              Akses Portal Admin & Operator Instansi
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Daftarkan akun instansi atau organisasi Anda untuk mendapatkan
              Kode Login Pengguna unik serta mengelola dasbor analitik, chat
              konsultasi real-time, progres wilayah, dan program Aksi Unggul.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal("admin")}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              Masuk atau Daftar Admin
            </button>
          </div>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            GenRe Bedelau · Bimbing, Edukasi, Dampingi, Eksplorasi, Lindungi,
            Aksi Unggul
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <PWAInstallButton variant="compact" label="Unduh Aplikasi" />
            <button
              type="button"
              onClick={() => handleNavigatePillar("survei")}
              className="hover:text-teal-700 font-medium"
            >
              Survei & Saran
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNavigatePillar("lindungi")}
              className="hover:text-rose-700 font-medium"
            >
              SAPA 129 & Darurat 110
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNavigatePillar("edukasi")}
              className="hover:text-slate-800"
            >
              100+ Modul GenRe
            </button>
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      <AuthGateModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        firebaseUser={firebaseUser}
        initialRoleTab={authModalRole}
        onYouthRegistered={(profile) => {
          setYouthProfile(profile);
          setOperatorProfile(null);
          setPortalMode("youth");
        }}
        onOperatorRegistered={(op) => {
          setOperatorProfile(op);
          setYouthProfile(null);
          setPortalMode("admin");
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
