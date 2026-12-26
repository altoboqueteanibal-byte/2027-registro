import React, { useState } from 'react';
import {
  MessageCircle,
  FileText,
  Download,
  CheckCircle2,
  Phone,
  User,
} from 'lucide-react';
import {
  StudentAlert,
  FollowUpRecord,
  FollowUpStatus,
  getInitials,
  getAvatarColor,
  getFollowUpStatusMeta,
  downloadCSV,
} from '../../types';

interface FollowUpViewProps {
  alerts: StudentAlert[];
  trimestreActual: number;
  seguimientoData: Record<string, FollowUpRecord>;
  onUpdateRecord: (key: string, next: FollowUpRecord) => void;
  onOpenNotification: (alert: StudentAlert, mode: 'whatsapp' | 'escrita') => void;
  onOpenStudent: (idx: number) => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function FollowUpView({
  alerts,
  trimestreActual,
  seguimientoData,
  onUpdateRecord,
  onOpenNotification,
  onOpenStudent,
  onNotify,
}: FollowUpViewProps) {
  const [filter, setFilter] = useState<'todos' | FollowUpStatus>('todos');

  const getRecord = (estIdx: number): FollowUpRecord => {
    const key = `T${trimestreActual}_${estIdx}`;
    return seguimientoData[key] || { status: 'pendiente' };
  };

  const filtered = alerts.filter((a) => {
    if (filter === 'todos') return true;
    return getRecord(a.estIdx).status === filter;
  });

  const handleExportCSV = () => {
    const headers = [
      'N°',
      'Estudiante',
      'Acudiente',
      'Teléfono',
      'Notas menores a 3.0',
      'Estado seguimiento',
      'Último canal',
      'Fecha citación',
      'Observaciones',
    ];
    const rows = alerts.map((a) => {
      const rec = getRecord(a.estIdx);
      const itemsText = a.lowItems
        .map((i) =>
          i.tipo === 'promedio'
            ? `${i.materiaNombre} (Prom. ${i.nota.toFixed(2)})`
            : `${i.materiaNombre} - ${i.label}: ${i.nota.toFixed(1)}`
        )
        .join('; ');
      return [
        a.estIdx + 1,
        a.student.nombre,
        a.student.acudiente,
        a.student.telefono,
        itemsText,
        getFollowUpStatusMeta(rec.status).label,
        rec.lastChannel || '',
        rec.meetingDate || '',
        rec.notes || '',
      ];
    });
    downloadCSV(`seguimiento_trimestre_${trimestreActual}.csv`, headers, rows);
    onNotify('Reporte de seguimiento exportado a CSV');
  };

  if (alerts.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl py-16 px-6 text-center">
        <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="font-display font-bold text-base text-slate-900">
          Sin alertas en el Trimestre {trimestreActual}
        </h3>
        <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
          Ningún estudiante presenta calificaciones menores a 3.0 en este trimestre. Cuando se registre una nota por debajo de la mínima aprobatoria MEDUCA, aparecerá automáticamente aquí para su seguimiento.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'todos', label: 'Todos' },
                { id: 'pendiente', label: 'Pendientes' },
                { id: 'notificado', label: 'Notificados' },
                { id: 'seguimiento', label: 'En seguimiento' },
                { id: 'atendido', label: 'Atendidos' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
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

        {/* List */}
        {filtered.length === 0 ? (
          <div className="py-12 px-6 text-center text-sm text-slate-500">
            No hay estudiantes en este estado de seguimiento.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((alert) => {
              const recKey = `T${trimestreActual}_${alert.estIdx}`;
              const rec = getRecord(alert.estIdx);
              const statusMeta = getFollowUpStatusMeta(rec.status);

              return (
                <div
                  key={alert.estIdx}
                  className="p-5 hover:bg-slate-50/50 transition-colors space-y-3.5"
                >
                  {/* Top row */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenStudent(alert.estIdx)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0 ${getAvatarColor(
                          alert.estIdx
                        )}`}
                      >
                        {getInitials(alert.student.nombre)}
                      </button>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onOpenStudent(alert.estIdx)}
                          className="font-display font-bold text-sm text-slate-900 hover:text-[#0D8A8F] transition-colors text-left"
                        >
                          {alert.student.nombre}
                        </button>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            {alert.student.acudiente || 'Acudiente no registrado'}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {alert.student.telefono || 'Sin teléfono'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status & actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
                      <select
                        value={rec.status}
                        onChange={(e) =>
                          onUpdateRecord(recKey, {
                            ...rec,
                            status: e.target.value as FollowUpStatus,
                          })
                        }
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 ${statusMeta.className}`}
                        aria-label="Estado de seguimiento"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="notificado">Notificado</option>
                        <option value="seguimiento">En seguimiento</option>
                        <option value="atendido">Atendido</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onOpenNotification(alert, 'whatsapp')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenNotification(alert, 'escrita')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#0D8A8F]" />
                        <span>Escrita</span>
                      </button>
                    </div>
                  </div>

                  {/* Low grades detail */}
                  <div className="pl-0 sm:pl-[52px] space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {alert.lowItems.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-rose-50/70 border border-rose-200/80 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 truncate">
                              {item.materiaNombre}
                            </div>
                            <div className="text-[11px] text-slate-600 truncate">
                              {item.tipo === 'promedio'
                                ? 'Promedio trimestral'
                                : `${item.label}${item.fecha ? ` · ${item.fecha}` : ''}`}
                            </div>
                          </div>
                          <span className="font-mono font-bold text-rose-700 tabular-nums shrink-0">
                            {item.tipo === 'promedio'
                              ? item.nota.toFixed(2)
                              : item.nota.toFixed(1)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {(rec.lastDate || rec.meetingDate || rec.notes) && (
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                        {rec.lastDate && (
                          <span>
                            Último aviso:{' '}
                            <strong className="text-slate-700">
                              {rec.lastChannel === 'whatsapp'
                                ? 'WhatsApp'
                                : 'Notificación escrita'}
                            </strong>{' '}
                            ({rec.lastDate})
                          </span>
                        )}
                        {rec.meetingDate && (
                          <span className="tabular-nums">
                            Citación:{' '}
                            <strong className="text-slate-700">
                              {rec.meetingDate}
                              {rec.meetingTime ? ` · ${rec.meetingTime}` : ''}
                            </strong>
                          </span>
                        )}
                        {rec.notes && (
                          <span className="truncate max-w-md">
                            Nota: {rec.notes}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
