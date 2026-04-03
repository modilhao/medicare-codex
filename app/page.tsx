"use client";

import { useState } from "react";
import Hero from "@/components/Hero";
import ChatWidget from "@/components/ChatWidget";

export default function Home() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      <Hero onOpenChat={() => setChatOpen(true)} />

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center">
        <p className="text-white/20 text-sm">
          © {new Date().getFullYear()} 21 Robots. Todos os direitos reservados.
        </p>
      </footer>

      <ChatWidget defaultOpen={!chatOpen} />
    </main>
  );
}
