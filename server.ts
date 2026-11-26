import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

interface ChatTurn {
  role: "user" | "model";
  text: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "256kb" }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function sanitizeHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const valid: ChatTurn[] = [];
  for (const item of raw.slice(-16)) {
    if (
      item &&
      typeof item === "object" &&
      (item.role === "user" || item.role === "model") &&
      typeof item.text === "string"
    ) {
      const trimmed = item.text.trim().slice(0, 2000);
      if (trimmed.length > 0) {
        valid.push({ role: item.role, text: trimmed });
      }
    }
  }
  return valid;
}

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", service: "genre-bedelau" });
});

app.post("/api/ai/udin", async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "Layanan AI UDIN belum aktif karena GEMINI_API_KEY belum dikonfigurasi di Settings > Secrets.",
    });
    return;
  }

  const history = sanitizeHistory(req.body?.messages);
  const moodContext =
    typeof req.body?.moodContext === "string" ? req.body.moodContext.trim().slice(0, 200) : "";
  const userName =
    typeof req.body?.userName === "string" ? req.body.userName.trim().slice(0, 60) : "Sahabat";

  if (history.length === 0 || history[history.length - 1].role !== "user") {
    res.status(400).json({ error: "Pesan curhat tidak boleh kosong." });
    return;
  }

  const systemInstruction = `Kamu adalah UDIN ("Utarakan Dilema Ikuti Nasehat"), sahabat curhat AI yang hangat, empatik, aman, dan bijaksana dalam ekosistem GenRe Bedelau (Generasi Berencana Indonesia).
Tugasmu mendampingi remaja Indonesia (usia 12-24 tahun) yang sedang menghadapi dilema emosi, hubungan keluarga, pertemanan, tekanan sekolah/kuliah, kecemasan masa depan, atau pencarian jati diri.

Aturan komunikasi UDIN:
1. Gunakan Bahasa Indonesia yang hangat, sopan, setara seperti kakak/konselor sebaya yang peduli, tidak menghakimi, dan ringkas-terstruktur (maksimal 3-4 paragraf pendek atau poin praktis).
2. Validasi perasaan ${userName} terlebih dahulu sebelum memberi sudut pandang dan 2-3 langkah kecil yang realistis untuk dilakukan hari ini.
3. Jika pengguna menyebut tanda bahaya seperti keinginan menyakiti diri sendiri, bunuh diri, kekerasan fisik/seksual, atau ancaman keselamatan, segera nyatakan kepedulian secara tulus dan arahkan untuk menghubungi Konselor Sebaya di menu Dampingi, fitur Lindungi, atau layanan darurat SAPA 129 / 119 ext 8 / 110.
4. Jangan mendiagnosis gangguan medis secara klinis; dorong konsultasi dengan konselor sebaya atau profesional jika keluhan berlanjut.${moodContext ? `\n\nKonteks suasana hati pengguna saat ini: ${moodContext}.` : ""}`;

  try {
    const contents = history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({ error: "AI UDIN tidak mengembalikan respons. Silakan coba lagi." });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan saat menghubungi AI UDIN.";
    console.error("UDIN AI error:", message);
    res.status(500).json({ error: "Gagal memproses curhat bersama UDIN. Silakan coba beberapa saat lagi." });
  }
});

app.post("/api/ai/sicerdik", async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "Layanan AI SiCerdik belum aktif karena GEMINI_API_KEY belum dikonfigurasi di Settings > Secrets.",
    });
    return;
  }

  const history = sanitizeHistory(req.body?.messages);
  const topic =
    typeof req.body?.topic === "string" ? req.body.topic.trim().slice(0, 100) : "";

  if (history.length === 0 || history[history.length - 1].role !== "user") {
    res.status(400).json({ error: "Pertanyaan untuk SiCerdik tidak boleh kosong." });
    return;
  }

  const systemInstruction = `Kamu adalah SiCerdik, asisten edukasi cerdas GenRe Bedelau (Generasi Berencana).
Tugasmu menjawab pertanyaan remaja Indonesia secara ilmiah, akurat, ramah remaja, dan membangun karakter mengenai:
- Menghadapi masa pubertas dan kesehatan reproduksi remaja (anatomi, kebersihan diri, siklus biologis, pencegahan kehamilan usia dini dan IMS/HIV).
- Triad KRR (Kesehatan Reproduksi Remaja): menunda usia perkawinan, menjauhi seks pranikah, dan bebas NAPZA.
- Pendewasaan Usia Perkawinan (PUP), kesiapan berkeluarga (kesiapan fisik, psikologis/mental, finansial, sosial, dan moral), serta 8 Fungsi Keluarga (keagamaan, sosial budaya, cinta kasih, perlindungan, reproduksi, sosialisasi & pendidikan, ekonomi, pembinaan lingkungan).
- Perencanaan keluarga berencana, perencanaan karier, kecakapan hidup (life skills), dan kesehatan mental remaja.

Gaya jawaban SiCerdik:
- Jelaskan secara sistematis, mudah dipahami remaja, menggunakan poin-poin jelas dan contoh kehidupan nyata yang relevan.
- Jaga nada edukatif, positif, objektif, dan berlandaskan prinsip kesehatan serta ketahanan keluarga Indonesia.${topic ? `\n- Fokus topik saat ini: ${topic}.` : ""}`;

  try {
    const contents = history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({ error: "SiCerdik tidak mengembalikan jawaban. Silakan coba lagi." });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan saat menghubungi SiCerdik.";
    console.error("SiCerdik AI error:", message);
    res.status(500).json({ error: "Gagal memproses pertanyaan ke SiCerdik. Silakan coba beberapa saat lagi." });
  }
});

async function startServer() {
  const distDir = path.resolve(__dirname, "dist");
  const isProduction = process.env.NODE_ENV === "production";

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GenRe Bedelau server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
