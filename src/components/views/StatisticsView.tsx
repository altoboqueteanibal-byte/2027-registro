import React from 'react';
import { SubjectKey, MATERIAS, MATERIAS_LIST } from '../../types';

interface StatisticsViewProps {
  generalStats: {
    total: number;
    ninas: number;
    varones: number;
    promedios: string;
    asistenciaPct: string;
  };
  distribucionEdad: [number, number][];
  condicionBreakdown: [string, number][];
  trimestreActual: number;
  studentCount: number;
  obtenerPromedioMateria: (estIdx: number, materia: SubjectKey, trim?: number) => number | null;
}

export default function StatisticsView({
  generalStats,
  distribucionEdad,
  condicionBreakdown,
  trimestreActual,
  studentCount,
  obtenerPromedioMateria,
}: StatisticsViewProps) {
  const ninasPct =
    generalStats.total > 0 ? (generalStats.ninas / generalStats.total) * 100 : 0;
  const varonesPct =
    generalStats.total > 0 ? (generalStats.varones / generalStats.total) * 100 : 0;

  const subjectAverages = MATERIAS_LIST.map((m) => {
    let sum = 0;
    let count = 0;
    for (let i = 0; i < studentCount; i++) {
      const p = obtenerPromedioMateria(i, m, trimestreActual);
      if (p !== null) {
        sum += p;
        count++;
      }
    }
    return {
      key: m,
      nombre: MATERIAS[m].nombre,
      color: MATERIAS[m].dotColor,
      avg: count > 0 ? sum / count : null,
    };
  });

  const maxAgeCount = Math.max(1, ...distribucionEdad.map(([, c]) => c));

  return (
    <div className="space-y-6">
      {/* Subject Averages Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900">
              Promedio por asignatura
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Trimestre {trimestreActual} · Escala oficial 1.0 a 5.0
            </p>
          </div>
          <span className="font-mono font-bold text-lg text-[#0D8A8F] tabular-nums">
            {generalStats.promedios}
          </span>
        </div>

        <div className="space-y-3.5">
          {subjectAverages.map((item) => {
            const widthPct = item.avg !== null ? (item.avg / 5) * 100 : 0;
            return (
              <div key={item.key} className="grid grid-cols-[150px_1fr_56px] items-center gap-3">
                <span className="text-xs font-medium text-slate-700 truncate">
                  {item.nombre}
                </span>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
                <span className="font-mono text-xs font-bold text-slate-800 text-right tabular-nums">
                  {item.avg !== null ? item.avg.toFixed(2) : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Demographics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gender & Condition */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900">
              Composición del grupo
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {generalStats.total} estudiantes matriculados
            </p>

            <div className="mt-4 h-3.5 w-full rounded-full overflow-hidden bg-slate-100 flex">
              {ninasPct > 0 && (
                <div
                  className="bg-rose-400 h-full"
                  style={{ width: `${ninasPct}%` }}
                />
              )}
              {varonesPct > 0 && (
                <div
                  className="bg-[#0D8A8F] h-full"
                  style={{ width: `${varonesPct}%` }}
                />
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-rose-400" />
                  Niñas
                </span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {generalStats.ninas} ({ninasPct.toFixed(0)}%)
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#0D8A8F]" />
                  Varones
                </span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {generalStats.varones} ({varonesPct.toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-600 mb-3">
              Condición del estudiante
            </h4>
            <div className="divide-y divide-slate-100">
              {condicionBreakdown.map(([cond, count]) => {
                const pct =
                  generalStats.total > 0 ? (count / generalStats.total) * 100 : 0;
                return (
                  <div
                    key={cond}
                    className="py-2.5 flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-700 font-medium">{cond}</span>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {count} · {pct.toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Age Distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-display font-bold text-base text-slate-900">
            Distribución por edad
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculada al 31 de marzo
          </p>

          {distribucionEdad.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No hay edades registradas todavía.
            </div>
          ) : (
            <div className="mt-5 space-y-3.5">
              {distribucionEdad.map(([edad, cant]) => {
                const pct =
                  generalStats.total > 0
                    ? (cant / generalStats.total) * 100
                    : 0;
                const barWidth = (cant / maxAgeCount) * 100;
                return (
                  <div key={edad} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 tabular-nums">
                        {edad} años
                      </span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {cant} alum. · {pct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0D8A8F] rounded-full transition-all"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
