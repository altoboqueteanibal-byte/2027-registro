import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ScheduleRow, getScheduleSubjectColor } from '../../types';

interface ScheduleViewProps {
  horarioData: ScheduleRow[];
  onUpdateRow: (rowIdx: number, field: keyof ScheduleRow, value: string) => void;
  onReset: () => void;
}

const DIAS: { key: Exclude<keyof ScheduleRow, 'hora'>; label: string }[] = [
  { key: 'lunes', label: 'Lunes' },
  { key: 'martes', label: 'Martes' },
  { key: 'miercoles', label: 'Miércoles' },
  { key: 'jueves', label: 'Jueves' },
  { key: 'viernes', label: 'Viernes' },
];

export default function ScheduleView({
  horarioData,
  onUpdateRow,
  onReset,
}: ScheduleViewProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          Haz clic en cualquier bloque para editar la materia o la franja horaria. Los colores se asignan automáticamente.
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 no-print"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restablecer</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm min-w-[780px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="px-4 py-3 text-left w-48 border-r border-slate-200">
                Período / Hora
              </th>
              {DIAS.map((d) => (
                <th key={d.key} className="px-3 py-3 text-left border-r border-slate-200 last:border-r-0">
                  {d.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {horarioData.map((row, idx) => {
              const isBreak = row.hora.toLowerCase().includes('recreo');
              return (
                <tr key={idx} className={isBreak ? 'bg-slate-50/70' : ''}>
                  <td className="px-3 py-2 border-r border-slate-200 bg-slate-50/60">
                    <input
                      type="text"
                      value={row.hora}
                      onChange={(e) => onUpdateRow(idx, 'hora', e.target.value)}
                      className="w-full bg-transparent font-mono text-xs font-medium text-slate-700 px-2 py-1.5 rounded-md focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0D8A8F]/25"
                    />
                  </td>
                  {DIAS.map((dia) => {
                    const cellVal = row[dia.key];
                    const colorClass = getScheduleSubjectColor(cellVal);
                    return (
                      <td
                        key={dia.key}
                        className="p-1.5 border-r border-slate-100 last:border-r-0"
                      >
                        <input
                          type="text"
                          value={cellVal}
                          onChange={(e) => onUpdateRow(idx, dia.key, e.target.value)}
                          className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/35 ${colorClass}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
