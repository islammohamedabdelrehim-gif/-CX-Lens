import React, { useState } from 'react';
import { Cpu, Check, Copy, X, ShieldCheck, ExternalLink, Radio } from 'lucide-react';
import { EngineMode, ProductScope, BOARDROOM_BRIEFS } from '../data/cxTelemetry';

interface EngineSettingsPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  engineMode: EngineMode;
  onSelectEngineMode: (mode: EngineMode) => void;
  copyContextForCopilot: boolean;
  onToggleCopyContext: (enabled: boolean) => void;
  activeScope: ProductScope;
}

export const EngineSettingsPopover: React.FC<EngineSettingsPopoverProps> = ({
  isOpen,
  onClose,
  engineMode,
  onSelectEngineMode,
  copyContextForCopilot,
  onToggleCopyContext,
  activeScope,
}) => {
  const [copiedContext, setCopiedContext] = useState(false);

  if (!isOpen) return null;

  const handleCopyCopilotPrompt = async () => {
    const brief = BOARDROOM_BRIEFS[activeScope];
    const payload = [
      `[Vodafone Egypt CX Lens · M365 Copilot Context Payload]`,
      `Scope: ${activeScope} (${brief.periodLabel})`,
      `FCR: ${brief.overallFcr} vs ${brief.fcrTarget} MIS Target | tNPS: ${brief.overallTnps} | Repetition: ${brief.repetitionRate}`,
      `Primary Leakage: ${brief.biggestLeakageDriver.channelPair} (${brief.biggestLeakageDriver.leakageRate}, ${brief.biggestLeakageDriver.monthlyVolume})`,
      `Arabic VoC Sample: ${brief.biggestLeakageDriver.arabicSnippet}`,
      `Instruction for M365 Copilot: Draft a 3-slide executive ExCo update summarizing these CX telemetry findings and action owners.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = payload;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedContext(true);
    setTimeout(() => setCopiedContext(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-label="CX Lens Analytical Engine Settings"
      className="absolute right-0 top-12 w-96 bg-[#131418] border border-[#23252E] rounded-xl shadow-2xl p-4 z-50 space-y-4"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[#23252E]">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#E60000]" />
          <h3 className="text-xs font-semibold text-white">
            Analytical Engine Routing & M365 Bridge
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-md transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2.5">
        {/* Option 1: Built-in Offline Engine (Active — Default) */}
        <button
          type="button"
          onClick={() => onSelectEngineMode('offline')}
          className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
            engineMode === 'offline'
              ? 'bg-[#0A0B0D] border-[#E60000] text-white'
              : 'bg-[#0A0B0D]/60 border-[#23252E] text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white">
              Built-in Offline Engine (Active — Default)
            </span>
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            Zero-latency deterministic MIS telemetry synthesis & causal attribution running locally in browser memory.
          </p>
        </button>

        {/* Option 2: M365 Copilot Bridge (Edge Sidebar) */}
        <div
          className={`p-3 rounded-lg border transition-colors ${
            engineMode === 'm365_copilot'
              ? 'bg-[#0A0B0D] border-[#E60000] text-white'
              : 'bg-[#0A0B0D]/60 border-[#23252E] text-slate-300'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectEngineMode('m365_copilot')}
            className="w-full text-left cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                M365 Copilot Bridge (Edge Sidebar)
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Structures active Vodafone Egypt telemetry into clipboard context ready for Microsoft 365 Copilot Sidebar.
            </p>
          </button>

          {/* Toggle: Copy Context for Copilot */}
          <div className="mt-3 pt-2.5 border-t border-[#23252E] flex items-center justify-between gap-2">
            <label
              htmlFor="copilot-context-toggle"
              className="text-[11px] text-slate-300 font-medium cursor-pointer"
            >
              Copy Context for Copilot on Query
            </label>
            <button
              id="copilot-context-toggle"
              type="button"
              role="switch"
              aria-checked={copyContextForCopilot}
              onClick={() => onToggleCopyContext(!copyContextForCopilot)}
              className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                copyContextForCopilot ? 'bg-[#E60000]' : 'bg-[#23252E]'
              }`}
            >
              <span
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  copyContextForCopilot ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyCopilotPrompt}
            className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-medium rounded-md bg-[#131418] border border-[#23252E] hover:border-slate-600 text-slate-200 transition-colors cursor-pointer"
          >
            {copiedContext ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copilot Context Copied ✓</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy {activeScope} Context for Copilot Now</span>
              </>
            )}
          </button>
        </div>

        {/* Option 3: Enterprise / Copilot Studio Endpoint (Future IT Hook) */}
        <button
          type="button"
          onClick={() => onSelectEngineMode('copilot_studio')}
          className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
            engineMode === 'copilot_studio'
              ? 'bg-[#0A0B0D] border-[#E60000] text-white'
              : 'bg-[#0A0B0D]/60 border-[#23252E] text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white">
              Enterprise / Copilot Studio Endpoint (Future IT Hook)
            </span>
            <Radio className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            Direct webhook connector for Vodafone Egypt Azure Tenant / Copilot Studio DirectLine API (falls back to Offline Engine in sandbox).
          </p>
        </button>
      </div>
    </div>
  );
};
