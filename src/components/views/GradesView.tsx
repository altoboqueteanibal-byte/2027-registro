import React, { useState, useRef } from 'react';
import { Plus, Trash2, Download, Search, X, FileSpreadsheet } from 'lucide-react';
import {
  Student,
  SubjectKey,
  MATERIAS,
  MATERIAS_LIST,
  getInitials,
  getAvatarColor,
  getGradeCellStyle,
  formatShortDate,
  downloadCSV,
} from '../../types';

interface EvaluationItem {
  key: string;
  nombre: string;
  fecha: string;
  num: number;
}

interface GradesViewProps {
  estudiantes: Student[];
  trimestreActual: number;
  materiaActual: SubjectKey;
  onChangeMateria: (m: SubjectKey) => void;
  getActividades: (trim: number, materia: SubjectKey) => EvaluationItem[];
  notasData: Record<string, number>;
  onSaveGrade: (estIdx: number, evalKey: string, valStr: string) => void;
  onCreateEvaluation: (nombre: string, materia: SubjectKey, fecha: string) => boolean;
  onDeleteEvaluation: (key: string) => void;
  onOpenStudent: (idx: number) => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function GradesView({
  estudiantes,
  trimestreActual,
  materiaActual,
  onChangeMateria,
  getActividades,
  notasData,
  onSaveGrade,
  onCreateEvaluation,
  onDeleteEvaluation,
  onOpenStudent,
  onNotify,
}: GradesViewProps) {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [evalNombre, setEvalNombre] = useState('');
  const [evalFecha, setEvalFecha] = useState(() => new Date().toISOString().split('T')[0]);
  const [evalMateria, setEvalMateria] = useState<SubjectKey>(materiaActual);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const actividades = getActividades(trimestreActual, materiaActual);
  const subjectMeta = MATERIAS[materiaActual];

  const filteredStudents = estudiantes
    .map((est, originalIndex) => ({ est, originalIndex }))
    .filter(({ est }) =>
      est.nombre.toLowerCase().includes(search.trim().toLowerCase())
    );

  const openModal = () => {
    setEvalMateria(materiaActual);
    setEvalNombre('');
    setEvalFecha(new Date().toISOString().split('T')[0]);
    setShowAddModal(true);
  };

  const handleSubmitEval = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onCreateEvaluation(evalNombre, evalMateria, evalFecha);
    if (ok) {
      setShowAddModal(false);
      setEvalNombre('');
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowPos: number,
    colIdx: number
  ) => {
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = inputRefs.current[`${rowPos + 1}_${colIdx}`];
      next?.focus();
      next?.select();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = inputRefs.current[`${rowPos - 1}_${colIdx}`];
      prev?.focus();
      prev?.select();
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'N°',
      'Estudiante',
      ...actividades.map((a) => `${a.nombre}${a.fecha ? ` (${a.fecha})` : ''}`),
      'Promedio',
    ];
    const rows = estudiantes.map((est, idx) => {
      let sum = 0;
      let count = 0;
      const scores = actividades.map((a) => {
        const val = notasData[`${idx}_${a.key}`];
        if (typeof val === 'number' && !isNaN(val)) {
          sum += val;
          count++;
          return val.toFixed(1);
        }
        return '';
      });
      return [idx + 1, est.nombre, ...scores, count > 0 ? (sum / count).toFixed(2) : ''];
    });
    downloadCSV(
      `notas_${subjectMeta.nombre.toLowerCase().replace(/\s+/g, '_')}_T${trimestreActual}.csv`,
      headers,
      rows
    );
    onNotify('Calificaciones exportadas a CSV');
  };

  // Column averages
  const colAverages = actividades.map((act) => {
    let sum = 0;
    let count = 0;
    estudiantes.forEach((_, idx) => {
      const v = notasData[`${idx}_${act.key}`];
      if (typeof v === 'number' && !isNaN(v)) {
        sum += v;
        count++;
      }
    });
    return count > 0 ? sum / count : null;
  });

