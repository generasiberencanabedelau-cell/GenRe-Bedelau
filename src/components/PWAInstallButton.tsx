import React, { useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface PWAInstallButtonProps {
  variant?: "primary" | "secondary" | "compact";
  label?: string;
}

export function PWAInstallButton({
  variant = "secondary",
  label = "Unduh Aplikasi",
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  async function handleClick() {
    if (isInstallable) {
      const ok = await install();
      if (!ok) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  }

  const btnClass =
    variant === "primary"
      ? "inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
      : variant === "compact"
      ? "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap shrink-0"
      : "inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0";

  return (
    <>
      <button type="button" onClick={handleClick} className={btnClass}>
        <Download className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-teal-700">
                <Smartphone className="w-5 h-5" />
                <h3
                  id="pwa-guide-title"
                  className="text-base font-bold text-slate-900 font-display"
                >
                  Pasang Aplikasi GenRe Bedelau
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Pasang <strong>GenRe Bedelau</strong> di layar utama HP atau
              desktop Anda agar dapat dibuka langsung seperti aplikasi tanpa
              mengetik alamat website berulang kali.
            </p>

            {isIOS ? (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs text-slate-700 leading-relaxed">
                <p className="font-semibold text-slate-900">
                  Panduan iPhone / iPad (Safari):
                </p>
                <p>
                  1. Ketuk tombol <strong>Bagikan (Share)</strong> di bilah
                  bawah Safari.
                </p>
                <p>
                  2. Gulir ke bawah dan pilih{" "}
                  <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>
                  .
                </p>
                <p>
                  3. Ketuk <strong>Tambah</strong> — ikon GenRe Bedelau langsung
                  siap diklik dari layar utama.
                </p>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs text-slate-700 leading-relaxed">
                <p className="font-semibold text-slate-900">
                  Panduan Android & Desktop (Chrome / Edge):
                </p>
                <p>
                  1. Buka menu browser (ikon <strong>⋮</strong> di pojok kanan
                  atas) atau klik ikon <strong>Install / Pasang Aplikasi</strong>{" "}
                  di bilah alamat browser.
                </p>
                <p>
                  2. Pilih <strong>Instal Aplikasi / Tambahkan ke Layar Utama</strong>.
                </p>
                <p>
                  3. Aplikasi akan terpasang dengan ikon GenRe Bedelau dan
                  langsung terbuka dalam mode aplikasi penuh.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
