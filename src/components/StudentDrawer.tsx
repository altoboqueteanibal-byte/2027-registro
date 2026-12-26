import React, { useState } from 'react';
import { X, Trash2, Phone, MapPin, User, Calendar, GraduationCap, MessageCircle, FileText } from 'lucide-react';
import {
  Student,
  SubjectKey,
  StudentAlert,
  MATERIAS,
  MATERIAS_LIST,
  CAMPOS_HABITOS,
  calcularEdadActual,
  getInitials,
  getAvatarColor,
  getGradeCellStyle,
  getGradeLabel,
  getDiagnosisStyle,
  getApprovalStatus,
} from '../types';

interface StudentDrawerProps {
  student: Student | null;
  studentIndex: number | null;
  studentAlert: StudentAlert | null;
  anioLectivo: string;
  trimestreActual: number;
  onClose: () => void;
  onUpdate: (idx: number, field: keyof Student, value: string) => void;
  onDelete: (idx: number) => void;
  onOpenNotification: (alert: StudentAlert, mode: 'whatsapp' | 'escrita') => void;
  getSubjectAverage: (estIdx: number, materia: SubjectKey, trim?: number) => number | null;
  getAttendanceStats: (estIdx: number) => {
    ausencias: number;
    tardanzas: number;
    justificados: number;
    porcentajeAsistencia: string;
  };
  getHabitsDiagnosis: (estIdx: number) => string;
  getHabitsScore: (estIdx: number) => number;
}

