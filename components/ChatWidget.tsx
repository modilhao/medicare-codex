"use client";

import { useState, useEffect, useCallback } from "react";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import LeadForm from "./LeadForm";
import { Message, INITIAL_MESSAGE } from "@/lib/conversation";

const STORAGE_KEY = "21robots_chat";

function loadHistory(): Message[] {
  if (typeof window === "undefined") return [INITIAL_MESSAGE];
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return [INITIAL_MESSAGE];
}

function saveHistory(messages: Message[]) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // ignore
  }
}

interface ChatWidgetProps {
  defaultOpen?: boolean;
}

export default function ChatWidget({ defaultOpen = false }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [showLeadForm, setShowLeadForm] = useState(false);

  // Load history from sessionStorage on mount
  useEffect(() => {
    setMessages(loadHistory());
  }, []);

  // Auto-open after delay
  useEffect(() => {
    if (defaultOpen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        trackEvent("chat_opened");
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [defaultOpen]);

  function trackEvent(name: string, params?: Record<string, string>) {
    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("event", name, params);
    }
  }

  const sendMessage = useCallback(
    async (text: string) => {
      const userMessage: Message = { role: "user", content: text };
      const newMessages = [...messages, userMessage];
      setMessages(newMessages);
      saveHistory(newMessages);
      setIsLoading(true);
      setStreamingContent("");
      trackEvent("chat_message_sent");

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: newMessages }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "Erro desconhecido");
        }

        if (!res.body) throw new Error("Sem stream");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          accumulated += chunk;
          setStreamingContent(accumulated);
        }

        const assistantMessage: Message = {
          role: "assistant",
          content: accumulated,
        };
        const finalMessages = [...newMessages, assistantMessage];
        setMessages(finalMessages);
        saveHistory(finalMessages);
        setStreamingContent("");

        // Check if AI mentioned leaving → show lead form hint
        const lower = accumulated.toLowerCase();
        if (
          lower.includes("me deixa seu email") ||
          lower.includes("deixe seu email")
        ) {
          setTimeout(() => setShowLeadForm(true), 800);
        }
      } catch (err) {
        const errorMessage: Message = {
          role: "assistant",
          content:
            "Ops, tive um problema técnico. Pode tentar novamente? 🙏",
        };
        const finalMessages = [...newMessages, errorMessage];
        setMessages(finalMessages);
        saveHistory(finalMessages);
        setStreamingContent("");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    },
    [messages]
  );

  function handleOpen() {
    setIsOpen(true);
    trackEvent("chat_opened");
  }

  function handleClose() {
    setIsOpen(false);
    trackEvent("chat_closed");
  }

  return (
    <>
      {/* Floating button (when closed) */}
      {!isOpen && (
        <button
          onClick={handleOpen}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-900/50 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
          aria-label="Abrir chat"
        >
          <span className="text-white font-bold text-sm">21</span>
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-[#0a0a0a]" />
        </button>
      )}

      {/* Chat panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-6rem)] flex flex-col rounded-2xl bg-[#0f0f17] border border-white/10 shadow-2xl shadow-indigo-950/60 animate-slide-up">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                21
              </div>
              <div>
                <p className="text-white text-sm font-semibold">21 Robots</p>
                <p className="text-green-400 text-xs flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                  Online agora
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="text-white/40 hover:text-white/80 transition-colors p-1"
              aria-label="Fechar chat"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <ChatMessages
            messages={messages}
            isLoading={isLoading}
            streamingContent={streamingContent}
          />

          {/* Lead form (inline, when triggered) */}
          {showLeadForm && (
            <div className="px-4 pb-2">
              <LeadForm onClose={() => setShowLeadForm(false)} />
            </div>
          )}

          {/* Input */}
          <ChatInput onSend={sendMessage} disabled={isLoading} />
        </div>
      )}
    </>
  );
}
