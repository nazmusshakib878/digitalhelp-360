"use client";

import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";

type Message = { role: "user" | "assistant"; text: string };

export default function AiAssistantPage() {
  const { openBooking } = useApp();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "স্বাগতম! আমি Digital Help 360 AI সহকারী। চাকরি, ব্যাংক জব, ভর্তি বা সিভি সম্পর্কে যেকোনো প্রশ্ন করতে পারেন।",
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userText = input.trim();
    setInput("");
    setMessages((prev) => [
      ...prev,
      { role: "user", text: userText },
      {
        role: "assistant",
        text: `আপনার "${userText}" বিষয়ক প্রশ্নের জন্য আমরা প্রয়োজনীয় তথ্য ও আবেদন সহায়তা দিতে পারি। সরাসরি সহায়তা পেতে নিচের "আবেদন সহায়তা নিন" বাটনে ক্লিক করুন অথবা WhatsApp (01926801880)-এ যোগাযোগ করুন।`,
      },
    ]);
  };

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#F5F3FF] text-[#7C3AED] p-2.5 rounded-[10px]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-[#09283C] text-[22px]">
                Digital Help 360 AI সহকারী
              </h1>
              <p className="text-[#64748B] text-[13px]">
                চাকরি, ভর্তি ও ডিজিটাল সেবা সংক্রান্ত তাৎক্ষণিক গাইডলাইন (ডেমো)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openBooking("AI সহকারী থেকে আবেদন সহায়তা")}
            className="bg-[#008A78] text-white font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
          >
            আবেদন সহায়তা নিন
          </button>
        </div>

        <div className="bg-[#F5F8FA] border border-[#E2E8F0] rounded-[12px] p-4 min-h-[280px] flex flex-col gap-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`max-w-[85%] rounded-[12px] px-4 py-3 text-[15px] leading-relaxed ${
                m.role === "user"
                  ? "self-end bg-[#008A78] text-white"
                  : "self-start bg-white border border-[#E2E8F0] text-[#10283D]"
              }`}
            >
              {m.text}
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="flex gap-2.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="আপনার প্রশ্ন লিখুন..."
            className="flex-1 min-h-[46px] bg-[#F5F8FA] border border-[#E2E8F0] rounded-[10px] px-4 text-[15px]"
          />
          <button
            type="submit"
            className="bg-[#09283C] text-white font-bold text-[14px] min-h-[46px] px-5 rounded-[10px] inline-flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>পাঠান</span>
          </button>
        </form>
      </div>
    </div>
  );
}
