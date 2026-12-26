import React from 'react';
import { Download } from 'lucide-react';
import {
  Student,
  CAMPOS_HABITOS,
  getInitials,
  getAvatarColor,
  getHabitBadgeStyle,
  getDiagnosisStyle,
  downloadCSV,
} from '../../types';

interface HabitsViewProps {
  estudiantes: Student[];
  obtenerHabito: (estIdx: number, campo: string) => string;
  calcularPuntajeHabitos: (estIdx: number) => number;
  evaluarHabitos: (estIdx: number) => string;
  onSaveHabito: (estIdx: number, campo: string, val: string) => void;
  onOpenStudent: (idx: number) => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const CYCLE = ['S', 'R', 'X'];

export default function HabitsView({
  estudiantes,
  obtenerHabito,
  calcularPuntajeHabitos,
  evaluarHabitos,
  onSaveHabito,
  onOpenStudent,
  onNotify,
}: HabitsViewProps) {
  const cycleHabit = (estIdx: number, campoKey: string) => {
    const current = obtenerHabito(estIdx, campoKey);
    const next = CYCLE[(CYCLE.indexOf(current) + 1) % CYCLE.length];
    onSaveHabito(estIdx, campoKey, next);
  };

  const handleExportCSV = () => {
    const headers = [
      'N°',
      'Estudiante',
      ...CAMPOS_HABITOS.map((h) => h.label),
      'Puntaje',
      'Diagnóstico',
    ];
    const rows = estudiantes.map((est, idx) => [
      idx + 1,
      est.nombre,
      ...CAMPOS_HABITOS.map((h) => obtenerHabito(idx, h.key)),
      `${calcularPuntajeHabitos(idx)}/${CAMPOS_HABITOS.length * 3}`,
      evaluarHabitos(idx),
    ]);
    downloadCSV('habitos_y_valores.csv', headers, rows);
    onNotify('Hábitos y valores exportados a CSV');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-200 border border-emerald-300" />
            S · Satisfactorio (3 pts)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-200 border border-amber-300" />
            R · Regular (2 pts)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-200 border border-rose-300" />
            X · No satisfactorio (1 pt)
          </span>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 no-print"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exportar CSV</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="sticky left-0 z-20 bg-slate-50 border-r border-slate-200 px-3 py-3 text-center text-xs font-semibold text-slate-500 w-12">
                #
              </th>
              <th className="sticky left-12 z-20 bg-slate-50 border-r border-slate-200 px-4 py-3 text-left text-xs font-semibold text-slate-600 min-w-[220px]">
                Estudiante
              </th>
              {CAMPOS_HABITOS.map((h) => (
                <th
                  key={h.key}
                  title={h.label}
                  className="border-r border-slate-200 px-2 py-3 text-center text-xs font-semibold text-slate-700 min-w-[82px]"
                >
                  {h.short}
                </th>
              ))}
              <th className="border-r border-slate-200 px-3 py-3 text-center text-xs font-semibold text-slate-700 min-w-[84px]">
                Puntaje
              </th>
              <th className="px-3 py-3 text-center text-xs font-semibold text-slate-700 min-w-[116px]">
                Diagnóstico
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {estudiantes.map((est, idx) => {
              const puntaje = calcularPuntajeHabitos(idx);
              const diag = evaluarHabitos(idx);
              return (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="sticky left-0 z-10 bg-white border-r border-slate-200 px-3 py-2 text-center font-mono text-xs text-slate-400 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="sticky left-12 z-10 bg-white border-r border-slate-200 px-4 py-2">
                    <button
                      type="button"
                      onClick={() => onOpenStudent(idx)}
                      className="flex items-center gap-2.5 text-left w-full group"
                    >
                      <span
                        className={`w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${getAvatarColor(
                          idx
                        )}`}
                      >
                        {getInitials(est.nombre)}
                      </span>
                      <span className="font-medium text-slate-800 group-hover:text-[#0D8A8F] transition-colors truncate">
                        {est.nombre}
                      </span>
                    </button>
                  </td>
                  {CAMPOS_HABITOS.map((h) => {
                    const val = obtenerHabito(idx, h.key);
                    const style = getHabitBadgeStyle(val);
                    return (
                      <td
                        key={h.key}
                        className="border-r border-slate-100 px-2 py-1.5 text-center"
                      >
                        <button
                          type="button"
                          onClick={() => cycleHabit(idx, h.key)}
                          title={`${h.label}: ${style.label} (clic para cambiar)`}
                          className={`w-10 h-8 mx-auto rounded-lg border font-mono font-bold text-xs transition-colors cursor-pointer ${style.bg}`}
                        >
                          {style.shortLabel}
                        </button>
                      </td>
                    );
                  })}
                  <td className="border-r border-slate-100 px-3 py-2 text-center font-mono text-xs font-semibold text-slate-800 tabular-nums">
                    {puntaje}/{CAMPOS_HABITOS.length * 3}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-md border text-xs font-semibold ${getDiagnosisStyle(
                        diag
                      )}`}
                    >
                      {diag}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
