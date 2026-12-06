import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  FileText,
  FileSpreadsheet,
  Copy,
  Check,
  ArrowUpRight,
  Sliders,
  RotateCcw,
  TrendingUp,
  AlertOctagon,
  GitBranch,
  Zap,
  MessageSquareQuote,
  CornerDownRight,
} from 'lucide-react';
import {
  VisualAnswerCardData,
  BoardroomBriefData,
  DEFAULT_RED_BILLING_SIMULATOR,
} from '../data/cxTelemetry';
import { AiLensOrb } from './AiLensOrb';
import {
  exportVisualCardToExcel,
  exportBoardroomBriefToExcel,
} from '../utils/exportExcel';
import { PdfPreviewPayload } from './PdfExportModal';

export interface ChatTurnMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  visualCard?: VisualAnswerCardData;
  boardroomBrief?: BoardroomBriefData;
  initialSimulatorPercent?: number;
  createdAt: string;
}

interface ChatMessageBlockProps {
  message: ChatTurnMessage;
  onFollowUpClick: (prompt: string) => void;
  onInspectJourney: (journeyTarget: string) => void;
  onOpenPdfPreview: (payload: PdfPreviewPayload) => void;
  onExcelExported: (filenameHint: string) => void;
  onStreamUpdate?: () => void;
}

