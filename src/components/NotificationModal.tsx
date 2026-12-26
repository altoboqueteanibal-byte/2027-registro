import React, { useState, useEffect } from 'react';
import {
  X,
  MessageCircle,
  Printer,
  Copy,
  Check,
  FileText,
  ExternalLink,
} from 'lucide-react';
import {
  InstitutionInfo,
  StudentAlert,
  FollowUpRecord,
  FollowUpStatus,
  buildParentNotificationMessage,
  formatPanamaWhatsAppNumber,
} from '../types';

interface NotificationModalProps {
  alert: StudentAlert | null;
  institution: InstitutionInfo;
  trimestreActual: number;
  record: FollowUpRecord;
  initialMode?: 'whatsapp' | 'escrita';
  onClose: () => void;
  onSaveRecord: (next: FollowUpRecord) => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function NotificationModal({
  alert,
  institution,
  trimestreActual,
  record,
  initialMode = 'whatsapp',
  onClose,
  onSaveRecord,
  onNotify,
}: NotificationModalProps) {
  const [mode, setMode] = useState<'whatsapp' | 'escrita'>(initialMode);
  const [meetingDate, setMeetingDate] = useState(record.meetingDate || '');
  const [meetingTime, setMeetingTime] = useState(record.meetingTime || '08:00');
  const [notes, setNotes] = useState(record.notes || '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setMeetingDate(record.meetingDate || '');
    setMeetingTime(record.meetingTime || '08:00');
    setNotes(record.notes || '');
    setCopied(false);
  }, [alert?.estIdx, initialMode, record.meetingDate, record.meetingTime, record.notes]);

  useEffect(() => {
    if (!alert) return;
    document.body.classList.add('printing-notification-mode');
    return () => {
      document.body.classList.remove('printing-notification-mode');
    };
  }, [alert]);

  if (!alert) return null;

