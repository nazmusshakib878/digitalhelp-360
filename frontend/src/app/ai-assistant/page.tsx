"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Send, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";

type Message = { role: "user" | "assistant" | "error"; text: string };

/** Turn internal paths mentioned in a reply into real links. */
function renderText(text: string) {
  const parts = text.split(/(\/(?:jobs|bank-jobs|cv-maker|services|support|account)\b)/g);
  return parts.map((part, i) =>
    /^\/(jobs|bank-jobs|cv-maker|services|support|account)$/.test(part) ? (
      <Link key={i} href={part} className="font-bold text-[#008A78] underline">
        {part}
      </Link>
    ) : (
      <span key={i} className="whitespace-pre-wrap">
        {part}
      </span>
    )
  );
}

export default function AiAssistantPage() {
  const { lang, openBooking } = useApp();
  const bn = lang === "bn";
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "স্বাগতম! আমি Digital Help 360-এর সহকারী। চাকরি, ব্যাংক জব, ভর্তি বা CV সম্পর্কে প্রশ্ন করতে পারেন। নির্দিষ্ট বিজ্ঞপ্তি, ফি বা শেষ তারিখের জন্য সবসময় মূল নোটিশ যাচাই করুন।",
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  const scrollDown = () => {
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const userText = input.trim();
    if (!userText || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setLoading(true);
    scrollDown();
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userText }),
      });
      const data = (await res.json().catch(() => null)) as
        | { reply?: string; error?: string }
        | null;
      if (!res.ok || !data?.reply) {
        throw new Error(data?.error || "");
      }
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply as string }]);
    } catch (err) {
      const detail = err instanceof Error ? err.message : "";
      setMessages((prev) => [
        ...prev,
        {
          role: "error",
          text:
            detail ||
            (bn
              ? "উত্তর পাওয়া যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন, অথবা WhatsApp 01926801880-এ যোগাযোগ করুন।"
              : "No reply received. Check your connection and try again, or contact WhatsApp 01926801880."),
        },
      ]);
    } finally {
      setLoading(false);
      scrollDown();
    }
  };

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#F5F3FF] text-[#7C3AED] p-2.5 rounded-[10px]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-[#09283C] text-[22px]">
                {bn ? "Digital Help 360 AI সহকারী" : "Digital Help 360 AI Assistant"}
              </h1>
              <p className="text-[#64748B] text-[13px]">
                {bn
                  ? "চাকরি, ভর্তি ও ডিজিটাল সেবা সংক্রান্ত গাইডলাইন"
                  : "Guidance on jobs, admissions, and digital services"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openBooking("AI সহকারী থেকে আবেদন সহায়তা")}
            className="bg-[#008A78] text-white font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
          >
            {bn ? "আবেদন সহায়তা নিন" : "Get application help"}
          </button>
        </div>

        <div
          ref={listRef}
          aria-live="polite"
          className="bg-[#F5F8FA] border border-[#E2E8F0] rounded-[12px] p-4 min-h-[280px] max-h-[520px] overflow-y-auto flex flex-col gap-3"
        >
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`max-w-[85%] rounded-[12px] px-4 py-3 text-[15px] leading-relaxed ${
                m.role === "user"
                  ? "self-end bg-[#008A78] text-white"
                  : m.role === "error"
                    ? "self-start bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]"
                    : "self-start bg-white border border-[#E2E8F0] text-[#10283D]"
              }`}
            >
              {renderText(m.text)}
            </div>
          ))}
          {loading && (
            <div className="self-start bg-white border border-[#E2E8F0] text-[#64748B] rounded-[12px] px-4 py-3 text-[15px] inline-flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {bn ? "উত্তর তৈরি হচ্ছে…" : "Preparing a reply…"}
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="flex gap-2.5">
          <label htmlFor="ai-question" className="sr-only">
            {bn ? "আপনার প্রশ্ন" : "Your question"}
          </label>
          <input
            id="ai-question"
            type="text"
            value={input}
            maxLength={1000}
            onChange={(e) => setInput(e.target.value)}
            placeholder={bn ? "আপনার প্রশ্ন লিখুন…" : "Type your question…"}
            className="flex-1 min-h-[46px] bg-[#F5F8FA] border border-[#E2E8F0] rounded-[10px] px-4 text-[15px]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-[#09283C] text-white font-bold text-[14px] min-h-[46px] px-5 rounded-[10px] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{bn ? "পাঠান" : "Send"}</span>
          </button>
        </form>
        <p className="text-[12px] text-[#64748B]">
          {bn
            ? "সরাসরি সহায়তা দরকার হলে উপরের “আবেদন সহায়তা নিন” বাটনটি ব্যবহার করুন, অথবা WhatsApp 01926801880-এ যোগাযোগ করুন।"
            : "For direct help, use the “Get application help” button above, or contact WhatsApp 01926801880."}
        </p>
      </div>
    </div>
  );
}
