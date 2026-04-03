"use client";

import { useEffect, useRef } from "react";
import { Message } from "@/lib/conversation";

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
  streamingContent: string;
}

function renderContent(content: string) {
  // Convert [text](url) markdown links to <a> tags
  const parts = content.split(/(\[([^\]]+)\]\((https?:\/\/[^\)]+)\))/g);
  const elements: React.ReactNode[] = [];

  let i = 0;
  while (i < parts.length) {
    const part = parts[i];
    if (part.match(/^\[([^\]]+)\]\((https?:\/\/[^\)]+)\)$/)) {
      const text = parts[i + 1] || part;
      const url = parts[i + 2] || "#";
      elements.push(
        <a
          key={i}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            if (typeof window !== "undefined" && window.gtag) {
              window.gtag("event", "calendly_link_clicked", { url });
            }
          }}
          className="text-indigo-400 underline underline-offset-2 hover:text-indigo-300 transition-colors"
        >
          {text}
        </a>
      );
      i += 3;
    } else if (part) {
      elements.push(<span key={i}>{part}</span>);
      i++;
    } else {
      i++;
    }
  }

  return elements;
}

function LoadingDots() {
  return (
    <div className="flex items-center gap-1 px-1 py-1">
      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:0ms]" />
      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:150ms]" />
      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:300ms]" />
    </div>
  );
}

export default function ChatMessages({
  messages,
  isLoading,
  streamingContent,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scrollbar-thin scrollbar-thumb-white/10">
      {messages.map((msg, idx) => (
        <div
          key={idx}
          className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
        >
          {msg.role === "assistant" && (
            <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white mr-2 mt-1 flex-shrink-0">
              21
            </div>
          )}
          <div
            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-[#1e1e2e] text-white rounded-tr-sm"
                : "bg-[#16161d] border border-indigo-500/30 text-white/90 rounded-tl-sm"
            }`}
          >
            {renderContent(msg.content)}
          </div>
        </div>
      ))}

      {/* Streaming message */}
      {streamingContent && (
        <div className="flex justify-start animate-fade-in">
          <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white mr-2 mt-1 flex-shrink-0">
            21
          </div>
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm leading-relaxed bg-[#16161d] border border-indigo-500/30 text-white/90">
            {renderContent(streamingContent)}
            <span className="inline-block w-0.5 h-4 bg-indigo-400 animate-pulse ml-0.5 align-middle" />
          </div>
        </div>
      )}

      {/* Loading dots (before first streaming token) */}
      {isLoading && !streamingContent && (
        <div className="flex justify-start animate-fade-in">
          <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white mr-2 mt-1 flex-shrink-0">
            21
          </div>
          <div className="rounded-2xl rounded-tl-sm px-4 py-2.5 bg-[#16161d] border border-indigo-500/30">
            <LoadingDots />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