export default function StudentDrawer({
  student,
  studentIndex,
  studentAlert,
  anioLectivo,
  trimestreActual,
  onClose,
  onUpdate,
  onDelete,
  onOpenNotification,
  getSubjectAverage,
  getAttendanceStats,
  getHabitsDiagnosis,
  getHabitsScore,
}: StudentDrawerProps) {
  const [section, setSection] = useState<'resumen' | 'datos'>('resumen');

  if (!student || studentIndex === null) return null;

  const attendance = getAttendanceStats(studentIndex);
  const habitsDiag = getHabitsDiagnosis(studentIndex);
  const habitsScore = getHabitsScore(studentIndex);

  const maxHabitsScore = CAMPOS_HABITOS.length * 3;

  let sum = 0;
  let count = 0;
  let annualSum = 0;
  let annualCount = 0;
  const subjectRows = MATERIAS_LIST.map((m) => {
    const avg = getSubjectAverage(studentIndex, m, trimestreActual);
    if (avg !== null) {
      sum += avg;
      count++;
    }
    const t1 = getSubjectAverage(studentIndex, m, 1);
    const t2 = getSubjectAverage(studentIndex, m, 2);
    const t3 = getSubjectAverage(studentIndex, m, 3);
    const recorded = [t1, t2, t3].filter((v): v is number => v !== null);
    const finalAvg =
      recorded.length > 0
        ? recorded.reduce((a, b) => a + b, 0) / recorded.length
        : null;
    if (finalAvg !== null) {
      annualSum += finalAvg;
      annualCount++;
    }
    return { key: m, meta: MATERIAS[m], avg, finalAvg };
  });
  const overallAvg = count > 0 ? sum / count : null;
  const overallAnnual = annualCount > 0 ? annualSum / annualCount : null;
  const annualStatus = getApprovalStatus(overallAnnual);

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div
        className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-md bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center font-display font-bold text-base shrink-0 ${getAvatarColor(
                studentIndex
              )}`}
            >
              {getInitials(student.nombre)}
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg text-slate-900 truncate">
                {student.nombre || 'Sin nombre'}
              </h2>
              <div className="text-xs text-slate-500 mt-0.5 tabular-nums flex items-center gap-1.5 flex-wrap">
                <span>N° {studentIndex + 1}</span>
                <span aria-hidden="true">·</span>
                <span>{student.genero}</span>
                <span aria-hidden="true">·</span>
                <span>{student.condicionAlumno}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Cerrar ficha"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-6 pt-3 pb-3 border-b border-slate-100 shrink-0">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSection('resumen')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                section === 'resumen'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Resumen académico
            </button>
            <button
              type="button"
              onClick={() => setSection('datos')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                section === 'datos'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ficha personal
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {section === 'resumen' ? (
            <>
              {/* Low grade alert quick actions */}
              {studentAlert && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3">
                  <div className="text-xs font-semibold text-rose-800">
                    Alerta MEDUCA · {studentAlert.lowItems.length} registro(s) menor a 3.0 en T{trimestreActual}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenNotification(studentAlert, 'whatsapp')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenNotification(studentAlert, 'escrita')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-rose-200 hover:bg-rose-100/60 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#0D8A8F]" />
                      <span>Notif. escrita</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Key metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] text-slate-500">Promedio anual</div>
                  <div className="mt-1 font-mono font-bold text-xl text-slate-900 tabular-nums">
                    {overallAnnual !== null ? overallAnnual.toFixed(2) : '—'}
                  </div>
                  <div className="mt-0.5 text-[10px] font-semibold text-slate-500">
                    {annualStatus.label}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] text-slate-500">Asistencia</div>
                  <div className="mt-1 font-mono font-bold text-xl text-slate-900 tabular-nums">
                    {attendance.porcentajeAsistencia}%
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-500 tabular-nums">
                    T{trimestreActual}: {overallAvg !== null ? overallAvg.toFixed(2) : '—'}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] text-slate-500">Hábitos</div>
                  <div className="mt-1 font-mono font-bold text-xl text-slate-900 tabular-nums">
                    {habitsScore}/{maxHabitsScore}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-500 truncate">
                    {habitsDiag}
                  </div>
                </div>
              </div>

              {/* Grades by subject */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-2.5">
                  Calificaciones (T{trimestreActual} / Final anual)
                </h3>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {subjectRows.map(({ key, meta, avg, finalAvg }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between px-4 py-2.5 bg-white"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: meta.dotColor }}
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-800 truncate">
                            {meta.nombre}
                          </div>
                          <div className="text-[11px] text-slate-400 tabular-nums">
                            {getGradeLabel(avg)} · Final: {finalAvg !== null ? finalAvg.toFixed(2) : '—'}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`font-mono font-bold text-xs px-2.5 py-1 rounded-md border tabular-nums min-w-[52px] text-center shrink-0 ${getGradeCellStyle(
                          avg
                        )}`}
                      >
                        {avg !== null ? avg.toFixed(2) : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Attendance & Habits detail */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                  <div className="text-xs font-semibold text-slate-500">
                    Incidencias de asistencia
                  </div>
                  <div className="flex justify-between text-xs text-slate-700">
                    <span>Ausencias</span>
                    <span className="font-mono font-semibold text-rose-700 tabular-nums">
                      {attendance.ausencias}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-700">
                    <span>Tardanzas</span>
                    <span className="font-mono font-semibold text-amber-700 tabular-nums">
                      {attendance.tardanzas}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-700">
                    <span>Justificados</span>
                    <span className="font-mono font-semibold text-sky-700 tabular-nums">
                      {attendance.justificados}
                    </span>
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
                  <div className="text-xs font-semibold text-slate-500">
                    Evaluación de hábitos
                  </div>
                  <div className="mt-2">
                    <span
                      className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-md border ${getDiagnosisStyle(
                        habitsDiag
                      )}`}
                    >
                      {habitsDiag}
                    </span>
                    <div className="text-[11px] text-slate-500 mt-2 tabular-nums">
                      Puntaje total: {habitsScore} de {maxHabitsScore} pts
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick contact card */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5 text-sm">
                <div className="text-xs font-semibold text-slate-500">
                  Contacto del acudiente
                </div>
                <div className="flex items-center gap-2.5 text-slate-800">
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-medium truncate">
                    {student.acudiente || 'No registrado'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-mono tabular-nums">
                    {student.telefono || 'Sin teléfono'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{student.direccion || 'Sin dirección'}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="tabular-nums">
                    {student.fechaNac
                      ? `${student.fechaNac} (${calcularEdadActual(student.fechaNac) || '—'} años)`
                      : 'Sin fecha de nacimiento'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {student.escuelaProcedencia || 'Sin escuela de procedencia'}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nombre completo
                </label>
                <input
                  type="text"
                  value={student.nombre}
                  onChange={(e) => onUpdate(studentIndex, 'nombre', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Género
                  </label>
                  <select
                    value={student.genero}
                    onChange={(e) =>
                      onUpdate(studentIndex, 'genero', e.target.value)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                  >
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Condición
                  </label>
                  <select
                    value={student.condicionAlumno}
                    onChange={(e) =>
                      onUpdate(studentIndex, 'condicionAlumno', e.target.value)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                  >
                    <option value="Nuevo">Nuevo</option>
                    <option value="Repitente">Repitente</option>
                    <option value="Trasladado">Trasladado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Cédula
                  </label>
                  <input
                    type="text"
                    value={student.cedula}
                    onChange={(e) => onUpdate(studentIndex, 'cedula', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Fecha de nacimiento
                  </label>
                  <input
                    type="date"
                    value={student.fechaNac}
                    onChange={(e) => onUpdate(studentIndex, 'fechaNac', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Edad actual
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={calcularEdadActual(student.fechaNac) || '—'}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg bg-slate-50 text-slate-600 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Edad al 31 mar {anioLectivo}
                  </label>
                  <input
                    type="number"
                    value={student.edad31Marzo}
                    onChange={(e) => onUpdate(studentIndex, 'edad31Marzo', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Escuela de procedencia
                </label>
                <input
                  type="text"
                  value={student.escuelaProcedencia}
                  onChange={(e) =>
                    onUpdate(studentIndex, 'escuelaProcedencia', e.target.value)
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nombre del acudiente
                  </label>
                  <input
                    type="text"
                    value={student.acudiente}
                    onChange={(e) => onUpdate(studentIndex, 'acudiente', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Profesión u oficio
                    </label>
                    <input
                      type="text"
                      value={student.profesionOficio}
                      onChange={(e) =>
                        onUpdate(studentIndex, 'profesionOficio', e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Teléfono
                    </label>
                    <input
                      type="text"
                      value={student.telefono}
                      onChange={(e) => onUpdate(studentIndex, 'telefono', e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Dirección
                  </label>
                  <input
                    type="text"
                    value={student.direccion}
                    onChange={(e) => onUpdate(studentIndex, 'direccion', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0 bg-slate-50/70">
          <button
            type="button"
            onClick={() => onDelete(studentIndex)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Eliminar alumno</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0D8A8F] hover:bg-[#096F73] rounded-lg transition-colors whitespace-nowrap"
          >
            Listo
          </button>
        </div>
      </aside>
    </div>
  );
}
