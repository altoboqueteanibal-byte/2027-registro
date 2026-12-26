import React, { useState } from 'react';
import { Download } from 'lucide-react';
import {
  Student,
  SubjectKey,
  MATERIAS,
  MATERIAS_LIST,
  getInitials,
  getAvatarColor,
  getGradeCellStyle,
  getDiagnosisStyle,
  getApprovalStatus,
  downloadCSV,
} from '../../types';

interface AveragesViewProps {
  estudiantes: Student[];
  trimestreActual: number;
  obtenerPromedioMateria: (estIdx: number, materia: SubjectKey, trim?: number) => number | null;
  evaluarHabitos: (estIdx: number) => string;
  onOpenStudent: (idx: number) => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function AveragesView({
  estudiantes,
  trimestreActual,
  obtenerPromedioMateria,
  evaluarHabitos,
  onOpenStudent,
  onNotify,
}: AveragesViewProps) {
  const [viewMode, setViewMode] = useState<'trimestral' | 'anual'>('trimestral');
  const [annualSubject, setAnnualSubject] = useState<'general' | SubjectKey>('general');

  const getTrimestreOverall = (estIdx: number, trim: number): number | null => {
    let sum = 0;
    let count = 0;
    MATERIAS_LIST.forEach((m) => {
      const p = obtenerPromedioMateria(estIdx, m, trim);
      if (p !== null) {
        sum += p;
        count++;
      }
    });
    return count > 0 ? sum / count : null;
  };

  const getAnnualRow = (estIdx: number) => {
    const t1 =
      annualSubject === 'general'
        ? getTrimestreOverall(estIdx, 1)
        : obtenerPromedioMateria(estIdx, annualSubject, 1);
    const t2 =
      annualSubject === 'general'
        ? getTrimestreOverall(estIdx, 2)
        : obtenerPromedioMateria(estIdx, annualSubject, 2);
    const t3 =
      annualSubject === 'general'
        ? getTrimestreOverall(estIdx, 3)
        : obtenerPromedioMateria(estIdx, annualSubject, 3);

    const recorded = [t1, t2, t3].filter((v): v is number => v !== null);
    const finalAvg =
      recorded.length > 0
        ? recorded.reduce((a, b) => a + b, 0) / recorded.length
        : null;

    return { t1, t2, t3, recordedCount: recorded.length, finalAvg };
  };

  const handleExportCSV = () => {
    if (viewMode === 'trimestral') {
      const headers = [
        'N°',
        'Estudiante',
        ...MATERIAS_LIST.map((m) => MATERIAS[m].nombre),
        'Promedio Trimestral',
        'Estado',
        'Hábitos',
      ];
      const rows = estudiantes.map((est, idx) => {
        let sum = 0;
        let count = 0;
        const scores = MATERIAS_LIST.map((m) => {
          const p = obtenerPromedioMateria(idx, m, trimestreActual);
          if (p !== null) {
            sum += p;
            count++;
            return p.toFixed(2);
          }
          return '';
        });
        const overall = count > 0 ? sum / count : null;
        return [
          idx + 1,
          est.nombre,
          ...scores,
          overall !== null ? overall.toFixed(2) : '',
          getApprovalStatus(overall).label,
          evaluarHabitos(idx),
        ];
      });
      downloadCSV(`promedios_trimestre_${trimestreActual}.csv`, headers, rows);
      onNotify('Consolidado trimestral exportado a CSV');
    } else {
      const scopeLabel =
        annualSubject === 'general' ? 'general' : MATERIAS[annualSubject].nombre.toLowerCase().replace(/\s+/g, '_');
      const headers = [
        'N°',
        'Estudiante',
        'Trimestre 1',
        'Trimestre 2',
        'Trimestre 3',
        'Promedio Final',
        'Estado',
      ];
      const rows = estudiantes.map((est, idx) => {
        const row = getAnnualRow(idx);
        return [
          idx + 1,
          est.nombre,
          row.t1 !== null ? row.t1.toFixed(2) : '',
          row.t2 !== null ? row.t2.toFixed(2) : '',
          row.t3 !== null ? row.t3.toFixed(2) : '',
          row.finalAvg !== null ? row.finalAvg.toFixed(2) : '',
          getApprovalStatus(row.finalAvg).label,
        ];
      });
      downloadCSV(`promedio_anual_${scopeLabel}.csv`, headers, rows);
      onNotify('Consolidado anual exportado a CSV');
    }
  };

  // Group averages for Trimestral mode
  const subjectGroupAvgs = MATERIAS_LIST.map((m) => {
    let sum = 0;
    let count = 0;
    estudiantes.forEach((_, idx) => {
      const p = obtenerPromedioMateria(idx, m, trimestreActual);
      if (p !== null) {
        sum += p;
        count++;
      }
    });
    return count > 0 ? sum / count : null;
  });
  const validGroupAvgs = subjectGroupAvgs.filter((v): v is number => v !== null);
  const overallGroupAvg =
    validGroupAvgs.length > 0
      ? validGroupAvgs.reduce((a, b) => a + b, 0) / validGroupAvgs.length
      : null;

  // Group averages for Anual mode
  const annualGroupStats = (() => {
    const tSums = [0, 0, 0];
    const tCounts = [0, 0, 0];
    let finalSum = 0;
    let finalCount = 0;
    let approved = 0;
    let failed = 0;

    estudiantes.forEach((_, idx) => {
      const r = getAnnualRow(idx);
      [r.t1, r.t2, r.t3].forEach((val, i) => {
        if (val !== null) {
          tSums[i] += val;
          tCounts[i]++;
        }
      });
      if (r.finalAvg !== null) {
        finalSum += r.finalAvg;
        finalCount++;
        if (r.finalAvg >= 3.0) approved++;
        else failed++;
      }
    });

    return {
      tAvgs: tSums.map((s, i) => (tCounts[i] > 0 ? s / tCounts[i] : null)),
      finalAvg: finalCount > 0 ? finalSum / finalCount : null,
      approved,
      failed,
    };
  })();

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg no-print">
            <button
              type="button"
              onClick={() => setViewMode('trimestral')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'trimestral'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Trimestre {trimestreActual}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('anual')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'anual'
                  ? 'bg-white text-[#0D8A8F] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Promedio anual (T1–T3)
            </button>
          </div>

          {viewMode === 'anual' && (
            <select
              value={annualSubject}
              onChange={(e) =>
                setAnnualSubject(e.target.value as 'general' | SubjectKey)
              }
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F] no-print"
            >
              <option value="general">Promedio general (todas las asignaturas)</option>
              {MATERIAS_LIST.map((m) => (
                <option key={m} value={m}>
                  {MATERIAS[m].nombre}
                </option>
              ))}
            </select>
          )}

          <span className="text-xs text-slate-500 hidden xl:inline">
            Mínima aprobatoria: 3.0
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

      {viewMode === 'trimestral' ? (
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
                {MATERIAS_LIST.map((m) => (
                  <th
                    key={m}
                    className="border-r border-slate-200 px-2.5 pt-0 pb-2.5 text-center min-w-[92px]"
                  >
                    <div
                      className="h-1.5 -mx-2.5 mb-2"
                      style={{ backgroundColor: MATERIAS[m].dotColor }}
                    />
                    <div className="text-xs font-semibold text-slate-800 whitespace-nowrap">
                      {MATERIAS[m].corto}
                    </div>
                  </th>
                ))}
                <th className="border-r border-slate-200 px-3 py-3 text-center text-xs font-semibold text-slate-800 min-w-[96px]">
                  Promedio
                </th>
                <th className="border-r border-slate-200 px-3 py-3 text-center text-xs font-semibold text-slate-700 min-w-[104px]">
                  Estado
                </th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-slate-700 min-w-[126px]">
                  Hábitos
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {estudiantes.map((est, idx) => {
                let sum = 0;
                let count = 0;
                const vals = MATERIAS_LIST.map((m) => {
                  const p = obtenerPromedioMateria(idx, m, trimestreActual);
                  if (p !== null) {
                    sum += p;
                    count++;
                  }
                  return p;
                });
                const overall = count > 0 ? sum / count : null;
                const status = getApprovalStatus(overall);
                const habDiag = evaluarHabitos(idx);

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
                    {vals.map((v, i) => (
                      <td
                        key={i}
                        className="border-r border-slate-100 px-2 py-1.5 text-center"
                      >
                        <span
                          className={`inline-flex items-center justify-center w-14 h-8 rounded-lg border font-mono font-semibold text-xs tabular-nums ${getGradeCellStyle(
                            v
                          )}`}
                        >
                          {v !== null ? v.toFixed(2) : '—'}
                        </span>
                      </td>
                    ))}
                    <td className="border-r border-slate-100 px-3 py-1.5 text-center">
                      <span
                        className={`inline-flex items-center justify-center w-16 h-8 rounded-lg border font-mono font-bold text-sm tabular-nums ${getGradeCellStyle(
                          overall
                        )}`}
                      >
                        {overall !== null ? overall.toFixed(2) : '—'}
                      </span>
                    </td>
                    <td className="border-r border-slate-100 px-3 py-1.5 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${getDiagnosisStyle(
                          habDiag
                        )}`}
                      >
                        {habDiag}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200 text-xs">
                <td className="sticky left-0 z-10 bg-slate-50 border-r border-slate-200 px-3 py-2.5" />
                <td className="sticky left-12 z-10 bg-slate-50 border-r border-slate-200 px-4 py-2.5 font-semibold text-slate-600">
                  Promedio del grupo
                </td>
                {subjectGroupAvgs.map((avg, i) => (
                  <td
                    key={i}
                    className="border-r border-slate-200 px-2 py-2.5 text-center font-mono font-semibold text-slate-700 tabular-nums"
                  >
                    {avg !== null ? avg.toFixed(2) : '—'}
                  </td>
                ))}
                <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono font-bold text-[#0D8A8F] tabular-nums">
                  {overallGroupAvg !== null ? overallGroupAvg.toFixed(2) : '—'}
                </td>
                <td colSpan={2} className="px-3 py-2.5" />
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="sticky left-0 z-20 bg-slate-50 border-r border-slate-200 px-3 py-3 text-center w-12">
                  #
                </th>
                <th className="sticky left-12 z-20 bg-slate-50 border-r border-slate-200 px-4 py-3 text-left min-w-[230px]">
                  Estudiante
                </th>
                <th className="border-r border-slate-200 px-3 py-3 text-center min-w-[110px]">
                  Trimestre 1
                </th>
                <th className="border-r border-slate-200 px-3 py-3 text-center min-w-[110px]">
                  Trimestre 2
                </th>
                <th className="border-r border-slate-200 px-3 py-3 text-center min-w-[110px]">
                  Trimestre 3
                </th>
                <th className="border-r border-slate-200 px-3 py-3 text-center min-w-[130px] text-slate-900">
                  Promedio final
                </th>
                <th className="px-3 py-3 text-center min-w-[120px]">Estado anual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {estudiantes.map((est, idx) => {
                const row = getAnnualRow(idx);
                const status = getApprovalStatus(row.finalAvg);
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
                    {[row.t1, row.t2, row.t3].map((val, i) => (
                      <td
                        key={i}
                        className="border-r border-slate-100 px-3 py-2 text-center"
                      >
                        <span
                          className={`inline-flex items-center justify-center w-16 h-8 rounded-lg border font-mono font-semibold text-xs tabular-nums ${getGradeCellStyle(
                            val
                          )}`}
                        >
                          {val !== null ? val.toFixed(2) : '—'}
                        </span>
                      </td>
                    ))}
                    <td className="border-r border-slate-100 px-3 py-2 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span
                          className={`inline-flex items-center justify-center w-16 h-8 rounded-lg border font-mono font-bold text-sm tabular-nums ${getGradeCellStyle(
                            row.finalAvg
                          )}`}
                        >
                          {row.finalAvg !== null ? row.finalAvg.toFixed(2) : '—'}
                        </span>
                        {row.recordedCount > 0 && row.recordedCount < 3 && (
                          <span className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                            {row.recordedCount}/3 trim.
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200 text-xs">
                <td className="sticky left-0 z-10 bg-slate-50 border-r border-slate-200 px-3 py-2.5" />
                <td className="sticky left-12 z-10 bg-slate-50 border-r border-slate-200 px-4 py-2.5 font-semibold text-slate-600">
                  Promedio del grupo
                </td>
                {annualGroupStats.tAvgs.map((avg, i) => (
                  <td
                    key={i}
                    className="border-r border-slate-200 px-3 py-2.5 text-center font-mono font-semibold text-slate-700 tabular-nums"
                  >
                    {avg !== null ? avg.toFixed(2) : '—'}
                  </td>
                ))}
                <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono font-bold text-[#0D8A8F] tabular-nums">
                  {annualGroupStats.finalAvg !== null
                    ? annualGroupStats.finalAvg.toFixed(2)
                    : '—'}
                </td>
                <td className="px-3 py-2.5 text-center text-slate-600 tabular-nums whitespace-nowrap">
                  {annualGroupStats.approved} aprob. · {annualGroupStats.failed} reprob.
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Quiet footer note */}
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          {viewMode === 'anual'
            ? 'Cálculo anual: (T1 + T2 + T3) ÷ 3. Cuando aún faltan trimestres, se muestra el promedio provisional de los trimestres con notas.'
            : `Consolidado del Trimestre ${trimestreActual} según escala oficial MEDUCA (1.0 – 5.0).`}
        </span>
        <span>Nota mínima aprobatoria: 3.0</span>
      </div>
    </div>
  );
}
