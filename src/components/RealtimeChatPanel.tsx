import React, { useEffect, useRef, useState } from "react";
import { Send, ShieldCheck, CheckCircle2 } from "lucide-react";
import {
  markThreadRead,
  sendThreadMessage,
  subscribeThreadMessages,
} from "../services/firestoreService";
import type { ChatChannel, ChatMessage } from "../types";

interface RealtimeChatPanelProps {
  userId: string;
  userName: string;
  operatorId: string;
  channel: ChatChannel;
  currentRole: "youth" | "admin";
  currentUid: string;
  currentName: string;
  title: string;
  subtitle: string;
  emptyPrompt: string;
  urgentAccent?: boolean;
}

export function RealtimeChatPanel({
  userId,
  userName,
  operatorId,
  channel,
  currentRole,
  currentUid,
  currentName,
  title,
  subtitle,
  emptyPrompt,
  urgentAccent = false,
}: RealtimeChatPanelProps) {
  const threadId = `${userId}_${channel}`;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeThreadMessages(
      threadId,
      currentRole,
      currentUid,
      (loaded) => {
        setMessages(loaded);
      }
    );
    return () => unsubscribe();
  }, [threadId, currentRole, currentUid]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    if (messages.length > 0) {
      markThreadRead(threadId, currentRole).catch(() => {
        // Ignore if thread metadata hasn't been created yet
      });
    }
  }, [messages.length, threadId, currentRole]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setErrorMsg(null);
    try {
      await sendThreadMessage({
        userId,
        userName,
        operatorId,
        channel,
        senderId: currentUid,
        senderRole: currentRole,
        senderName: currentName,
        text: trimmed,
      });
      setInput("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? "Gagal mengirim pesan. Periksa koneksi Anda."
          : "Gagal mengirim pesan."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl flex flex-col h-[520px] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50/70">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-slate-900 truncate font-display">
            {title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-teal-700 shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span>Sinkronisasi Real-Time</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/40">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-2">
            <CheckCircle2 className="w-8 h-8 text-slate-300" />
            <p className="text-sm font-medium text-slate-700">
              Belum ada percakapan
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              {emptyPrompt}
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderRole === currentRole;
            const timeText = msg.createdAt?.toDate
              ? msg.createdAt.toDate().toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "Baru saja";

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isMine ? "items-end" : "items-start"
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1 px-1">
                  <span className="font-medium text-slate-700">
                    {msg.senderName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {msg.senderRole === "admin" ? "Admin & Konselor" : "Remaja"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{timeText}</span>
                </div>
                <div
                  className={`max-w-[82%] rounded-xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    isMine
                      ? urgentAccent
                        ? "bg-rose-700 text-white"
                        : "bg-teal-700 text-white"
                      : "bg-white border border-slate-200 text-slate-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {errorMsg && (
        <div className="px-4 py-2 bg-rose-50 border-t border-rose-200 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSend}
        className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          placeholder="Tulis pesan Anda di sini..."
          className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
            urgentAccent
              ? "bg-rose-600 hover:bg-rose-700"
              : "bg-teal-700 hover:bg-teal-800"
          }`}
        >
          <Send className="w-4 h-4" />
          <span>{sending ? "Mengirim..." : "Kirim"}</span>
        </button>
      </form>
    </div>
  );
}
