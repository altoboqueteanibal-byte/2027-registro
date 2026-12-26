import React, { useState } from 'react';
import { Plus, Search, Trash2, Download, ChevronRight } from 'lucide-react';
import {
  Student,
  calcularEdadActual,
  getInitials,
  getAvatarColor,
  downloadCSV,
} from '../../types';

interface StudentsViewProps {
  estudiantes: Student[];
  onAddStudent: () => void;
  onUpdateStudent: (idx: number, field: keyof Student, value: string) => void;
  onDeleteStudent: (idx: number) => void;
  onOpenStudent: (idx: number) => void;
  onNotify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function StudentsView({
  estudiantes,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onOpenStudent,
  onNotify,
}: StudentsViewProps) {
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState<'todos' | 'Femenino' | 'Masculino'>(
    'todos'
  );

  const filtered = estudiantes
    .map((est, originalIndex) => ({ est, originalIndex }))
    .filter(({ est }) => {
      const matchesSearch =
        est.nombre.toLowerCase().includes(search.trim().toLowerCase()) ||
        est.cedula.toLowerCase().includes(search.trim().toLowerCase()) ||
        est.acudiente.toLowerCase().includes(search.trim().toLowerCase());
      const matchesGender =
        genderFilter === 'todos' || est.genero === genderFilter;
      return matchesSearch && matchesGender;
    });

  const handleExportCSV = () => {
    const headers = [
      'N°',
      'Nombre',
      'Género',
      'Cédula',
      'Fecha Nacimiento',
      'Edad 31 Marzo',
      'Condición',
      'Escuela Procedencia',
      'Acudiente',
      'Profesión',
      'Dirección',
      'Teléfono',
    ];
    const rows = estudiantes.map((e, i) => [
      i + 1,
      e.nombre,
      e.genero,
      e.cedula,
      e.fechaNac,
      e.edad31Marzo,
      e.condicionAlumno,
      e.escuelaProcedencia,
      e.acudiente,
      e.profesionOficio,
      e.direccion,
      e.telefono,
    ]);
    downloadCSV('nomina_estudiantes.csv', headers, rows);
    onNotify('Nómina de estudiantes exportada a CSV');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3 flex-wrap flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar por nombre, cédula o acudiente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['todos', 'Femenino', 'Masculino'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  genderFilter === g
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g === 'todos' ? 'Todos' : g === 'Femenino' ? 'Niñas' : 'Varones'}
              </button>
            ))}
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
            onClick={onAddStudent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0D8A8F] hover:bg-[#096F73] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar estudiante</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm min-w-[960px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="sticky left-0 z-20 bg-slate-50 border-r border-slate-200 px-3 py-3 text-center w-12">
                #
              </th>
              <th className="sticky left-12 z-20 bg-slate-50 border-r border-slate-200 px-4 py-3 text-left min-w-[230px]">
                Estudiante
              </th>
              <th className="px-3 py-3 text-left min-w-[110px]">Género</th>
              <th className="px-3 py-3 text-left min-w-[125px]">Cédula</th>
              <th className="px-3 py-3 text-left min-w-[130px]">Nacimiento</th>
              <th className="px-3 py-3 text-center w-20">Edad</th>
              <th className="px-3 py-3 text-left min-w-[115px]">Condición</th>
              <th className="px-3 py-3 text-left min-w-[170px]">Acudiente</th>
              <th className="px-3 py-3 text-left min-w-[120px]">Teléfono</th>
              <th className="px-3 py-3 text-right w-24 no-print">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-sm text-slate-500">
                  No se encontraron estudiantes con los filtros actuales.
                </td>
              </tr>
            ) : (
              filtered.map(({ est, originalIndex }) => {
                const edadActual = calcularEdadActual(est.fechaNac);
                return (
                  <tr
                    key={originalIndex}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="sticky left-0 z-10 bg-white border-r border-slate-200 px-3 py-2 text-center font-mono text-xs text-slate-400 tabular-nums">
                      {originalIndex + 1}
                    </td>
                    <td className="sticky left-12 z-10 bg-white border-r border-slate-200 px-4 py-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${getAvatarColor(
                            originalIndex
                          )}`}
                        >
                          {getInitials(est.nombre)}
                        </span>
                        <input
                          type="text"
                          value={est.nombre}
                          onChange={(e) =>
                            onUpdateStudent(originalIndex, 'nombre', e.target.value)
                          }
                          className="w-full min-w-[140px] bg-transparent font-medium text-slate-900 border-b border-transparent hover:border-slate-300 focus:border-[#0D8A8F] focus:outline-none py-0.5"
                        />
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={est.genero}
                        onChange={(e) =>
                          onUpdateStudent(originalIndex, 'genero', e.target.value)
                        }
                        className="bg-transparent border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-700 focus:outline-none focus:border-[#0D8A8F]"
                      >
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={est.cedula}
                        placeholder="8-000-000"
                        onChange={(e) =>
                          onUpdateStudent(originalIndex, 'cedula', e.target.value)
                        }
                        className="w-full bg-transparent font-mono text-xs text-slate-700 border-b border-transparent hover:border-slate-300 focus:border-[#0D8A8F] focus:outline-none py-1 tabular-nums"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="date"
                        value={est.fechaNac}
                        onChange={(e) =>
                          onUpdateStudent(originalIndex, 'fechaNac', e.target.value)
                        }
                        className="bg-transparent font-mono text-xs text-slate-700 border-b border-transparent hover:border-slate-300 focus:border-[#0D8A8F] focus:outline-none py-1 tabular-nums"
                      />
                    </td>
                    <td className="px-3 py-2 text-center font-mono text-xs text-slate-600 tabular-nums">
                      {edadActual || est.edad31Marzo || '—'}
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={est.condicionAlumno}
                        onChange={(e) =>
                          onUpdateStudent(
                            originalIndex,
                            'condicionAlumno',
                            e.target.value
                          )
                        }
                        className="bg-transparent border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-700 focus:outline-none focus:border-[#0D8A8F]"
                      >
                        <option value="Nuevo">Nuevo</option>
                        <option value="Repitente">Repitente</option>
                        <option value="Trasladado">Trasladado</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={est.acudiente}
                        placeholder="Nombre acudiente"
                        onChange={(e) =>
                          onUpdateStudent(originalIndex, 'acudiente', e.target.value)
                        }
                        className="w-full bg-transparent text-xs text-slate-700 border-b border-transparent hover:border-slate-300 focus:border-[#0D8A8F] focus:outline-none py-1"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={est.telefono}
                        placeholder="6000-0000"
                        onChange={(e) =>
                          onUpdateStudent(originalIndex, 'telefono', e.target.value)
                        }
                        className="w-full bg-transparent font-mono text-xs text-slate-700 border-b border-transparent hover:border-slate-300 focus:border-[#0D8A8F] focus:outline-none py-1 tabular-nums"
                      />
                    </td>
                    <td className="px-3 py-2 text-right no-print">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenStudent(originalIndex)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#0D8A8F] hover:bg-teal-50 transition-colors"
                          title="Abrir ficha completa"
                          aria-label={`Abrir ficha de ${est.nombre}`}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteStudent(originalIndex)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Eliminar estudiante"
                          aria-label={`Eliminar ${est.nombre}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
