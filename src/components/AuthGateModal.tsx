import React, { useState } from "react";
import type { User } from "firebase/auth";
import {
  Building2,
  CheckCircle2,
  Copy,
  KeyRound,
  LogIn,
  UserCheck,
  X,
} from "lucide-react";
import { loginWithGoogle } from "../firebase";
import {
  lookupOperatorCode,
  registerOperatorAccount,
  registerYouthAccount,
} from "../services/firestoreService";
import type { OperatorCodeDoc, OperatorProfile, YouthProfile } from "../types";

interface AuthGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  firebaseUser: User | null;
  initialRoleTab?: "youth" | "admin";
  onYouthRegistered: (profile: YouthProfile) => void;
  onOperatorRegistered: (profile: OperatorProfile) => void;
}

export function AuthGateModal({
  isOpen,
  onClose,
  firebaseUser,
  initialRoleTab = "youth",
  onYouthRegistered,
  onOperatorRegistered,
}: AuthGateModalProps) {
  const [roleTab, setRoleTab] = useState<"youth" | "admin">(initialRoleTab);
  const [authBusy, setAuthBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Youth registration fields
  const [operatorCodeInput, setOperatorCodeInput] = useState("");
  const [verifiedOperator, setVerifiedOperator] =
    useState<OperatorCodeDoc | null>(null);
  const [checkingCode, setCheckingCode] = useState(false);
  const [youthName, setYouthName] = useState(firebaseUser?.displayName || "");
  const [youthAge, setYouthAge] = useState("17");
  const [youthRegion, setYouthRegion] = useState("");

  // Admin registration fields
  const [adminName, setAdminName] = useState(firebaseUser?.displayName || "");
  const [institutionName, setInstitutionName] = useState("");
  const [adminRegion, setAdminRegion] = useState("");
  const [protectionPhone, setProtectionPhone] = useState("");
  const [protectionWhatsapp, setProtectionWhatsapp] = useState("");
  const [createdOperator, setCreatedOperator] =
    useState<OperatorProfile | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  async function handleGoogleSignIn() {
    setAuthBusy(true);
    setError(null);
    try {
      const cred = await loginWithGoogle();
      if (cred.user.displayName) {
        if (!youthName) setYouthName(cred.user.displayName);
        if (!adminName) setAdminName(cred.user.displayName);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? "Gagal masuk dengan Google. Pastikan pop-up browser diizinkan."
          : "Gagal masuk dengan Google."
      );
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleVerifyCode() {
    const cleaned = operatorCodeInput.trim().toUpperCase();
    if (cleaned.length < 4) {
      setError("Masukkan kode operator minimal 4 karakter.");
      return;
    }
    setCheckingCode(true);
    setError(null);
    setVerifiedOperator(null);
    try {
      const found = await lookupOperatorCode(cleaned);
      if (!found) {
        setError(
          "Kode login pengguna tidak ditemukan. Minta kode resmi dari Admin/Instansi wilayah Anda."
        );
      } else {
        setVerifiedOperator(found);
        if (!youthRegion) setYouthRegion(found.region);
      }
    } catch {
      setError("Gagal memeriksa kode operator. Coba lagi.");
    } finally {
      setCheckingCode(false);
    }
  }

  async function handleRegisterYouth(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!verifiedOperator) {
      setError("Verifikasi kode login pengguna dari Admin terlebih dahulu.");
      return;
    }
    if (youthName.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }

    setAuthBusy(true);
    setError(null);
    try {
      const profile = await registerYouthAccount({
        uid: firebaseUser.uid,
        displayName: youthName.trim(),
        age: Number(youthAge) || 17,
        region: youthRegion.trim() || verifiedOperator.region,
        operatorCodeDoc: verifiedOperator,
      });
      onYouthRegistered(profile);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mendaftarkan akun pengguna."
      );
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleRegisterAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !firebaseUser.email) return;
    if (
      adminName.trim().length < 2 ||
      institutionName.trim().length < 2 ||
      adminRegion.trim().length < 2
    ) {
      setError("Lengkapi nama pengelola, nama instansi, dan wilayah.");
      return;
    }

    setAuthBusy(true);
    setError(null);
    try {
      const op = await registerOperatorAccount({
        operatorId: firebaseUser.uid,
        adminEmail: firebaseUser.email,
        adminName: adminName.trim(),
        institutionName: institutionName.trim(),
        region: adminRegion.trim(),
        protectionPhone: protectionPhone.trim(),
        protectionWhatsapp: protectionWhatsapp.trim(),
      });
      setCreatedOperator(op);
      onOperatorRegistered(op);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mendaftarkan operator admin."
      );
    } finally {
      setAuthBusy(false);
    }
  }

  function handleCopyCode() {
    if (!createdOperator) return;
    navigator.clipboard.writeText(createdOperator.loginCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="auth-modal-title"
              className="text-lg font-semibold text-slate-900 font-display"
            >
              Portal Akses GenRe Bedelau
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih peran Pengguna (Remaja) atau Admin (Instansi/Operator Wilayah)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {createdOperator ? (
            <div className="space-y-4">
              <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-teal-800 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Registrasi Admin Berhasil</span>
                </div>
                <p className="text-xs text-teal-900/80 leading-relaxed">
                  Instansi{" "}
                  <strong className="font-semibold">
                    {createdOperator.institutionName}
                  </strong>{" "}
                  ({createdOperator.region}) kini aktif sebagai operator mandiri.
                  Bagikan kode di bawah kepada remaja saat mereka mendaftar agar
                  terhubung langsung ke dasbor Anda:
                </p>
                <div className="flex items-center justify-between gap-3 bg-white border border-teal-300 rounded-lg px-4 py-3 mt-2">
                  <span className="font-mono text-lg font-bold tracking-wider text-slate-900 tabular-nums">
                    {createdOperator.loginCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCode ? "Tersalin" : "Salin Kode"}</span>
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
              >
                Masuk ke Dasbor Admin
              </button>
            </div>
          ) : !firebaseUser ? (
            <div className="space-y-4 py-2">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <p className="text-sm font-medium text-slate-900">
                  Langkah 1: Autentikasi Akun Google
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Masuk menggunakan akun Google Anda terlebih dahulu, lalu pilih
                  pendaftaran sebagai Pengguna (dengan Kode Operator) atau sebagai
                  Admin Instansi untuk mendapatkan Kode Login Pengguna.
                </p>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {authBusy ? "Menghubungkan..." : "Lanjutkan dengan Google"}
                </span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                <span className="text-slate-600 truncate">
                  Terautentikasi:{" "}
                  <strong className="text-slate-900">
                    {firebaseUser.email}
                  </strong>
                </span>
                <span className="text-teal-700 font-medium shrink-0">
                  Terverifikasi
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setRoleTab("youth");
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    roleTab === "youth"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Daftar Pengguna</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoleTab("admin");
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    roleTab === "admin"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Daftar Admin / Instansi</span>
                </button>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
                  {error}
                </div>
              )}

              {roleTab === "youth" ? (
                <form onSubmit={handleRegisterYouth} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Kode Login Pengguna (Wajib dari Admin/Instansi)
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={operatorCodeInput}
                          onChange={(e) => {
                            setOperatorCodeInput(e.target.value.toUpperCase());
                            setVerifiedOperator(null);
                          }}
                          placeholder="Contoh: GRB-PKU8421"
                          maxLength={16}
                          className="w-full pl-9 pr-3 py-2 text-sm font-mono uppercase bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                          required
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleVerifyCode}
                        disabled={checkingCode || !operatorCodeInput.trim()}
                        className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                      >
                        {checkingCode ? "Cek..." : "Verifikasi"}
                      </button>
                    </div>
                    {verifiedOperator && (
                      <div className="mt-2 p-2.5 bg-teal-50 border border-teal-200 rounded-lg text-xs text-teal-900">
                        Terhubung ke{" "}
                        <strong>{verifiedOperator.institutionName}</strong> ·{" "}
                        <span>{verifiedOperator.region}</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={youthName}
                        onChange={(e) => setYouthName(e.target.value)}
                        maxLength={100}
                        placeholder="Nama panggilan atau lengkap"
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Usia (Tahun)
                      </label>
                      <input
                        type="number"
                        min={10}
                        max={35}
                        value={youthAge}
                        onChange={(e) => setYouthAge(e.target.value)}
                        className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Domisili / Sekolah / PIK-R
                    </label>
                    <input
                      type="text"
                      value={youthRegion}
                      onChange={(e) => setYouthRegion(e.target.value)}
                      maxLength={100}
                      placeholder="Contoh: Kota Pekanbaru"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authBusy || !verifiedOperator}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors disabled:opacity-50"
                  >
                    {authBusy
                      ? "Menyimpan Profil..."
                      : "Gabung ke Wilayah & Masuk Portal"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterAdmin} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Nama Admin / Koordinator
                      </label>
                      <input
                        type="text"
                        value={adminName}
                        onChange={(e) => setAdminName(e.target.value)}
                        maxLength={100}
                        placeholder="Nama pengelola"
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Wilayah Kerja
                      </label>
                      <input
                        type="text"
                        value={adminRegion}
                        onChange={(e) => setAdminRegion(e.target.value)}
                        maxLength={100}
                        placeholder="Contoh: Kota Pekanbaru, Riau"
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nama Instansi / Forum GenRe / PIK-R
                    </label>
                    <input
                      type="text"
                      value={institutionName}
                      onChange={(e) => setInstitutionName(e.target.value)}
                      maxLength={120}
                      placeholder="Contoh: Forum GenRe Kota Pekanbaru / PIK-R Sejahtera"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Nomor Lapor Kekerasan (Opsional)
                      </label>
                      <input
                        type="text"
                        value={protectionPhone}
                        onChange={(e) => setProtectionPhone(e.target.value)}
                        maxLength={40}
                        placeholder="Contoh: 0761-123456"
                        className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        WhatsApp Pengaduan (Opsional)
                      </label>
                      <input
                        type="text"
                        value={protectionWhatsapp}
                        onChange={(e) => setProtectionWhatsapp(e.target.value)}
                        maxLength={40}
                        placeholder="Contoh: 0812-xxxx-xxxx"
                        className="w-full px-3 py-2 text-sm tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors disabled:opacity-50"
                  >
                    {authBusy
                      ? "Membuat Operator..."
                      : "Daftar Admin & Buat Kode Login Pengguna"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
