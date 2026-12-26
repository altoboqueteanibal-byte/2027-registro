import React, { useState } from 'react';
import { SubjectKey, MATERIAS, MATERIAS_LIST } from '../../types';

interface PerformanceViewProps {
  studentCount: number;
  obtenerPromedioMateria: (estIdx: number, materia: SubjectKey, trim?: number) => number | null;
}

const SCORE_COLORS: Record<number, { bar: string; text: string; label: string }> = {
  1: { bar: 'bg-rose-500', text: 'text-rose-700', label: '1.0' },
  2: { bar: 'bg-orange-400', text: 'text-orange-700', label: '2.0' },
  3: { bar: 'bg-amber-400', text: 'text-amber-700', label: '3.0' },
  4: { bar: 'bg-sky-500', text: 'text-sky-700', label: '4.0' },
  5: { bar: 'bg-emerald-500', text: 'text-emerald-700', label: '5.0' },
};

export default function PerformanceView({
  studentCount,
  obtenerPromedioMateria,
}: PerformanceViewProps) {
  const [selectedTrim, setSelectedTrim] = useState<number | 'todos'>('todos');
  const trimsToShow = selectedTrim === 'todos' ? [1, 2, 3] : [selectedTrim];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Distribución de estudiantes según su calificación redondeada por trimestre.
        </p>
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg no-print">
          {(['todos', 1, 2, 3] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTrim(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedTrim === t
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t === 'todos' ? 'Todos' : `Trimestre ${t}`}
            </button>
          ))}
        </div>
      </div>

      {trimsToShow.map((trim) => (
        <div
          key={trim}
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-slate-900">
              Trimestre {trim}
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {studentCount} estudiantes
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm min-w-[640px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="px-5 py-2.5 text-left min-w-[200px]">Asignatura</th>
                  {[1, 2, 3, 4, 5].map((score) => (
                    <th
                      key={score}
                      className={`px-3 py-2.5 text-center w-16 font-mono ${SCORE_COLORS[score].text}`}
                    >
                      {SCORE_COLORS[score].label}
                    </th>
                  ))}
                  <th className="px-5 py-2.5 text-left min-w-[180px]">Distribución</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MATERIAS_LIST.map((materia) => {
                  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
                  let graded = 0;
                  for (let i = 0; i < studentCount; i++) {
                    const prom = obtenerPromedioMateria(i, materia, trim);
                    if (prom !== null) {
                      const rounded = Math.min(5, Math.max(1, Math.round(prom)));
                      counts[rounded]++;
                      graded++;
                    }
                  }

                  return (
                    <tr key={materia} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: MATERIAS[materia].dotColor }}
                          />
                          <span className="font-medium text-slate-800">
                            {MATERIAS[materia].nombre}
                          </span>
                        </div>
                      </td>
                      {[1, 2, 3, 4, 5].map((score) => (
                        <td
                          key={score}
                          className={`px-3 py-3 text-center font-mono text-xs font-semibold tabular-nums ${
                            counts[score] > 0
                              ? SCORE_COLORS[score].text
                              : 'text-slate-300'
                          }`}
                        >
                          {counts[score]}
                        </td>
                      ))}
                      <td className="px-5 py-3">
                        {graded === 0 ? (
                          <span className="text-xs text-slate-400">Sin notas</span>
                        ) : (
                          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                            {[1, 2, 3, 4, 5].map((score) => {
                              const pct = (counts[score] / graded) * 100;
                              if (pct === 0) return null;
                              return (
                                <div
                                  key={score}
                                  className={`${SCORE_COLORS[score].bar} h-full transition-all`}
                                  style={{ width: `${pct}%` }}
                                  title={`${SCORE_COLORS[score].label}: ${counts[score]} (${pct.toFixed(0)}%)`}
                                />
                              );
                            })}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
