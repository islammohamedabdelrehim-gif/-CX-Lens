import React from 'react';
import { X, Printer, FileText } from 'lucide-react';
import { VisualAnswerCardData, BoardroomBriefData } from '../data/cxTelemetry';

export type PdfPreviewPayload =
  | {
      kind: 'visual';
      card: VisualAnswerCardData;
      simulatorPercent?: number;
    }
  | {
      kind: 'brief';
      brief: BoardroomBriefData;
    };

interface PdfExportModalProps {
  payload: PdfPreviewPayload | null;
  onClose: () => void;
}

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  payload,
  onClose,
}) => {
  if (!payload) return null;

  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Executive Brief Print-to-PDF Preview"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-3xl bg-[#131418] border border-[#23252E] rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Modal Action Header (hidden when printing) */}
        <div className="no-print px-5 py-3.5 bg-[#0E0F13] border-b border-[#23252E] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <FileText className="w-4 h-4 text-[#E60000]" />
            <span className="font-semibold text-white">
              Executive Brief · Print-Ready PDF Preview
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#E60000] text-white hover:bg-[#cc0000] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF preview"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E2028] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Crisp Print-Ready Executive White Sheet */}
        <div className="p-6 sm:p-8 bg-[#0A0B0D] max-h-[78vh] overflow-y-auto">
          <div className="print-sheet bg-white text-slate-900 rounded-xl p-7 sm:p-9 shadow-xl space-y-6">
            {/* Masthead */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#E60000]">
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-[#E60000] uppercase">
                  Vodafone Egypt · CX & Strategic Programs
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-1">
                  {payload.kind === 'brief'
                    ? `1-Click Boardroom Brief — ${payload.brief.productScope}`
                    : payload.card.queryTitle}
                </h2>
              </div>
              <div className="text-right text-xs font-mono-tabular text-slate-500 shrink-0">
                <div>CX Lens Executive Export</div>
                <div>{today} · Cycle W48</div>
              </div>
            </div>

            {payload.kind === 'visual' ? (
              <>
                {/* Executive Summary */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500">
                    Executive Synthesis · Scope: {payload.card.productScope}
                  </div>
                  <p className="text-sm font-medium text-slate-800 leading-relaxed">
                    {payload.card.aiNarrative}
                  </p>
                </div>

                {/* Data Table / Simulation Readout */}
                {payload.card.visualType === 'simulator' &&
                payload.card.simulatorConfig ? (
                  (() => {
                    const sim = payload.card.simulatorConfig;
                    const pct = payload.simulatorPercent ?? sim.defaultPercent;
                    const ratio = pct / 10;
                    const saved = Math.round(
                      (sim.baseMonthlyLeakageCalls * pct) / 100
                    );
                    const fcrLift = (ratio * sim.fcrLiftFactorPer10Pct).toFixed(1);
                    const tnpsLift = (ratio * sim.tnpsLiftFactorPer10Pct).toFixed(1);
                    return (
                      <div className="grid grid-cols-3 gap-4 pt-1">
                        <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50">
                          <div className="text-[11px] text-slate-500">
                            Monthly Calls Saved (−{pct}%)
                          </div>
                          <div className="text-xl font-bold font-mono-tabular text-slate-900 mt-1">
                            −{saved.toLocaleString()}
                          </div>
                        </div>
                        <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50">
                          <div className="text-[11px] text-slate-500">
                            Projected FCR Lift
                          </div>
                          <div className="text-xl font-bold font-mono-tabular text-emerald-700 mt-1">
                            +{fcrLift}%
                          </div>
                        </div>
                        <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50">
                          <div className="text-[11px] text-slate-500">
                            Projected tNPS Lift
                          </div>
                          <div className="text-xl font-bold font-mono-tabular text-[#E60000] mt-1">
                            +{tnpsLift} pts
                          </div>
                        </div>
                      </div>
                    );
                  })()
                ) : payload.card.visualType === 'comparison' &&
                  payload.card.comparisonRows ? (
                  <table className="w-full text-xs border-collapse border border-slate-200">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700">
                        <th className="py-2 px-3 text-left font-semibold">Metric</th>
                        <th className="py-2 px-3 text-right font-semibold">RED</th>
                        <th className="py-2 px-3 text-right font-semibold">Flex</th>
                        <th className="py-2 px-3 text-right font-semibold">Variance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono-tabular">
                      {payload.card.comparisonRows.map((row, idx) => (
                        <tr key={idx}>
                          <td className="py-2 px-3 font-sans font-medium text-slate-800">
                            {row.metric}
                          </td>
                          <td className="py-2 px-3 text-right">{row.primaryValue}</td>
                          <td className="py-2 px-3 text-right text-emerald-700 font-semibold">
                            {row.secondaryValue}
                          </td>
                          <td className="py-2 px-3 text-right text-[#E60000] font-semibold">
                            {row.variance}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  payload.card.bars && (
                    <table className="w-full text-xs border-collapse border border-slate-200">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700">
                          <th className="py-2 px-3 text-left font-semibold">Driver</th>
                          <th className="py-2 px-3 text-right font-semibold">Actual</th>
                          <th className="py-2 px-3 text-right font-semibold">Target</th>
                          <th className="py-2 px-3 text-right font-semibold">Impact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 font-mono-tabular">
                        {payload.card.bars.map((bar, idx) => (
                          <tr key={idx}>
                            <td className="py-2 px-3 font-sans font-medium text-slate-800">
                              {bar.label}
                            </td>
                            <td className="py-2 px-3 text-right font-bold">
                              {bar.value.toFixed(1)}
                              {bar.unit}
                            </td>
                            <td className="py-2 px-3 text-right text-slate-500">
                              {bar.target ? `${bar.target.toFixed(1)}${bar.unit}` : '—'}
                            </td>
                            <td className="py-2 px-3 text-right text-[#E60000]">
                              {bar.deltaText}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                )}

                {/* VoC Evidence */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                  <div className="text-[11px] font-semibold text-slate-500">
                    Verified Voice of Customer Proof ({payload.card.vocProof.recordedAt})
                  </div>
                  <blockquote
                    dir="rtl"
                    lang="ar-EG"
                    className="font-arabic text-sm font-medium text-slate-900 leading-relaxed"
                  >
                    {payload.card.vocProof.arabicQuote}
                  </blockquote>
                  <p className="text-xs italic text-slate-600">
                    {payload.card.vocProof.englishTranslation}
                  </p>
                </div>

                {/* Action Bullets */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500">
                    3-Point Executive Takeaways
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                    {payload.card.briefBullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-slate-800 leading-relaxed">
                  {payload.brief.executiveHeadline}
                </p>

                <div className="grid grid-cols-3 gap-3 font-mono-tabular">
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                    <div className="text-[11px] text-slate-500">Actual FCR vs Target</div>
                    <div className="text-lg font-bold text-slate-900">
                      {payload.brief.overallFcr}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        / {payload.brief.fcrTarget}
                      </span>
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                    <div className="text-[11px] text-slate-500">Segment tNPS</div>
                    <div className="text-lg font-bold text-emerald-700">
                      {payload.brief.overallTnps}
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                    <div className="text-[11px] text-slate-500">Repetition Rate</div>
                    <div className="text-lg font-bold text-[#E60000]">
                      {payload.brief.repetitionRate}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="border border-slate-200 rounded-lg p-3.5 space-y-2">
                    <div className="font-semibold text-emerald-700">
                      Top 2 Wins vs MIS Target
                    </div>
                    {payload.brief.topWins.map((w, i) => (
                      <div key={i}>
                        <div className="font-semibold text-slate-900">
                          {w.title} ({w.metricValue})
                        </div>
                        <div className="text-slate-600">{w.detail}</div>
                      </div>
                    ))}
                  </div>
                  <div className="border border-slate-200 rounded-lg p-3.5 space-y-2">
                    <div className="font-semibold text-[#E60000]">Top 2 Red Flags</div>
                    {payload.brief.topRedFlags.map((f, i) => (
                      <div key={i}>
                        <div className="font-semibold text-slate-900">
                          {f.title} ({f.metricValue})
                        </div>
                        <div className="text-slate-600">{f.detail}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50 text-xs space-y-1">
                  <div className="font-semibold text-slate-900">
                    Recommended Priority Action: {payload.brief.recommendedPriorityAction.actionTitle}
                  </div>
                  <div className="text-slate-600">
                    Owner: {payload.brief.recommendedPriorityAction.ownerSquad} · Impact:{' '}
                    {payload.brief.recommendedPriorityAction.expectedImpact}
                  </div>
                </div>
              </>
            )}

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
              <span>Vodafone Egypt Confidential · Multichannel Reporting · CX Lens</span>
              <span>Offline Analytical Engine · Cycle W48</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
