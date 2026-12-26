import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCheck, Download, Search } from 'lucide-react';
import {
  Student,
  getInitials,
  getAvatarColor,
  getAttendanceStyle,
  downloadCSV,
} from '../../types';

interface AttendanceViewProps {
  estudiantes: Student[];
  semanaActual: number;
  onChangeSemana: (delta: number) => void;
  asistenciaData: Record<string, string>;
  onSaveAsistencia: (estIdx: number, diaIndex: number, val: string) => void;
  onMarkAllPresent: (diaIndex: number) => void;
  getAttendanceStats: (estIdx: number) => {
    ausencias: number;
    tardanzas: number;
    justificados: number;
    porcentajeAsistencia: string;
  };
  onOpenStudent: (idx: number) => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
const CYCLE_ORDER = ['P', 'A', 'T', 'J'];

export default function AttendanceView({
  estudiantes,
  semanaActual,
  onChangeSemana,
  asistenciaData,
  onSaveAsistencia,
  onMarkAllPresent,
  getAttendanceStats,
  onOpenStudent,
  onNotify,
}: AttendanceViewProps) {
  const [search, setSearch] = useState('');

  // Compute dates for Mon-Fri of selected week
  const weekDates = DIAS.map((label, offset) => {
    const d = new Date(2026, 0, 5);
    d.setDate(d.getDate() + semanaActual * 7 + offset);
    return {
      label,
      dayNum: d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }),
    };
  });

  const baseDateLabel = (() => {
    const start = new Date(2026, 0, 5);
    start.setDate(start.getDate() + semanaActual * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 4);
    return `${start.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
    })} – ${end.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}`;
  })();

  const filteredStudents = estudiantes
    .map((est, originalIndex) => ({ est, originalIndex }))
    .filter(({ est }) =>
      est.nombre.toLowerCase().includes(search.trim().toLowerCase())
    );

  const cycleStatus = (estIdx: number, diaIdx: number) => {
    const key = `semana_${semanaActual}_${estIdx}_${diaIdx}`;
    const current = asistenciaData[key] || 'P';
    const nextIdx = (CYCLE_ORDER.indexOf(current) + 1) % CYCLE_ORDER.length;
    onSaveAsistencia(estIdx, diaIdx, CYCLE_ORDER[nextIdx]);
  };

  const handleExportCSV = () => {
    const headers = [
      'N°',
      'Estudiante',
      ...weekDates.map((d) => `${d.label} ${d.dayNum}`),
      'Ausencias',
      'Tardanzas',
      'Justificados',
      '% Asistencia',
    ];
    const rows = estudiantes.map((est, idx) => {
      const stats = getAttendanceStats(idx);
      const vals = [0, 1, 2, 3, 4].map(
        (d) => asistenciaData[`semana_${semanaActual}_${idx}_${d}`] || 'P'
      );
      return [
        idx + 1,
        est.nombre,
        ...vals,
        stats.ausencias,
        stats.tardanzas,
        stats.justificados,
        `${stats.porcentajeAsistencia}%`,
      ];
    });
    downloadCSV(`asistencia_semana_${semanaActual + 1}.csv`, headers, rows);
    onNotify('Asistencia exportada a CSV');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex items-center gap-1 border border-slate-200 rounded-lg bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => onChangeSemana(-1)}
                className="p-1.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 transition-colors"
                aria-label="Semana anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 text-xs font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                {baseDateLabel}
              </span>
              <button
                type="button"
                onClick={() => onChangeSemana(1)}
                className="p-1.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 transition-colors"
                aria-label="Semana siguiente"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg w-48 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
        </div>

        {/* Table */}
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
                {weekDates.map((d, diaIdx) => (
                  <th
                    key={d.label}
                    className="border-r border-slate-200 px-2 py-2.5 text-center min-w-[96px]"
                  >
                    <div className="text-xs font-semibold text-slate-800">{d.label}</div>
                    <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {d.dayNum}
                    </div>
                    <button
                      type="button"
                      onClick={() => onMarkAllPresent(diaIdx)}
                      title={`Marcar todos presentes (${d.label})`}
                      className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-[#0D8A8F] hover:text-[#096F73] no-print"
                    >
                      <CheckCheck className="w-3 h-3" />
                      <span>Todos P</span>
                    </button>
                  </th>
                ))}
                <th className="border-r border-slate-100 px-2.5 py-3 text-center text-xs font-semibold text-rose-700 w-16">
                  Aus.
                </th>
                <th className="border-r border-slate-100 px-2.5 py-3 text-center text-xs font-semibold text-amber-700 w-16">
                  Tar.
                </th>
                <th className="border-r border-slate-100 px-2.5 py-3 text-center text-xs font-semibold text-sky-700 w-16">
                  Jus.
                </th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-slate-700 min-w-[92px]">
                  Asistencia
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map(({ est, originalIndex }) => {
                const stats = getAttendanceStats(originalIndex);
                const pctNum = parseFloat(stats.porcentajeAsistencia);
                const pctColor =
                  pctNum >= 90
                    ? 'text-emerald-700'
                    : pctNum >= 80
                    ? 'text-amber-700'
                    : 'text-rose-700';

                return (
                  <tr
                    key={originalIndex}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="sticky left-0 z-10 bg-white border-r border-slate-200 px-3 py-2 text-center font-mono text-xs text-slate-400 tabular-nums">
                      {originalIndex + 1}
                    </td>
                    <td className="sticky left-12 z-10 bg-white border-r border-slate-200 px-4 py-2">
                      <button
                        type="button"
                        onClick={() => onOpenStudent(originalIndex)}
                        className="flex items-center gap-2.5 text-left w-full group"
                      >
                        <span
                          className={`w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${getAvatarColor(
                            originalIndex
                          )}`}
                        >
                          {getInitials(est.nombre)}
                        </span>
                        <span className="font-medium text-slate-800 group-hover:text-[#0D8A8F] transition-colors truncate">
                          {est.nombre}
                        </span>
                      </button>
                    </td>
                    {[0, 1, 2, 3, 4].map((dia) => {
                      const val =
                        asistenciaData[`semana_${semanaActual}_${originalIndex}_${dia}`] ||
                        'P';
                      const style = getAttendanceStyle(val);
                      return (
                        <td
                          key={dia}
                          className="border-r border-slate-100 px-2 py-1.5 text-center"
                        >
                          <button
                            type="button"
                            onClick={() => cycleStatus(originalIndex, dia)}
                            title={`${style.label} — haz clic para cambiar`}
                            className={`w-full max-w-[78px] h-8 mx-auto rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${style.bg}`}
                          >
                            {style.code} · {style.label.slice(0, 3)}
                          </button>
                        </td>
                      );
                    })}
                    <td className="border-r border-slate-100 px-2 py-2 text-center font-mono text-xs font-semibold text-rose-700 tabular-nums">
                      {stats.ausencias}
                    </td>
                    <td className="border-r border-slate-100 px-2 py-2 text-center font-mono text-xs font-semibold text-amber-700 tabular-nums">
                      {stats.tardanzas}
                    </td>
                    <td className="border-r border-slate-100 px-2 py-2 text-center font-mono text-xs font-semibold text-sky-700 tabular-nums">
                      {stats.justificados}
                    </td>
                    <td
                      className={`px-3 py-2 text-center font-mono text-xs font-bold tabular-nums ${pctColor}`}
                    >
                      {stats.porcentajeAsistencia}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200 text-xs">
                <td className="sticky left-0 z-10 bg-slate-50 border-r border-slate-200 px-3 py-2.5" />
                <td className="sticky left-12 z-10 bg-slate-50 border-r border-slate-200 px-4 py-2.5 font-semibold text-slate-600">
                  Presentes por día
                </td>
                {[0, 1, 2, 3, 4].map((dia) => {
                  const presentes = estudiantes.filter(
                    (_, idx) =>
                      (asistenciaData[`semana_${semanaActual}_${idx}_${dia}`] || 'P') ===
                      'P'
                  ).length;
                  return (
                    <td
                      key={dia}
                      className="border-r border-slate-200 px-2 py-2.5 text-center font-mono font-semibold text-slate-700 tabular-nums"
                    >
                      {presentes}/{estudiantes.length}
                    </td>
                  );
                })}
                <td colSpan={4} className="px-3 py-2.5 text-right text-slate-500">
                  Haz clic en cada celda para rotar P → A → T → J
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Quiet legend */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-200 border border-emerald-300" />
            P · Presente
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-200 border border-rose-300" />
            A · Ausente
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-200 border border-amber-300" />
            T · Tardanza
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-200 border border-sky-300" />
            J · Justificado
          </span>
        </div>
      </div>
    </div>
  );
}
