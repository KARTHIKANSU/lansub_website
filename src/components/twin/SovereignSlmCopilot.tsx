'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Bot,
  Send,
  FileText,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  X,
  Minimize2,
  MessageSquare,
  History,
  Trash2,
} from 'lucide-react';
import { RagDocument } from '@/data/oilGasTwinData';

export interface SlmStructuredResponse {
  assetId: string;
  module: string;
  evidence: string[];
  sensorReadings: string[];
  historicalReferences: string[];
  citations: { docId: string; title: string; docType: string; revision: string; excerpt: string }[];
  recommendedAction: string;
  confidence: string;
  humanApprovalRequired: string;
  safetyGuardrailNote: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  text?: string;
  payload?: SlmStructuredResponse;
}

interface SovereignSlmCopilotProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  userRole: RagDocument['minRole'];
  onChangeRole: (role: RagDocument['minRole']) => void;
  initialPrompt?: string;
  onCreateWorkOrder: (assetId: string, summary: string) => void;
}

const STORAGE_KEY = 'lansub-slm-chat-history-v1';

const PRESET_QUESTIONS = [
  'Why is Compressor C-204 showing abnormal vibration?',
  'What is the current condition of Tank TK-101?',
  'Which SOP applies to this LPG pressure alarm?',
  'Which assets have overdue inspection?',
];

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  sender: 'assistant',
  timestamp: 'Session Ready',
  text: 'Lansub Sovereign SLM Assistant ready. Ask about TK-101, C-204 vibration, PMS piping, or HSE SOPs.',
};

