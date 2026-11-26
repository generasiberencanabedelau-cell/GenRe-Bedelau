import React, { useEffect, useRef, useState } from "react";
import { Send, RotateCcw, AlertCircle } from "lucide-react";
import type { AiChatMessage } from "../types";

interface AiCompanionPanelProps {
  assistantName: string;
  assistantTagline: string;
  endpoint: "/api/ai/udin" | "/api/ai/sicerdik";
  welcomeMessage: string;
  starterPrompts: string[];
  extraPayload?: Record<string, string>;
  placeholder: string;
  safetyNotice?: string;
}

export function AiCompanionPanel({
  assistantName,
  assistantTagline,
  endpoint,
  welcomeMessage,
  starterPrompts,
  extraPayload,
  placeholder,
  safetyNotice,
}: AiCompanionPanelProps) {
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: welcomeMessage,
      timestamp: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  async function submitPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const nowTime = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: AiChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: nowTime,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          ...extraPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghubungi layanan AI.");
      }

      const replyMsg: AiChatMessage = {
        id: `model-${Date.now()}`,
        role: "model",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses pertanyaan."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setMessages([
      {
        id: "welcome",
        role: "model",
        text: welcomeMessage,
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setError(null);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl flex flex-col h-[560px] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50/70">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-slate-900 font-display truncate">
            {assistantName}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {assistantTagline}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Sesi Baru</span>
        </button>
      </div>

      {safetyNotice && (
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
          {safetyNotice}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/30">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1 px-1">
                <span className="font-medium text-slate-700">
                  {isUser ? "Kamu" : assistantName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{msg.timestamp}</span>
              </div>
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-800"
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex flex-col items-start">
            <span className="text-[11px] text-slate-500 mb-1 px-1">
              {assistantName} sedang menuliskan tanggapan...
            </span>
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-500">
              Menyusun jawaban yang tepat untukmu...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {messages.length <= 1 && starterPrompts.length > 0 && (
        <div className="px-4 py-2.5 border-t border-slate-100 bg-white flex flex-wrap gap-2">
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => submitPrompt(prompt)}
              disabled={loading}
              className="text-left px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200/80 rounded-lg hover:bg-teal-100 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="px-4 py-2.5 bg-rose-50 border-t border-rose-200 flex items-center gap-2 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPrompt(input);
        }}
        className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          placeholder={placeholder}
          className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>Kirim</span>
        </button>
      </form>
    </div>
  );
}
