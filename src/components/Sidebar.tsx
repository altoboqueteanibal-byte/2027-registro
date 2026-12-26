import React from 'react';
import {
  Users,
  ClipboardCheck,
  FileSpreadsheet,
  Award,
  Calculator,
  BarChart3,
  Clock,
  PieChart,
  Settings,
  GraduationCap,
  BellRing,
  X,
} from 'lucide-react';
import { InstitutionInfo, TabId } from '../types';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  institution: InstitutionInfo;
  studentCount: number;
  alertCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_GROUPS: {
  label: string;
  items: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
  {
    label: 'Cuaderno',
    items: [
      { id: 'notas', label: 'Calificaciones', icon: FileSpreadsheet },
      { id: 'asistencia', label: 'Asistencia', icon: ClipboardCheck },
      { id: 'habitos', label: 'Hábitos y valores', icon: Award },
      { id: 'estudiantes', label: 'Estudiantes', icon: Users },
    ],
  },
  {
    label: 'Evaluación',
    items: [
      { id: 'promedios', label: 'Promedios', icon: Calculator },
      { id: 'seguimiento', label: 'Seguimiento', icon: BellRing },
      { id: 'resumenRendimiento', label: 'Rendimiento', icon: BarChart3 },
      { id: 'estadisticas', label: 'Estadísticas', icon: PieChart },
    ],
  },
  {
    label: 'Organización',
    items: [
      { id: 'horario', label: 'Horario semanal', icon: Clock },
      { id: 'configuracion', label: 'Plantel y datos', icon: Settings },
    ],
  },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  institution,
  studentCount,
  alertCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const content = (
    <div className="flex flex-col h-full bg-[#0F2C38] text-slate-100 w-64 select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#0D8A8F] flex items-center justify-center text-white shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm text-white truncate whitespace-nowrap">
              Registro Escolar
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Cerrar menú"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Active group card */}
      <div className="px-4 pt-4 pb-2 shrink-0">
        <div className="px-3.5 py-2.5 rounded-xl bg-white/7 border border-white/10">
          <div className="font-display font-semibold text-xs text-white truncate">
            {institution.colegio || 'Escuela Cerro Iglesia'}
          </div>
          <div className="text-[11px] text-slate-300 mt-0.5 tabular-nums truncate">
            Grado {institution.grado || '1-A'} · {institution.turno} · {studentCount} alum.
          </div>
        </div>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5 no-scrollbar">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-1.5 text-[11px] font-medium text-slate-400">
              {group.label}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                        isActive
                          ? 'bg-[#0D8A8F] text-white'
                          : 'text-slate-300 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate flex-1 text-left">{item.label}</span>
                      {item.id === 'seguimiento' && alertCount > 0 && (
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-md ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-rose-500/20 text-rose-200'
                          }`}
                        >
                          {alertCount}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Quiet footer */}
      <div className="px-5 py-4 border-t border-white/10 shrink-0 text-[11px] text-slate-400">
        <div className="font-medium text-slate-200 truncate">
          {institution.docenteNombre || 'Aníbal Castillo'}
        </div>
        <div className="mt-0.5 tabular-nums">
          Año lectivo {institution.anioLectivo || '2026'}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 no-print">
        {content}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px] transition-opacity"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex h-full shadow-2xl">{content}</aside>
        </div>
      )}
    </>
  );
}