export function SovereignSlmCopilot({
  isOpen,
  onOpen,
  onClose,
  userRole,
  onChangeRole,
  initialPrompt,
  onCreateWorkOrder,
}: SovereignSlmCopilotProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const [stagedIds, setStagedIds] = useState<Record<string, boolean>>({});
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [mounted, setMounted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastInitialPrompt = useRef<string | undefined>(undefined);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      // ignore storage read error
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore storage write error
    }
  }, [messages, mounted]);

  const executeQuery = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setShowHistoryDrawer(false);
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      timestamp: nowLabel,
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuery('');
    setLoading(true);

    try {
      const res = await fetch('/api/slm/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, role: userRole }),
      });
      const data: SlmStructuredResponse = await res.json();
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, sender: 'assistant', timestamp: nowLabel, payload: data },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          timestamp: nowLabel,
          text: 'Local RAG retrieval fallback: inspect C-204 bearing under LOTO-204-MECH after Reliability Engineer approval.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialPrompt && initialPrompt !== lastInitialPrompt.current) {
      lastInitialPrompt.current = initialPrompt;
      executeQuery(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    if (scrollRef.current && !showHistoryDrawer) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen, showHistoryDrawer]);

  const userHistoryPrompts = messages.filter((m) => m.sender === 'user' && m.text);

  const clearHistory = () => {
    setMessages([WELCOME_MSG]);
    setShowHistoryDrawer(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  if (!mounted) return null;

  // Compact Rectangular CAD-Console Chatbot Launcher pinned at screen bottom-right
  if (!isOpen) {
    return createPortal(
      <button
        onClick={onOpen}
        aria-label="Open Sovereign SLM Chatbot Assistant"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[60] flex items-center gap-2.5 px-3.5 py-2.5 rounded-[3px] bg-[#002855] hover:bg-[#0D47A1] text-[#FAFAF8] border border-[#003B7A] shadow-enterprise transition-colors duration-300 ease-weighted"
      >
        <span className="flex items-center justify-center w-6 h-6 rounded-[2px] bg-white/10">
          <Bot className="w-3.5 h-3.5 text-[#FAFAF8]" />
        </span>
        <div className="text-left">
          <div className="text-xs font-medium leading-none">SLM Assistant</div>
          <div className="text-[9px] font-mono text-[#A0A4AC] mt-0.5">PLANT RAG</div>
        </div>
        <MessageSquare className="w-3.5 h-3.5 text-[#A0A4AC] ml-0.5 hidden sm:inline" />
      </button>,
      document.body
    );
  }

  // Compact Responsive Floating Chatbot Card (Mobile + Desktop) with native scrolling (data-lenis-prevent)
  return createPortal(
    <div
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-5 z-[60] sm:w-[410px] h-[74vh] sm:h-[540px] max-h-[82vh] bg-[#FAFAF8] text-[#141517] rounded-[3px] border border-[#DEDED8] shadow-mega flex flex-col overflow-hidden"
    >
      {/* Compact Header */}
      <div className="px-3.5 py-2.5 bg-[#002855] text-[#FAFAF8] flex items-center justify-between gap-2 shrink-0 border-b border-[#003B7A]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-[2px] bg-white/10 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-[#FAFAF8]" />
          </div>
          <div className="min-w-0">
            <div className="font-medium text-xs truncate">Lansub SLM Assistant</div>
            <div className="text-[10px] font-mono text-[#A0A4AC] truncate">
              Plant RAG · {messages.length - 1} msgs
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setShowHistoryDrawer((v) => !v)}
            title="View Chat History"
            aria-label="Toggle Chat History"
            className={`px-2 py-1 rounded-[2px] text-[10px] font-mono font-medium border flex items-center gap-1 transition-colors ${
              showHistoryDrawer
                ? 'bg-[#FAFAF8] text-[#002855] border-[#FAFAF8]'
                : 'bg-white/10 text-[#FAFAF8] border-white/20 hover:bg-white/20'
            }`}
          >
            <History className="w-3 h-3" />
            <span className="hidden sm:inline">History</span>
          </button>

          <select
            value={userRole}
            onChange={(e) => onChangeRole(e.target.value as RagDocument['minRole'])}
            aria-label="RBAC Role"
            className="px-1.5 py-1 rounded-[2px] bg-white/10 border border-white/20 text-[#FAFAF8] font-mono text-[10px] font-medium focus:outline-none"
          >
            <option value="Operator" className="text-[#141517]">L1 Op</option>
            <option value="HSE Officer" className="text-[#141517]">L2 HSE</option>
            <option value="Reliability Engineer" className="text-[#141517]">L3 Rel</option>
            <option value="Plant Director" className="text-[#141517]">L4 Dir</option>
          </select>

          <button
            onClick={onClose}
            className="p-1 rounded-[2px] text-[#A0A4AC] hover:text-white hover:bg-white/10"
            aria-label="Minimize SLM Assistant"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-[2px] text-[#A0A4AC] hover:text-white hover:bg-white/10"
            aria-label="Close SLM Assistant"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Prompt Strip */}
      <div
        data-lenis-prevent
        className="px-3 py-2 bg-[#F2F2EE] border-b border-[#DEDED8] flex gap-1.5 overflow-x-auto no-scrollbar shrink-0"
      >
        {PRESET_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => executeQuery(q)}
            className="px-2.5 py-1 rounded-[2px] bg-[#FAFAF8] hover:border-[#141517] border border-[#DEDED8] text-[10px] font-medium text-[#141517] whitespace-nowrap transition-colors shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat History Panel OR Live Scrollable Chat Thread */}
      {showHistoryDrawer ? (
        <div
          data-lenis-prevent
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 space-y-3 bg-slate-50/70"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase text-slate-500">
              Saved Chat History ({userHistoryPrompts.length} queries)
            </span>
            <button
              onClick={clearHistory}
              className="text-[10px] font-mono font-bold text-red-600 hover:text-red-700 inline-flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Clear History
            </button>
          </div>

          {userHistoryPrompts.length === 0 ? (
            <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-500 text-center">
              No queries asked yet. Select a quick prompt above or type below.
            </div>
          ) : (
            <div className="space-y-2">
              {messages.map((m) => (
                <div
                  key={m.id}
                  onClick={() => setShowHistoryDrawer(false)}
                  className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-cobalt-400 cursor-pointer text-xs space-y-1 transition-colors"
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className={m.sender === 'user' ? 'text-cobalt-600 font-bold' : 'text-emerald-700 font-bold'}>
                      {m.sender === 'user' ? 'YOU' : m.payload ? `${m.payload.assetId} • SLM` : 'SLM ASSISTANT'}
                    </span>
                    <span className="text-slate-400">{m.timestamp}</span>
                  </div>
                  <div className="text-navy-900 line-clamp-2">
                    {m.text || m.payload?.recommendedAction}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div
          ref={scrollRef}
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-3 bg-slate-50/40 text-xs"
        >
          {messages.map((msg) =>
            msg.sender === 'user' ? (
              <div key={msg.id} className="flex flex-col items-end gap-0.5">
                <div className="max-w-[86%] px-3 py-2 rounded-2xl rounded-tr-xs bg-cobalt-600 text-white text-xs leading-relaxed shadow-xs">
                  {msg.text}
                </div>
                <span className="text-[9px] font-mono text-slate-400 pr-1">{msg.timestamp}</span>
              </div>
            ) : msg.payload ? (
              <div key={msg.id} className="flex flex-col items-start gap-0.5">
                <div className="max-w-[95%] bg-white border border-slate-200 rounded-2xl rounded-tl-xs p-3 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
                    <span className="font-mono text-[10px] font-bold text-cobalt-600">
                      {msg.payload.assetId} • {msg.payload.module}
                    </span>
                    <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-cobalt-50 text-cobalt-700 shrink-0">
                      {msg.payload.confidence.split(' - ')[0].trim()}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {msg.payload.sensorReadings.slice(0, 2).map((sr) => (
                      <div key={sr} className="font-mono text-[10px] text-cobalt-700 break-words">
                        • {sr}
                      </div>
                    ))}
                    {msg.payload.evidence.map((ev) => (
                      <div key={ev} className="text-[11px] text-slate-600 leading-snug">
                        {ev}
                      </div>
                    ))}
                  </div>

                  <div className="p-2 rounded-lg bg-cobalt-50/70 border border-cobalt-100 space-y-1">
                    <div className="font-mono text-[9px] font-bold text-cobalt-700 uppercase">
                      Recommended Action
                    </div>
                    <p className="text-[11px] text-navy-900 font-medium leading-snug">
                      {msg.payload.recommendedAction}
                    </p>
                  </div>

                  {msg.payload.citations.length > 0 && (
                    <details className="text-[10px] text-slate-600">
                      <summary className="cursor-pointer font-mono font-bold text-slate-500 hover:text-cobalt-600 flex items-center gap-1">
                        <FileText className="w-3 h-3 inline" /> {msg.payload.citations.length} RAG Citations ({userRole})
                      </summary>
                      <div className="mt-1.5 space-y-1.5">
                        {msg.payload.citations.map((c) => (
                          <div key={c.docId} className="p-2 rounded bg-slate-50 border border-slate-200">
                            <div className="font-mono font-bold text-cobalt-600">
                              {c.docId} ({c.revision})
                            </div>
                            <div className="font-semibold text-navy-900">{c.title}</div>
                            <p className="text-slate-600 mt-0.5">{c.excerpt}</p>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}

                  <div className="pt-1 flex flex-col gap-1 border-t border-slate-100 text-[10px]">
                    <div className="flex items-center gap-1 font-mono text-amber-800">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>Human approval mandatory before CMMS/PLC action</span>
                    </div>
                    <div className="flex items-center gap-1 font-mono text-emerald-700">
                      <ShieldCheck className="w-3 h-3 shrink-0" />
                      <span>SIS interlocks independent of SLM</span>
                    </div>
                    {!stagedIds[msg.id] ? (
                      <button
                        onClick={() => {
                          onCreateWorkOrder(msg.payload!.assetId, msg.payload!.recommendedAction);
                          setStagedIds((prev) => ({ ...prev, [msg.id]: true }));
                        }}
                        className="mt-1 px-2.5 py-1.5 rounded-lg bg-cobalt-600 hover:bg-cobalt-700 text-white font-mono text-[10px] font-bold text-center transition-colors"
                      >
                        Queue CMMS Work Order →
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-700 font-mono text-[10px] font-bold pt-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Staged in Maintenance Queue
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[9px] font-mono text-slate-400 pl-1">{msg.timestamp}</span>
              </div>
            ) : (
              <div key={msg.id} className="flex flex-col items-start gap-0.5">
                <div className="max-w-[86%] px-3 py-2 rounded-2xl rounded-tl-xs bg-white border border-slate-200 text-navy-900 text-xs leading-relaxed shadow-2xs">
                  {msg.text}
                </div>
                <span className="text-[9px] font-mono text-slate-400 pl-1">{msg.timestamp}</span>
              </div>
            )
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="px-3 py-2 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] font-mono text-[11px] text-[#0D47A1]">
                Querying local RAG &amp; Twin telemetry...
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chat Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          executeQuery(query);
        }}
        className="p-2.5 bg-[#FAFAF8] border-t border-[#DEDED8] flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask about TK-101, C-204, PMS, SOPs..."
          className="flex-grow px-3 py-2 rounded-[2px] bg-white border border-[#DEDED8] text-xs text-[#141517] placeholder-[#7B7F86] focus:outline-none focus:border-[#0D47A1]"
        />
        <button
          type="submit"
          disabled={loading}
          className="p-2 rounded-[2px] bg-[#0D47A1] hover:bg-[#093680] text-white disabled:opacity-50"
          aria-label="Send Message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>,
    document.body
  );
}