  const { student, lowItems } = alert;
  const waPhone = formatPanamaWhatsAppNumber(student.telefono);
  const message = buildParentNotificationMessage({
    institution,
    student,
    trimestre: trimestreActual,
    lowItems,
    meetingDate,
    meetingTime,
    notes,
  });
  const waHref = waPhone
    ? `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  const todayFormatted = new Date().toLocaleDateString('es-PA', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const persistMeta = (overrideStatus?: FollowUpStatus, channel?: 'whatsapp' | 'escrita') => {
    onSaveRecord({
      status: overrideStatus ?? record.status,
      lastChannel: channel ?? record.lastChannel,
      lastDate: channel ? new Date().toISOString().split('T')[0] : record.lastDate,
      meetingDate,
      meetingTime,
      notes,
    });
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      onNotify('Mensaje copiado al portapapeles');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('No se pudo copiar el mensaje', 'error');
    }
  };

  const handlePrintLetter = () => {
    persistMeta(record.status === 'pendiente' ? 'notificado' : record.status, 'escrita');
    document.body.classList.add('printing-notification-active');
    window.print();
    window.setTimeout(() => {
      document.body.classList.remove('printing-notification-active');
    }, 300);
  };

  const handleMarkNotified = (channel: 'whatsapp' | 'escrita') => {
    persistMeta('notificado', channel);
    onNotify(`Seguimiento de ${student.nombre} marcado como notificado`);
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 notification-modal-root">
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px] no-print"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-3xl max-h-[92vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden notification-modal-card"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0 no-print">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base text-slate-900 truncate">
              Notificar al acudiente · {student.nombre}
            </h2>
            <div className="text-xs text-slate-500 mt-0.5 truncate">
              Acudiente: {student.acudiente || 'No registrado'} · Tel:{' '}
              {student.telefono || 'Sin teléfono'} · Trimestre {trimestreActual}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Cerrar notificación"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode selector & Citation settings */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 space-y-3 shrink-0 no-print">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('whatsapp')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'whatsapp'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('escrita')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'escrita'
                    ? 'bg-white text-[#0D8A8F] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Notificación escrita</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label className="text-slate-600 font-medium whitespace-nowrap">
                Citación:
              </label>
              <input
                type="date"
                value={meetingDate}
                onChange={(e) => {
                  setMeetingDate(e.target.value);
                  onSaveRecord({
                    ...record,
                    meetingDate: e.target.value,
                    meetingTime,
                    notes,
                  });
                }}
                className="px-2 py-1 text-xs font-mono bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#0D8A8F]"
              />
              <input
                type="time"
                value={meetingTime}
                onChange={(e) => {
                  setMeetingTime(e.target.value);
                  onSaveRecord({
                    ...record,
                    meetingDate,
                    meetingTime: e.target.value,
                    notes,
                  });
                }}
                className="px-2 py-1 text-xs font-mono bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#0D8A8F]"
              />
            </div>
          </div>

          <div>
            <input
              type="text"
              placeholder="Observaciones o acuerdos sugeridos (ej. repasar tablas de multiplicar, traer cuaderno firmado)..."
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                onSaveRecord({
                  ...record,
                  meetingDate,
                  meetingTime,
                  notes: e.target.value,
                });
              }}
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/20 focus:border-[#0D8A8F]"
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 notification-modal-body">
          {mode === 'whatsapp' ? (
            <div className="space-y-4">
              {!waPhone && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  Este estudiante no tiene teléfono registrado. Puedes copiar el mensaje o abrir WhatsApp para elegir el contacto manualmente.
                </div>
              )}

              <div>
                <div className="text-xs font-medium text-slate-500 mb-2">
                  Vista previa del mensaje para WhatsApp
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed font-sans">
                  {message}
                </div>
              </div>
            </div>
          ) : (
            /* Printable official MEDUCA written notice */
            <article className="bg-white text-slate-900 space-y-5 text-sm leading-relaxed official-notice-sheet">
              {/* Official header */}
              <div className="text-center border-b-2 border-slate-800 pb-3">
                <div className="text-xs font-semibold tracking-wide">
                  {institution.republica}
                </div>
                <div className="text-xs font-medium">{institution.ministerio}</div>
                <div className="text-[11px] text-slate-600">
                  {institution.direccionRegional} · Región {institution.regionEscolar} · Distrito de{' '}
                  {institution.distrito}
                </div>
                <h3 className="font-display font-bold text-lg mt-2 text-slate-950">
                  {institution.colegio}
                </h3>
                <div className="text-xs font-semibold text-slate-700 mt-1">
                  NOTIFICACIÓN ESCRITA DE SEGUIMIENTO ACADÉMICO Y CITACIÓN A ACUDIENTE
                </div>
              </div>

              {/* Meta fields */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
                <div>
                  <strong>Fecha de emisión:</strong> {todayFormatted}
                </div>
                <div>
                  <strong>Año lectivo:</strong> {institution.anioLectivo}
                </div>
                <div>
                  <strong>Estudiante:</strong> {student.nombre}
                </div>
                <div>
                  <strong>Grado / Turno:</strong> {institution.grado} · {institution.turno}
                </div>
                <div>
                  <strong>Acudiente:</strong> {student.acudiente || '_________________________'}
                </div>
                <div>
                  <strong>Trimestre:</strong> Trimestre {trimestreActual}
                </div>
              </div>

              {/* Formal prose */}
              <p className="text-xs leading-relaxed text-justify">
                Respetado(a) padre de familia o acudiente: de acuerdo con los lineamientos de
                evaluación del Ministerio de Educación de Panamá (escala oficial de 1.0 a 5.0,
                siendo <strong>3.0 la nota mínima aprobatoria</strong>), le notificamos con el
                debido respeto que el estudiante presenta calificaciones que requieren apoyo y
                seguimiento oportuno en las siguientes áreas:
              </p>

              {/* Failing grades table */}
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-3 py-2 text-left">Asignatura</th>
                    <th className="border border-slate-300 px-3 py-2 text-left">Detalle / Evaluación</th>
                    <th className="border border-slate-300 px-3 py-2 text-center w-20">Fecha</th>
                    <th className="border border-slate-300 px-3 py-2 text-center w-20">Nota</th>
                    <th className="border border-slate-300 px-3 py-2 text-center w-28">Condición</th>
                  </tr>
                </thead>
                <tbody>
                  {lowItems.map((item, i) => (
                    <tr key={i}>
                      <td className="border border-slate-300 px-3 py-2 font-semibold">
                        {item.materiaNombre}
                      </td>
                      <td className="border border-slate-300 px-3 py-2">
                        {item.tipo === 'promedio' ? 'Promedio trimestral' : item.label}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono tabular-nums">
                        {item.fecha || '—'}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono font-bold text-rose-700 tabular-nums">
                        {item.tipo === 'promedio' ? item.nota.toFixed(2) : item.nota.toFixed(1)}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-center">
                        Requiere apoyo
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Observations and citation */}
              <div className="space-y-2 text-xs">
                <div className="p-3 border border-slate-300 rounded-md min-h-[56px]">
                  <div className="font-semibold mb-1">
                    Observaciones y plan de apoyo sugerido:
                  </div>
                  <div className="text-slate-700">
                    {notes.trim() ||
                      'Se solicita acompañamiento diario en casa, revisión de cuadernos y práctica de los temas evaluados para fortalecer el aprendizaje del estudiante.'}
                  </div>
                </div>
                <div className="text-xs">
                  <strong>Fecha de citación / atención:</strong>{' '}
                  {meetingDate || '____ / ____ / ______'}{' '}
                  <strong className="ml-4">Hora:</strong>{' '}
                  {meetingTime || '____:____'}
                </div>
              </div>

              {/* Official signatures */}
              <div className="pt-8 grid grid-cols-3 gap-6 text-center text-[11px]">
                <div>
                  <div className="border-t border-slate-800 pt-1.5 font-semibold">
                    {institution.docenteNombre || 'Docente Titular'}
                  </div>
                  <div className="text-slate-600">Docente Titular</div>
                </div>
                <div>
                  <div className="border-t border-slate-800 pt-1.5 font-semibold">
                    Acudiente
                  </div>
                  <div className="text-slate-600">Enterado(a) y firma</div>
                </div>
                <div>
                  <div className="border-t border-slate-800 pt-1.5 font-semibold">
                    Dirección
                  </div>
                  <div className="text-slate-600">Visto Bueno</div>
                </div>
              </div>

              {/* Tear-off confirmation slip (Comprobante de recibido) */}
              <div className="pt-4 mt-6 border-t border-dashed border-slate-400 text-[11px] space-y-2">
                <div className="font-semibold text-slate-700">
                  Comprobante de recibido (devolver firmado al docente)
                </div>
                <p>
                  Yo, ____________________________________, acudiente del estudiante{' '}
                  <strong>{student.nombre}</strong> (Grado {institution.grado}), confirmo haber
                  recibido la notificación escrita de seguimiento académico del Trimestre{' '}
                  {trimestreActual} emitida el {todayFormatted}.
                </p>
                <div className="pt-4 flex justify-between gap-8">
                  <span className="flex-1 border-t border-slate-600 pt-1 text-center">
                    Firma del acudiente
                  </span>
                  <span className="w-40 border-t border-slate-600 pt-1 text-center">
                    Fecha
                  </span>
                </div>
              </div>
            </article>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0 no-print">
          <button
            type="button"
            onClick={() => handleMarkNotified(mode)}
            className="text-xs font-semibold text-[#0D8A8F] hover:text-[#096F73] transition-colors whitespace-nowrap"
          >
            Marcar como notificado
          </button>

          <div className="flex items-center gap-2">
            {mode === 'whatsapp' ? (
              <>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar mensaje</span>
                    </>
                  )}
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    persistMeta(
                      record.status === 'pendiente' ? 'notificado' : record.status,
                      'whatsapp'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir en WhatsApp</span>
                </a>
              </>
            ) : (
              <button
                type="button"
                onClick={handlePrintLetter}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D8A8F] hover:bg-[#096F73] rounded-lg transition-colors whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir notificación</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
