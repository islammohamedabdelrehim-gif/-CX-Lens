/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Settings,
  SquarePen,
  Presentation,
  ArrowUp,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  ProductScope,
  EngineMode,
  PRODUCT_SCOPES,
  SMART_PROMPT_CHIPS,
  VISUAL_ANSWERS,
  BOARDROOM_BRIEFS,
  resolveQueryToVisualCard,
} from './data/cxTelemetry';
import { AiLensOrb } from './components/AiLensOrb';
import { EngineSettingsPopover } from './components/EngineSettingsPopover';
import {
  ChatMessageBlock,
  ChatTurnMessage,
} from './components/ChatMessageBlock';
import {
  PdfExportModal,
  PdfPreviewPayload,
} from './components/PdfExportModal';

export default function App() {
  // Compact product scope selector
  const [selectedScope, setSelectedScope] =
    useState<ProductScope>('All Consumer');

  // Conversation thread — starts EMPTY on load (Clean, Calm Empty Landing State)
  const [messages, setMessages] = useState<ChatTurnMessage[]>([]);
  const [inputValue, setInputValue] = useState<string>('');

  // Engine settings popover state
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [engineMode, setEngineMode] = useState<EngineMode>('offline');
  const [copyContextForCopilot, setCopyContextForCopilot] =
    useState<boolean>(false);

  // Executive Brief Print-to-PDF preview modal
  const [pdfPayload, setPdfPayload] = useState<PdfPreviewPayload | null>(null);

  // Sleek feedback toast (Inspect Journey ↗, Excel export, Copilot bridge)
  const [toast, setToast] = useState<{
    title: string;
    subtitle: string;
  } | null>(null);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isLanding = messages.length === 0;

  const showToast = (title: string, subtitle: string) => {
    setToast({ title, subtitle });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const scrollToBottom = () => {
    setTimeout(() => {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 60);
  };

  // Send a user message (typed or starter/follow-up pill)
  const handleSendPrompt = (
    promptText: string,
    explicitChipId?: string,
    scopeHint?: ProductScope
  ) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    const effectiveScope = scopeHint || selectedScope;
    if (scopeHint) {
      setSelectedScope(scopeHint);
    }

    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatTurnMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      text: trimmed,
      createdAt: now,
    };

    const resolvedCard = explicitChipId
      ? {
          ...VISUAL_ANSWERS[explicitChipId],
          id: `${explicitChipId}-${Date.now()}`,
        }
      : resolveQueryToVisualCard(trimmed, effectiveScope);

    const assistantMsg: ChatTurnMessage = {
      id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'assistant',
      visualCard: resolvedCard,
      initialSimulatorPercent: resolvedCard.simulatorConfig?.defaultPercent,
      createdAt: now,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInputValue('');
    scrollToBottom();

    if (copyContextForCopilot || engineMode === 'm365_copilot') {
      const payload = `[CX Lens Copilot Bridge] ${resolvedCard.queryTitle}: ${resolvedCard.bottomLine}`;
      navigator.clipboard?.writeText(payload).catch(() => {});
      showToast(
        'M365 Copilot Context Copied',
        `Telemetry context for "${resolvedCard.productScope}" is ready in clipboard.`
      );
    }
  };

  // Trigger 1-Click Boardroom Brief directly as a sleek AI turn in the conversation
  const handleTriggerBoardroomBrief = () => {
    const brief = BOARDROOM_BRIEFS[selectedScope];
    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatTurnMessage = {
      id: `user-brief-${Date.now()}`,
      role: 'user',
      text: `Generate Boardroom Brief for ${selectedScope}`,
      createdAt: now,
    };

    const aiMsg: ChatTurnMessage = {
      id: `ai-brief-${Date.now()}`,
      role: 'assistant',
      boardroomBrief: brief,
      createdAt: now,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    scrollToBottom();
  };

  // Reset to clean empty landing state ("New Chat")
  const handleNewChat = () => {
    setMessages([]);
    setInputValue('');
    setSettingsOpen(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendPrompt(inputValue);
  };

  const engineStatusText =
    engineMode === 'offline'
      ? 'Offline AI Engine'
      : engineMode === 'm365_copilot'
      ? 'M365 Copilot Bridge'
      : 'Copilot Studio Hook';

  return (
    <div className="min-h-screen obsidian-grid-bg text-slate-100 flex flex-col relative overflow-x-hidden">
      {/* Subtle Restrained Crimson Ambient Glow */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed top-1/4 left-1/2 -translate-x-1/2 w-[680px] h-[340px] rounded-full opacity-[0.12] blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(230,0,0,0.85) 0%, rgba(230,0,0,0.12) 60%, transparent 100%)',
        }}
      />

      {/* Ultra-Minimal Top Bar */}
      <header className="no-print sticky top-0 z-40 bg-[#0A0B0D]/85 backdrop-blur-md border-b border-[#23252E]/80">
        <div className="max-w-[1440px] mx-auto px-5 h-14 flex items-center justify-between gap-4">
          {/* Left: CX Lens Icon + Title + Subtle Emerald "Offline AI Engine" Dot */}
          <div className="flex items-center gap-2.5 shrink-0">
            <AiLensOrb size="header" />
            <span className="text-sm font-semibold tracking-tight text-white whitespace-nowrap">
              CX Lens
            </span>
            <span className="hidden sm:inline text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-400 whitespace-nowrap">
              <span
                className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"
                aria-hidden="true"
              />
              <span>{engineStatusText}</span>
            </span>
          </div>

          {/* Right: Compact Product Scope Selector, Boardroom Brief, Settings, New Chat */}
          <div className="flex items-center gap-2 relative">
            {/* Compact Product Scope Selector */}
            <div
              role="group"
              aria-label="Product Scope Selector"
              className="hidden lg:flex items-center bg-[#131418] border border-[#23252E] rounded-lg p-0.5 gap-0.5"
            >
              {PRODUCT_SCOPES.map((scope) => {
                const active = selectedScope === scope;
                return (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => setSelectedScope(scope)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#23252E] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {scope}
                  </button>
                );
              })}
            </div>

            {/* Compact Select Dropdown on smaller screens */}
            <select
              aria-label="Product Scope"
              value={selectedScope}
              onChange={(e) => setSelectedScope(e.target.value as ProductScope)}
              className="lg:hidden bg-[#131418] border border-[#23252E] text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#E60000]"
            >
              {PRODUCT_SCOPES.map((scope) => (
                <option key={scope} value={scope}>
                  {scope}
                </option>
              ))}
            </select>

            {/* Boardroom Brief Button */}
            <button
              type="button"
              onClick={handleTriggerBoardroomBrief}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#131418] text-slate-200 border border-[#E60000]/60 hover:bg-[#E60000]/15 hover:border-[#E60000] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Presentation className="w-3.5 h-3.5 text-[#E60000]" />
              <span>Boardroom Brief</span>
            </button>

            {/* ⚙ Settings Button & Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSettingsOpen((prev) => !prev)}
                aria-expanded={settingsOpen}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  settingsOpen
                    ? 'bg-[#181A21] text-white border-slate-600'
                    : 'bg-[#131418] text-slate-400 border-[#23252E] hover:text-white hover:border-slate-700'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Settings</span>
              </button>

              <EngineSettingsPopover
                isOpen={settingsOpen}
                onClose={() => setSettingsOpen(false)}
                engineMode={engineMode}
                onSelectEngineMode={setEngineMode}
                copyContextForCopilot={copyContextForCopilot}
                onToggleCopyContext={setCopyContextForCopilot}
                activeScope={selectedScope}
              />
            </div>

            {/* New Chat Button */}
            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#131418] text-slate-300 border border-[#23252E] hover:text-white hover:border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <SquarePen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Chat</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage: Calm Centered Empty Welcome OR Active AI Conversation Thread */}
      <main className="no-print flex-1 flex flex-col relative z-10">
        <AnimatePresence mode="wait">
          {isLanding ? (
            /* 1. CLEAN, CALM EMPTY LANDING STATE (ZERO CARDS BELOW) */
            <motion.section
              key="empty-landing"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              aria-label="CX Lens AI Welcome Stage"
              className="flex-1 flex flex-col items-center justify-center px-6 pb-16 pt-8"
            >
              <div className="w-full max-w-[700px] flex flex-col items-center text-center">
                {/* Vodafone AI Emblem with Crimson-and-Silver Orbital Ring */}
                <div className="mb-6">
                  <AiLensOrb size="hero" />
                </div>

                {/* Crisp Headline Directly Above Input Box */}
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
                  What would you like to uncover?
                </h1>

                {/* Centered Generous Rounded Dark-Glass AI Chat Input Box */}
                <form
                  onSubmit={handleFormSubmit}
                  className="w-full mt-7 bg-[#131418]/95 border border-[#23252E] focus-within:border-[#E60000]/80 rounded-2xl p-2 shadow-[0_16px_48px_rgba(0,0,0,0.55)] transition-colors duration-200"
                >
                  <div className="flex items-center gap-3 pl-4 pr-1.5 py-1.5">
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Message CX Lens in English or Arabic..."
                      aria-label="Message CX Lens in English or Arabic"
                      className="w-full bg-transparent text-[15px] text-white placeholder:text-slate-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Send message"
                      disabled={!inputValue.trim()}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                        inputValue.trim()
                          ? 'bg-[#E60000] text-white hover:bg-[#cc0000] shadow-[0_0_16px_rgba(230,0,0,0.45)]'
                          : 'bg-[#E60000]/85 text-white hover:bg-[#E60000]'
                      }`}
                    >
                      <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </form>

                {/* ONLY 4 Compact, Clean Starter Prompt Pills Directly Beneath */}
                <div
                  role="group"
                  aria-label="Starter Prompts"
                  className="mt-5 flex flex-wrap items-center justify-center gap-2"
                >
                  {SMART_PROMPT_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() =>
                        handleSendPrompt(chip.label, chip.id, chip.scopeHint)
                      }
                      className="px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#131418]/70 hover:bg-[#1A1C23] border border-[#23252E]/70 hover:border-[#E60000]/45 rounded-full transition-all duration-150 cursor-pointer whitespace-nowrap"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.section>
          ) : (
            /* 2. TRUE INTERACTIVE AI CHAT THREAD + STICKY BOTTOM CHAT BAR */
            <motion.section
              key="active-chat-thread"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              aria-label="CX Lens Conversation Thread"
              className="flex-1 flex flex-col"
            >
              {/* Centered Conversation Column */}
              <div className="flex-1 w-full max-w-[840px] mx-auto px-5 pt-8 pb-36 space-y-8">
                {messages.map((msg) => (
                  <ChatMessageBlock
                    key={msg.id}
                    message={msg}
                    onFollowUpClick={(prompt) => handleSendPrompt(prompt)}
                    onInspectJourney={(journeyTarget) =>
                      showToast(
                        'Navigating to Tab 1 · Multichannel Journey Sankey',
                        `Filtering Sankey flow nodes for: ${journeyTarget}`
                      )
                    }
                    onOpenPdfPreview={(payload) => setPdfPayload(payload)}
                    onExcelExported={(fileHint) =>
                      showToast(
                        'Excel Dashboard Exported',
                        `Downloaded ${fileHint}`
                      )
                    }
                    onStreamUpdate={scrollToBottom}
                  />
                ))}
                <div ref={threadEndRef} />
              </div>

              {/* Smoothly Anchored Sticky Bottom Chat Bar */}
              <div className="fixed bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#0A0B0D] via-[#0A0B0D]/95 to-transparent pt-6 pb-5 px-5">
                <div className="max-w-[840px] mx-auto">
                  <form
                    onSubmit={handleFormSubmit}
                    className="bg-[#131418]/95 backdrop-blur-md border border-[#23252E] focus-within:border-[#E60000]/80 rounded-2xl p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.75)] transition-colors"
                  >
                    <div className="flex items-center gap-3 pl-4 pr-1.5 py-1">
                      <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={`Ask a follow-up in English or Arabic (${selectedScope})...`}
                        aria-label="Follow-up message to CX Lens"
                        className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Send follow-up"
                        className="w-8 h-8 rounded-xl bg-[#E60000] text-white hover:bg-[#cc0000] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </form>
                  <div className="mt-2 text-center text-[11px] text-slate-500">
                    Vodafone Egypt · CX & Strategic Programs · Scope: {selectedScope}
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Print-Ready Executive Brief PDF Preview Modal */}
      <PdfExportModal
        payload={pdfPayload}
        onClose={() => setPdfPayload(null)}
      />

      {/* Sleek Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-24 right-6 z-50 max-w-md bg-[#131418] border border-[#E60000]/80 rounded-xl p-3.5 shadow-2xl flex items-start gap-3"
        >
          <CheckCircle2 className="w-4 h-4 text-[#E60000] shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <div className="font-semibold text-white">{toast.title}</div>
            <div className="text-slate-300 font-mono-tabular leading-relaxed">
              {toast.subtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
