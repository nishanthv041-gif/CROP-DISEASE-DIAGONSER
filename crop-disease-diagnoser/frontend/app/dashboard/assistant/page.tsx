"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import { AssistantChatResponse } from "@/types";
import {
  Bot,
  Send,
  Sparkles,
  User as UserIcon,
  Sprout,
  ScanLine,
  Loader2,
  CheckCircle2,
  HelpCircle
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  suggestedActions?: string[];
  timestamp: string;
}

export default function AssistantPage() {
  const { user, t, language } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text:
        language === "ta"
          ? `வணக்கம் ${user?.name || "விவசாயி"}! நான் உங்கள் AI விவசாய உதவியாளர். தக்காளி, உருளைக்கிழங்கு, மக்காச்சோளம் போன்ற பயிர் நோய்கள், இயற்கை பூஞ்சாணக்கொல்லி மருந்துகள் மற்றும் தடுப்பு முறைகள் பற்றி நீங்கள் எதையும் கேட்கலாம்.`
          : `Hello ${user?.name || "Farmer"}! I am your AI Agronomist Assistant. Feel free to ask me anything about crop diseases, organic remedies, fertilizer schedules, or preventive plant care.`,
      suggestedActions:
        language === "ta"
          ? [
              "தக்காளி இலை கருகல் நோய் தடுப்பது எப்படி?",
              "மக்காச்சோள துரு நோய் சிகிச்சை என்ன?",
              "பயிருக்கு இயற்கை பூச்சி விரட்டி தயார் செய்வது எப்படி?",
              "வெள்ளை ஈக்களை கட்டுப்படுத்துவது எப்படி?"
            ]
          : [
              "How to treat tomato late blight?",
              "What causes common rust on maize?",
              "How to prepare organic Neem spray?",
              "Best practices to prevent bacterial leaf spot"
            ],
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [inputMessage, setInputMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setIsSending(true);

    try {
      const res: AssistantChatResponse = await apiRequest("/api/assistant/chat", {
        method: "POST",
        body: JSON.stringify({
          message: text,
          language: language,
        }),
      });

      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: "bot",
        text: res.reply,
        suggestedActions: res.suggested_actions,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: "bot",
        text: "I encountered a connection error. Please verify your internet and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between">
      <Header title={t.assistantTitle} />

      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col">
        {/* Chat Header Card */}
        <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 flex items-center justify-between mb-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-emerald-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                CropAI Agronomist <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </h3>
              <p className="text-[10px] text-slate-400">
                24/7 Bilingual Agricultural Knowledge Base (English & தமிழ்)
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/detect"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30 transition-colors"
          >
            <ScanLine className="w-3.5 h-3.5" />
            Launch AI Scanner
          </Link>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4 min-h-[420px]">
          {messages.map((msg) => {
            const isBot = msg.sender === "bot";

            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isBot ? "justify-start" : "justify-end"}`}
              >
                {isBot && (
                  <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-xl space-y-2`}>
                  <div
                    className={`p-4 rounded-3xl text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-md ${
                      isBot
                        ? "bg-slate-900/90 text-slate-200 border border-slate-800"
                        : "bg-gradient-to-r from-emerald-600 to-teal-500 text-slate-950 font-medium"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Bot Suggested Prompt Action Chips */}
                  {isBot && msg.suggestedActions && msg.suggestedActions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.suggestedActions.map((action, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleSendMessage(action)}
                          className="text-[11px] px-3 py-1 rounded-full bg-slate-900 hover:bg-emerald-950/60 border border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:text-emerald-300 transition-all text-left"
                        >
                          💬 {action}
                        </button>
                      ))}
                    </div>
                  )}

                  <span className={`block text-[10px] text-slate-500 ${isBot ? "text-left pl-2" : "text-right pr-2"}`}>
                    {msg.timestamp}
                  </span>
                </div>

                {!isBot && (
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0 mt-1 font-bold text-xs">
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </div>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-emerald-400 shrink-0">
                <Bot className="w-4 h-4 animate-bounce" />
              </div>
              <div className="p-3.5 rounded-3xl bg-slate-900 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                <span>Agronomist is reasoning crop response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="relative mt-2"
        >
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-2 shadow-2xl focus-within:border-emerald-500/80 transition-colors">
            <input
              type="text"
              placeholder={t.askPlaceholder}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isSending}
              className="flex-1 bg-transparent px-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isSending || !inputMessage.trim()}
              className="p-3 rounded-xl bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20 hover:bg-emerald-400 disabled:opacity-50 disabled:pointer-events-none transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