  // Group average for active subject
  const studentAverages = estudiantes.map((_, idx) => {
    let sum = 0;
    let count = 0;
    actividades.forEach((act) => {
      const v = notasData[`${idx}_${act.key}`];
      if (typeof v === 'number' && !isNaN(v)) {
        sum += v;
        count++;
      }
    });
    return count > 0 ? sum / count : null;
  });
  const validAvgs = studentAverages.filter((v): v is number => v !== null);
  const groupSubjectAvg =
    validAvgs.length > 0
      ? validAvgs.reduce((a, b) => a + b, 0) / validAvgs.length
      : null;

  return (
    <div className="space-y-4">
      {/* Subject segmented bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar no-print">
        {MATERIAS_LIST.map((m) => {
          const meta = MATERIAS[m];
          const isActive = materiaActual === m;
          const count = getActividades(trimestreActual, m).length;
          return (
            <button
              key={m}
              type="button"
              onClick={() => onChangeMateria(m)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                isActive
                  ? 'bg-white text-slate-900 border-slate-300 shadow-xs'
                  : 'bg-transparent text-slate-600 border-transparent hover:bg-white/70 hover:text-slate-900'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: meta.dotColor }}
              />
              <span>{meta.nombre}</span>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Gradebook Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar estudiante..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
              />
            </div>
            <div className="hidden md:flex items-center gap-3 text-xs text-slate-500">
              <span>Escala 1.0 – 5.0</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Promedio grupo:{' '}
                <strong className="font-mono text-slate-800">
                  {groupSubjectAvg !== null ? groupSubjectAvg.toFixed(2) : '—'}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>
            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0D8A8F] hover:bg-[#096F73] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva evaluación</span>
            </button>
          </div>
        </div>

        {/* Gradebook Grid */}
        {actividades.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <div
              className={`w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center ${subjectMeta.softBg} ${subjectMeta.textColor}`}
            >
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-900">
              Sin evaluaciones en {subjectMeta.nombre}
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Crea tu primera columna de evaluación para el Trimestre {trimestreActual} y comienza a calificar directamente en la cuadrícula.
            </p>
            <button
              type="button"
              onClick={openModal}
              className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0D8A8F] hover:bg-[#096F73] rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Crear primera evaluación</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className="sticky left-0 z-20 bg-slate-50 border-b border-r border-slate-200 px-3 py-3 text-center text-xs font-semibold text-slate-500 w-12">
                    #
                  </th>
                  <th className="sticky left-12 z-20 bg-slate-50 border-b border-r border-slate-200 px-4 py-3 text-left text-xs font-semibold text-slate-600 min-w-[220px]">
                    Estudiante
                  </th>
                  {actividades.map((act) => (
                    <th
                      key={act.key}
                      className="border-b border-r border-slate-200 bg-white px-2.5 pt-0 pb-2.5 align-top min-w-[116px] group"
                    >
                      <div
                        className="h-1.5 -mx-2.5 mb-2"
                        style={{ backgroundColor: subjectMeta.dotColor }}
                      />
                      <div className="flex items-start justify-between gap-1">
                        <div className="text-left min-w-0">
                          <div
                            className="text-xs font-semibold text-slate-900 truncate max-w-[90px]"
                            title={act.nombre}
                          >
                            {act.nombre}
                          </div>
                          <div className="text-[11px] font-normal text-slate-400 font-mono tabular-nums mt-0.5">
                            {act.fecha ? formatShortDate(act.fecha) : 'Sin fecha'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteEvaluation(act.key)}
                          className="p-1 text-slate-300 hover:text-rose-600 rounded transition-colors no-print shrink-0"
                          title="Eliminar evaluación"
                          aria-label={`Eliminar ${act.nombre}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                  {/* Quick add column button inside header */}
                  <th className="border-b border-r border-slate-200 bg-slate-50/70 px-2 py-2 w-12 no-print">
                    <button
                      type="button"
                      onClick={openModal}
                      title="Agregar columna de evaluación"
                      className="w-8 h-8 rounded-lg border border-dashed border-slate-300 text-slate-500 hover:border-[#0D8A8F] hover:text-[#0D8A8F] hover:bg-teal-50/60 flex items-center justify-center mx-auto transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </th>
                  <th className="border-b border-slate-200 bg-slate-50 px-3 py-3 text-center text-xs font-semibold text-slate-700 min-w-[96px]">
                    Promedio
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map(({ est, originalIndex }, rowPos) => {
                  const avg = studentAverages[originalIndex];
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
                      {actividades.map((act, colIdx) => {
                        const rawVal = notasData[`${originalIndex}_${act.key}`];
                        const hasVal = typeof rawVal === 'number' && !isNaN(rawVal);
                        return (
                          <td
                            key={act.key}
                            className="border-r border-slate-100 px-2 py-1.5 text-center"
                          >
                            <input
                              ref={(el) => {
                                inputRefs.current[`${rowPos}_${colIdx}`] = el;
                              }}
                              type="number"
                              step="0.1"
                              min="1"
                              max="5"
                              placeholder="—"
                              value={hasVal ? rawVal : ''}
                              onChange={(e) =>
                                onSaveGrade(originalIndex, act.key, e.target.value)
                              }
                              onKeyDown={(e) => handleKeyDown(e, rowPos, colIdx)}
                              className={`w-16 h-8 text-center font-mono font-semibold text-sm rounded-lg border tabular-nums transition-colors focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/35 focus:border-[#0D8A8F] ${getGradeCellStyle(
                                hasVal ? rawVal : null
                              )}`}
                            />
                          </td>
                        );
                      })}
                      <td className="border-r border-slate-100 bg-slate-50/30 no-print" />
                      <td className="px-3 py-1.5 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-16 h-8 rounded-lg border font-mono font-bold text-sm tabular-nums ${getGradeCellStyle(
                            avg
                          )}`}
                        >
                          {avg !== null ? avg.toFixed(2) : '—'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Group average summary footer */}
              <tfoot>
                <tr className="bg-slate-50 border-t border-slate-200">
                  <td className="sticky left-0 z-10 bg-slate-50 border-r border-slate-200 px-3 py-2.5" />
                  <td className="sticky left-12 z-10 bg-slate-50 border-r border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600">
                    Promedio del grupo
                  </td>
                  {colAverages.map((avg, idx) => (
                    <td
                      key={idx}
                      className="border-r border-slate-200 px-2 py-2.5 text-center font-mono text-xs font-semibold text-slate-700 tabular-nums"
                    >
                      {avg !== null ? avg.toFixed(2) : '—'}
                    </td>
                  ))}
                  <td className="border-r border-slate-200 no-print" />
                  <td className="px-3 py-2.5 text-center font-mono text-xs font-bold text-[#0D8A8F] tabular-nums">
                    {groupSubjectAvg !== null ? groupSubjectAvg.toFixed(2) : '—'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Quiet color scale legend */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-200 border border-emerald-300" />
              4.5 – 5.0 Excelente
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-200 border border-sky-300" />
              4.0 – 4.4 Bueno
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-200 border border-amber-300" />
              3.0 – 3.9 Regular (Mín. aprobatoria 3.0)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-200 border border-rose-300" />
              1.0 – 2.9 Reprobado
            </span>
          </div>
          <span className="hidden sm:inline no-print">
            Usa Enter o las flechas para bajar rápido entre estudiantes
          </span>
        </div>
      </div>

      {/* Add Evaluation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={() => setShowAddModal(false)}
          />
          <form
            onSubmit={handleSubmitEval}
            className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900">
                Nueva evaluación · Trimestre {trimestreActual}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nombre de la evaluación
              </label>
              <input
                type="text"
                autoFocus
                placeholder="Ej. Prueba parcial #1, Taller en grupo..."
                value={evalNombre}
                onChange={(e) => setEvalNombre(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Asignatura
                </label>
                <select
                  value={evalMateria}
                  onChange={(e) => setEvalMateria(e.target.value as SubjectKey)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                >
                  {MATERIAS_LIST.map((m) => (
                    <option key={m} value={m}>
                      {MATERIAS[m].nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Fecha
                </label>
                <input
                  type="date"
                  value={evalFecha}
                  onChange={(e) => setEvalFecha(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0D8A8F] hover:bg-[#096F73] rounded-lg"
              >
                Crear columna
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