export const ChatMessageBlock: React.FC<ChatMessageBlockProps> = ({
  message,
  onFollowUpClick,
  onInspectJourney,
  onOpenPdfPreview,
  onExcelExported,
  onStreamUpdate,
}) => {
  const fullNarrative =
    message.visualCard?.aiNarrative ||
    message.boardroomBrief?.aiNarrative ||
    message.text ||
    '';

  const thinkingLabel =
    message.visualCard?.thinkingStatus ||
    message.boardroomBrief?.thinkingStatus ||
    'Analyzing MIS targets & journey traces...';

  // Phase 1: Thinking shimmer (~900ms), Phase 2: Stream narrative, Phase 3: Show rich visual + toolbar
  const [phase, setPhase] = useState<'thinking' | 'streaming' | 'complete'>(
    'thinking'
  );
  const [streamedText, setStreamedText] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [excelDone, setExcelDone] = useState<boolean>(false);

  // Independent What-If Simulator slider state per AI message
  const simConfig =
    message.visualCard?.simulatorConfig || DEFAULT_RED_BILLING_SIMULATOR;
  const [sliderPercent, setSliderPercent] = useState<number>(
    message.initialSimulatorPercent ?? simConfig.defaultPercent
  );

  // Manage realistic thinking delay (~900ms) -> smooth chunked streaming
  useEffect(() => {
    let cancelled = false;
    const thinkingTimer = setTimeout(() => {
      if (cancelled) return;
      setPhase('streaming');

      const words = fullNarrative.split(' ');
      let currentIdx = 0;

      const interval = setInterval(() => {
        if (cancelled) {
          clearInterval(interval);
          return;
        }
        currentIdx += 3;
        if (currentIdx >= words.length) {
          setStreamedText(fullNarrative);
          setPhase('complete');
          onStreamUpdate?.();
          clearInterval(interval);
        } else {
          setStreamedText(words.slice(0, currentIdx).join(' '));
        }
      }, 28);
    }, 880);

    return () => {
      cancelled = true;
      clearTimeout(thinkingTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message.id]);

  // Action Handlers
  const handleCopyBrief = async () => {
    let formatted = '';
    if (message.visualCard) {
      formatted = [
        `CX Lens Executive Brief — ${message.visualCard.queryTitle} (${message.visualCard.productScope})`,
        `Synthesis: ${message.visualCard.aiNarrative}`,
        ...message.visualCard.briefBullets.map((b) => `• ${b}`),
        `VoC Evidence (AR-EG): ${message.visualCard.vocProof.arabicQuote}`,
      ].join('\n');
    } else if (message.boardroomBrief) {
      const b = message.boardroomBrief;
      formatted = [
        `Vodafone Egypt · 1-Click Boardroom Brief (${b.productScope})`,
        `KPIs: FCR ${b.overallFcr} (Target ${b.fcrTarget}) | tNPS ${b.overallTnps} | Repeat ${b.repetitionRate}`,
        ...b.briefBullets.map((item) => `• ${item}`),
      ].join('\n');
    }

    try {
      await navigator.clipboard.writeText(formatted);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleExportExcel = () => {
    if (message.visualCard) {
      exportVisualCardToExcel(message.visualCard, sliderPercent);
      onExcelExported(
        `Vodafone_CX_Lens_${message.visualCard.productScope}.xls (with live Excel formulas)`
      );
    } else if (message.boardroomBrief) {
      exportBoardroomBriefToExcel(message.boardroomBrief);
      onExcelExported(
        `Vodafone_Boardroom_Brief_${message.boardroomBrief.productScope}.xls (with live Excel formulas)`
      );
    }
    setExcelDone(true);
    setTimeout(() => setExcelDone(false), 2400);
  };

  const handleExportPdf = () => {
    if (message.visualCard) {
      onOpenPdfPreview({
        kind: 'visual',
        card: message.visualCard,
        simulatorPercent: sliderPercent,
      });
    } else if (message.boardroomBrief) {
      onOpenPdfPreview({
        kind: 'brief',
        brief: message.boardroomBrief,
      });
    }
  };

  const journeyTarget = message.visualCard
    ? message.visualCard.sankeyTargetJourney
    : message.boardroomBrief
    ? `Tab 1 Sankey · ${message.boardroomBrief.productScope} → ${message.boardroomBrief.biggestLeakageDriver.channelPair}`
    : 'Tab 1 Sankey · Multichannel Consumer Flow';

  const followUps =
    message.visualCard?.followUps || message.boardroomBrief?.followUps || [];

  // Render User Bubble (right-aligned sleek dark-glass)
  if (message.role === 'user') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="flex justify-end"
      >
        <div className="max-w-[78%] sm:max-w-[70%] bg-[#181A21] border border-[#282B36] rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm text-slate-100 leading-relaxed shadow-sm">
          {message.text}
        </div>
      </motion.div>
    );
  }

  // Render AI Assistant Message (left-aligned with CX Lens AI avatar)
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-start gap-3.5"
    >
      <div className="pt-0.5">
        <AiLensOrb size="avatar" pulsing={phase === 'thinking'} />
      </div>

      <div className="flex-1 min-w-0 space-y-4">
        {/* Top subtle author line */}
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-white">CX Lens</span>
          {message.visualCard && (
            <>
              <span aria-hidden="true">·</span>
              <span>{message.visualCard.productScope}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-slate-500">
                {message.visualCard.confidenceTag}
              </span>
            </>
          )}
          {message.boardroomBrief && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#E60000] font-medium">Boardroom Brief</span>
              <span aria-hidden="true">·</span>
              <span>{message.boardroomBrief.productScope}</span>
            </>
          )}
        </div>

        {/* Phase 1: Thinking Shimmer State (~0.9s) */}
        {phase === 'thinking' ? (
          <div className="py-1 flex items-center gap-2">
            <span className="text-sm font-medium thinking-shimmer">
              {thinkingLabel}
            </span>
          </div>
        ) : (
          <>
            {/* Concise 2-Sentence Conversational AI Synthesis (Streamed) */}
            <p className="text-[15px] text-slate-200 leading-relaxed">
              {streamedText}
              {phase === 'streaming' && (
                <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-[#E60000] animate-pulse rounded-xs" />
              )}
            </p>

            {/* Rich Embedded Visual Component (Revealed cleanly after synthesis streams) */}
            {phase === 'complete' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                {/* CASE A: Embedded Visual Answer Card (Bars / Comparison / Simulator) */}
                {message.visualCard && (
                  <div className="bg-[#131418] border border-[#23252E] rounded-xl overflow-hidden">
                    {/* Compact Card Header */}
                    <div className="px-4 py-3 bg-[#0E0F13] border-b border-[#23252E] flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-semibold text-white">
                          {message.visualCard.visualHeader}
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          {message.visualCard.visualSubheader}
                        </p>
                      </div>
                      <span className="text-xs font-mono-tabular font-semibold text-[#E60000]">
                        {message.visualCard.bottomLineHighlight}
                      </span>
                    </div>

                    <div className="p-4 space-y-4">
                      {/* Visual Sub-Type 1: Compact Horizontal Mini-Bars */}
                      {message.visualCard.visualType === 'bars' &&
                        message.visualCard.bars && (
                          <div className="space-y-2.5">
                            {message.visualCard.bars.map((bar, idx) => {
                              const maxScale = bar.value > 50 ? 100 : 50;
                              const widthPct = Math.min(
                                100,
                                Math.max(6, (bar.value / maxScale) * 100)
                              );
                              const targetPct = bar.target
                                ? Math.min(100, (bar.target / maxScale) * 100)
                                : null;

                              const barColor =
                                bar.severity === 'critical'
                                  ? 'bg-[#E60000]'
                                  : bar.severity === 'warning'
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500';

                              const deltaColor =
                                bar.severity === 'critical'
                                  ? 'text-[#E60000]'
                                  : bar.severity === 'warning'
                                  ? 'text-amber-400'
                                  : 'text-emerald-400';

                              return (
                                <div
                                  key={idx}
                                  className="bg-[#0A0B0D] border border-[#23252E] rounded-lg px-3.5 py-2.5"
                                >
                                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                                    <div className="text-xs">
                                      <span className="font-medium text-slate-100">
                                        {bar.label}
                                      </span>
                                      {bar.sublabel && (
                                        <span className="text-slate-400 ml-1.5">
                                          · {bar.sublabel}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2.5 font-mono-tabular text-xs">
                                      <span className={deltaColor}>
                                        {bar.deltaText}
                                      </span>
                                      <span className="font-bold text-white">
                                        {bar.value.toFixed(1)}
                                        {bar.unit}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="relative h-2 w-full bg-[#191B22] rounded-sm overflow-hidden">
                                    <div
                                      className={`h-full ${barColor} rounded-sm`}
                                      style={{ width: `${widthPct}%` }}
                                    />
                                    {targetPct !== null && (
                                      <div
                                        title={`MIS Target: ${bar.target}${bar.unit}`}
                                        className="absolute top-0 bottom-0 w-0.5 bg-white/90"
                                        style={{ left: `${targetPct}%` }}
                                      />
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                      {/* Visual Sub-Type 2: Comparison Table */}
                      {message.visualCard.visualType === 'comparison' &&
                        message.visualCard.comparisonRows && (
                          <div className="overflow-x-auto border border-[#23252E] rounded-lg bg-[#0A0B0D]">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="border-b border-[#23252E] text-slate-400 bg-[#0E0F13]">
                                  <th className="py-2 px-3.5 font-medium">Metric</th>
                                  <th className="py-2 px-3.5 font-medium text-right font-mono-tabular">
                                    RED Postpaid
                                  </th>
                                  <th className="py-2 px-3.5 font-medium text-right font-mono-tabular">
                                    Flex Hybrid
                                  </th>
                                  <th className="py-2 px-3.5 font-medium text-right">
                                    Delta
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#23252E]">
                                {message.visualCard.comparisonRows.map((row, idx) => (
                                  <tr
                                    key={idx}
                                    className="hover:bg-[#131418]/70 transition-colors"
                                  >
                                    <td className="py-2.5 px-3.5 font-medium text-slate-200">
                                      {row.metric}
                                    </td>
                                    <td className="py-2.5 px-3.5 text-right font-mono-tabular font-semibold text-white">
                                      {row.primaryValue}
                                    </td>
                                    <td className="py-2.5 px-3.5 text-right font-mono-tabular font-semibold text-emerald-400">
                                      {row.secondaryValue}
                                    </td>
                                    <td className="py-2.5 px-3.5 text-right font-mono-tabular">
                                      <span
                                        className={
                                          row.status === 'critical'
                                            ? 'text-[#E60000] font-semibold'
                                            : row.status === 'warning'
                                            ? 'text-amber-400'
                                            : 'text-emerald-400'
                                        }
                                      >
                                        {row.variance}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                      {/* Visual Sub-Type 3: Interactive What-If Simulator Embedded in Chat */}
                      {message.visualCard.visualType === 'simulator' &&
                        (() => {
                          const ratio = sliderPercent / 10;
                          const callsSaved = Math.round(
                            (simConfig.baseMonthlyLeakageCalls * sliderPercent) / 100
                          );
                          const fcrLift = (
                            ratio * simConfig.fcrLiftFactorPer10Pct
                          ).toFixed(1);
                          const tnpsLift = (
                            ratio * simConfig.tnpsLiftFactorPer10Pct
                          ).toFixed(1);
                          const projectedFcr = (
                            simConfig.currentFcr + parseFloat(fcrLift)
                          ).toFixed(1);
                          const projectedTnps = Math.round(
                            simConfig.currentTnps + parseFloat(tnpsLift)
                          );
                          const fillPct =
                            ((sliderPercent - simConfig.minPercent) /
                              (simConfig.maxPercent - simConfig.minPercent)) *
                            100;

                          return (
                            <div className="space-y-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-xs text-slate-300">
                                  <Sliders className="w-3.5 h-3.5 text-[#E60000]" />
                                  <span className="font-medium">
                                    {simConfig.label}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {[10, 20, 30, 40].map((preset) => (
                                    <button
                                      key={preset}
                                      type="button"
                                      onClick={() => setSliderPercent(preset)}
                                      className={`px-2 py-0.5 text-[11px] font-mono-tabular rounded border transition-colors cursor-pointer ${
                                        sliderPercent === preset
                                          ? 'bg-[#E60000] text-white border-[#E60000]'
                                          : 'bg-[#0A0B0D] text-slate-400 border-[#23252E] hover:text-white'
                                      }`}
                                    >
                                      {preset}%
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSliderPercent(simConfig.defaultPercent)
                                    }
                                    title="Reset slider"
                                    className="p-1 text-slate-400 hover:text-white bg-[#0A0B0D] border border-[#23252E] rounded cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs font-mono-tabular">
                                  <span className="text-slate-400">
                                    Modeled Impact Simulation
                                  </span>
                                  <span className="text-sm font-bold text-[#E60000]">
                                    −{sliderPercent}% Leakage Reduction
                                  </span>
                                </div>
                                <input
                                  type="range"
                                  aria-label={simConfig.label}
                                  min={simConfig.minPercent}
                                  max={simConfig.maxPercent}
                                  step={1}
                                  value={sliderPercent}
                                  onChange={(e) =>
                                    setSliderPercent(Number(e.target.value))
                                  }
                                  className="w-full crimson-slider"
                                  style={{
                                    background: `linear-gradient(to right, #E60000 0%, #E60000 ${fillPct}%, #23252E ${fillPct}%, #23252E 100%)`,
                                    height: '6px',
                                    borderRadius: '9999px',
                                  }}
                                />
                              </div>

                              {/* 3 Live Tabular-Nums KPI Boxes */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="bg-[#0A0B0D] border border-[#23252E] rounded-lg p-3">
                                  <div className="text-[11px] text-slate-400">
                                    Monthly Calls Saved
                                  </div>
                                  <div className="text-xl font-bold font-mono-tabular text-white mt-1">
                                    −{callsSaved.toLocaleString()}
                                  </div>
                                  <div className="text-[11px] font-mono-tabular text-slate-500 mt-0.5">
                                    calls/mo deflected
                                  </div>
                                </div>

                                <div className="bg-[#0A0B0D] border border-[#23252E] rounded-lg p-3">
                                  <div className="text-[11px] text-slate-400">
                                    Projected FCR Lift
                                  </div>
                                  <div className="text-xl font-bold font-mono-tabular text-emerald-400 mt-1">
                                    +{fcrLift}%
                                  </div>
                                  <div className="text-[11px] font-mono-tabular text-slate-400 mt-0.5">
                                    {simConfig.currentFcr.toFixed(1)}% → {projectedFcr}%
                                  </div>
                                </div>

                                <div className="bg-[#0A0B0D] border border-[#23252E] rounded-lg p-3">
                                  <div className="text-[11px] text-slate-400">
                                    Projected tNPS Lift
                                  </div>
                                  <div className="text-xl font-bold font-mono-tabular text-[#E60000] mt-1">
                                    +{tnpsLift} pts
                                  </div>
                                  <div className="text-[11px] font-mono-tabular text-slate-400 mt-0.5">
                                    +{simConfig.currentTnps} → +{projectedTnps} pts
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                      {/* Compact RTL Egyptian Arabic VoC Proof Block */}
                      <div className="bg-[#0A0B0D] border border-[#23252E] rounded-lg p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                            <MessageSquareQuote className="w-3.5 h-3.5 text-[#E60000]" />
                            VoC Proof · Egyptian Arabic ({message.visualCard.vocProof.recordedAt})
                          </span>
                          <span className="font-mono-tabular">
                            tNPS: <strong className="text-[#E60000]">{message.visualCard.vocProof.tNPSScore}/10</strong> · {message.visualCard.vocProof.repeatCalls}
                          </span>
                        </div>
                        <blockquote
                          dir="rtl"
                          lang="ar-EG"
                          className="font-arabic text-sm sm:text-[15px] font-medium text-slate-100 leading-relaxed"
                        >
                          {message.visualCard.vocProof.arabicQuote}
                        </blockquote>
                        <p className="text-[11px] italic text-slate-400">
                          {message.visualCard.vocProof.englishTranslation}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* CASE B: Embedded 2x2 Boardroom Brief inside Chat */}
                {message.boardroomBrief && (
                  <div className="bg-[#131418] border border-[#23252E] rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-[#0E0F13] border-b border-[#23252E] flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs">
                        <span className="font-semibold text-white">
                          {message.boardroomBrief.periodLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-mono-tabular">
                        <span>
                          FCR:{' '}
                          <strong className="text-white">
                            {message.boardroomBrief.overallFcr}
                          </strong>
                          <span className="text-slate-500">
                            /{message.boardroomBrief.fcrTarget}
                          </span>
                        </span>
                        <span>
                          tNPS:{' '}
                          <strong className="text-emerald-400">
                            {message.boardroomBrief.overallTnps}
                          </strong>
                        </span>
                        <span>
                          Repeat:{' '}
                          <strong className="text-[#E60000]">
                            {message.boardroomBrief.repetitionRate}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {/* Wins */}
                      <div className="bg-[#0A0B0D] border border-[#23252E] rounded-lg p-3.5 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Top 2 Wins vs MIS Target</span>
                        </div>
                        {message.boardroomBrief.topWins.map((w, idx) => (
                          <div key={idx} className="text-xs space-y-0.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-medium text-slate-100">
                                {w.title}
                              </span>
                              <span className="font-mono-tabular font-semibold text-emerald-400 shrink-0">
                                {w.metricValue}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400">{w.detail}</p>
                          </div>
                        ))}
                      </div>

                      {/* Red Flags */}
                      <div className="bg-[#0A0B0D] border border-[#23252E] rounded-lg p-3.5 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E60000]">
                          <AlertOctagon className="w-3.5 h-3.5" />
                          <span>Top 2 Red Flags</span>
                        </div>
                        {message.boardroomBrief.topRedFlags.map((f, idx) => (
                          <div key={idx} className="text-xs space-y-0.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-medium text-slate-100">
                                {f.title}
                              </span>
                              <span className="font-mono-tabular font-semibold text-[#E60000] shrink-0">
                                {f.metricValue}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400">{f.detail}</p>
                          </div>
                        ))}
                      </div>

                      {/* Leakage Driver */}
                      <div className="bg-[#0A0B0D] border border-[#23252E] rounded-lg p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                            <GitBranch className="w-3.5 h-3.5" />
                            <span>Biggest Self-Service Leakage</span>
                          </span>
                          <span className="text-[11px] font-mono-tabular text-[#E60000] font-semibold">
                            {message.boardroomBrief.biggestLeakageDriver.monthlyVolume}
                          </span>
                        </div>
                        <div className="text-xs font-medium text-white">
                          {message.boardroomBrief.biggestLeakageDriver.channelPair} (
                          {message.boardroomBrief.biggestLeakageDriver.leakageRate})
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {message.boardroomBrief.biggestLeakageDriver.rootCause}
                        </p>
                      </div>

                      {/* Priority Action */}
                      <div className="bg-[#0A0B0D] border border-[#23252E] rounded-lg p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                            <Zap className="w-3.5 h-3.5 text-[#E60000]" />
                            <span>Recommended Priority Action</span>
                          </span>
                          <span className="text-[11px] font-mono-tabular text-slate-400">
                            {message.boardroomBrief.recommendedPriorityAction.timeline}
                          </span>
                        </div>
                        <div className="text-xs font-medium text-slate-100">
                          {message.boardroomBrief.recommendedPriorityAction.actionTitle}
                        </div>
                        <p className="text-[11px] text-emerald-400 font-mono-tabular">
                          {message.boardroomBrief.recommendedPriorityAction.expectedImpact}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Crisp Action Toolbar (Export PDF, Export Excel Dashboard, Copy Brief, Inspect Journey ↗) */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#131418] text-slate-200 border border-[#23252E] hover:border-slate-600 hover:text-white transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#E60000]" />
                    <span>Export PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#131418] text-slate-200 border border-[#23252E] hover:border-emerald-500/60 hover:text-white transition-colors cursor-pointer"
                  >
                    {excelDone ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Excel Downloaded ✓</span>
                      </>
                    ) : (
                      <>
                        <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Export Excel Dashboard</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#131418] text-slate-200 border border-[#23252E] hover:border-slate-600 hover:text-white transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Copy Brief</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onInspectJourney(journeyTarget)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#131418] text-slate-200 border border-[#23252E] hover:border-[#E60000]/70 hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Inspect Journey</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#E60000]" />
                  </button>
                </div>

                {/* 2 Clickable Follow-Up Question Pills for Natural Multi-Turn Chat */}
                {followUps.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    {followUps.map((followUp, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onFollowUpClick(followUp)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-[#131418]/60 hover:bg-[#181A21] border border-[#23252E]/80 hover:border-[#E60000]/50 rounded-full transition-colors cursor-pointer"
                      >
                        <CornerDownRight className="w-3 h-3 text-slate-500" />
                        <span>{followUp}</span>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
};
