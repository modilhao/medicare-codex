"use client";

import { useState, FormEvent } from "react";

interface LeadFormProps {
  onClose: () => void;
}

export default function LeadForm({ onClose }: LeadFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name || !email || !company) return;

    setStatus("loading");

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, phone }),
      });

      if (!res.ok) throw new Error("Erro");

      setStatus("success");

      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "lead_form_submitted");
      }

      setTimeout(onClose, 2500);
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="bg-indigo-950/50 border border-indigo-500/30 rounded-xl p-4 text-center animate-fade-in">
        <p className="text-green-400 font-medium text-sm">✓ Recebido!</p>
        <p className="text-white/60 text-xs mt-1">
          Entraremos em contato em breve.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#16161d] border border-white/10 rounded-xl p-4 animate-fade-in space-y-2"
    >
      <p className="text-white/70 text-xs font-medium mb-3">
        Deixe seus dados e entraremos em contato:
      </p>

      <input
        type="text"
        placeholder="Seu nome *"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        className="w-full bg-[#1a1a2e] text-white placeholder-white/30 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <input
        type="email"
        placeholder="Seu email *"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="w-full bg-[#1a1a2e] text-white placeholder-white/30 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <input
        type="text"
        placeholder="Empresa *"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        required
        className="w-full bg-[#1a1a2e] text-white placeholder-white/30 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <input
        type="tel"
        placeholder="Telefone (opcional)"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="w-full bg-[#1a1a2e] text-white placeholder-white/30 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
      />

      {status === "error" && (
        <p className="text-red-400 text-xs">Erro ao enviar. Tente novamente.</p>
      )}

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={status === "loading"}
          className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium py-2 rounded-lg transition-colors"
        >
          {status === "loading" ? "Enviando..." : "Enviar"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-2 text-white/40 hover:text-white/70 text-sm transition-colors"
        >
          Fechar
        </button>
      </div>
    </form>
  );
}
