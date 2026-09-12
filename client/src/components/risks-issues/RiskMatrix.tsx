import React from 'react';
import { Card } from '../ui/Card';
import { Risk, Priority } from '../../types';
import { ShieldAlert } from 'lucide-react';
import { clsx } from 'clsx';

interface RiskMatrixProps {
  risks: Risk[];
  onRiskSelect?: (risk: Risk) => void;
}

export const RiskMatrix: React.FC<RiskMatrixProps> = ({ risks, onRiskSelect }) => {
  const probabilities: Priority[] = ['HIGH', 'MEDIUM', 'LOW'];
  const impacts: Priority[] = ['LOW', 'MEDIUM', 'HIGH'];

  const getCellColor = (prob: Priority, imp: Priority) => {
    if (prob === 'HIGH' && imp === 'HIGH') return 'bg-rose-950/70 border-rose-500/60 text-rose-300';
    if ((prob === 'HIGH' && imp === 'MEDIUM') || (prob === 'MEDIUM' && imp === 'HIGH'))
      return 'bg-rose-950/40 border-rose-500/40 text-rose-300';
    if (prob === 'MEDIUM' && imp === 'MEDIUM')
      return 'bg-amber-950/50 border-amber-500/40 text-amber-300';
    if ((prob === 'LOW' && imp === 'HIGH') || (prob === 'HIGH' && imp === 'LOW'))
      return 'bg-amber-950/30 border-amber-500/30 text-amber-300';
    return 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300';
  };

  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              3×3 Risk Assessment Matrix
            </h3>
            <p className="text-[11px] text-slate-400">Probability vs. Impact Heatmap</p>
          </div>
        </div>
      </div>

      {/* Matrix Layout */}
      <div className="flex flex-col items-center">
        <div className="grid grid-cols-4 gap-2 w-full max-w-xl text-center text-xs">
          {/* Top-Left Empty Header */}
          <div className="flex items-center justify-center p-2 text-slate-500 font-bold text-[11px]">
            PROBABILITY ↓
          </div>
          {/* Column Headers (Impact) */}
          <div className="p-2 font-bold text-slate-400 text-[11px]">IMPACT: LOW</div>
          <div className="p-2 font-bold text-slate-400 text-[11px]">IMPACT: MEDIUM</div>
          <div className="p-2 font-bold text-slate-400 text-[11px]">IMPACT: HIGH</div>

          {/* Matrix Rows */}
          {probabilities.map((prob) => (
            <React.Fragment key={prob}>
              {/* Row Header */}
              <div className="flex items-center justify-center p-2 font-bold text-slate-400 text-[11px]">
                {prob}
              </div>

              {/* Cells */}
              {impacts.map((imp) => {
                const cellRisks = risks.filter(
                  (r) => r.probability === prob && r.impact === imp && r.status !== 'CLOSED'
                );

                return (
                  <div
                    key={`${prob}-${imp}`}
                    className={clsx(
                      'rounded-xl border p-2.5 min-h-[75px] flex flex-col items-center justify-center transition-all',
                      getCellColor(prob, imp)
                    )}
                  >
                    <span className="text-xl font-extrabold">{cellRisks.length}</span>
                    <span className="text-[10px] opacity-80 uppercase tracking-wider">
                      {cellRisks.length === 1 ? 'Risk' : 'Risks'}
                    </span>

                    {/* Small pills if items exist */}
                    {cellRisks.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1 justify-center max-w-full">
                        {cellRisks.slice(0, 2).map((r) => (
                          <span
                            key={r.id}
                            onClick={() => onRiskSelect && onRiskSelect(r)}
                            className="inline-block text-[9px] px-1.5 py-0.5 rounded bg-slate-900/80 hover:bg-slate-900 truncate max-w-[90px] cursor-pointer text-slate-200"
                            title={r.title}
                          >
                            {r.title}
                          </span>
                        ))}
                        {cellRisks.length > 2 && (
                          <span className="text-[9px] text-slate-300">+{cellRisks.length - 2}</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </Card>
  );
};
