import React from 'react';
import { Download, Upload, Printer } from 'lucide-react';
import { InstitutionInfo } from '../../types';

interface SettingsViewProps {
  institution: InstitutionInfo;
  onChangeInstitution: (next: InstitutionInfo) => void;
  onExportJSON: () => void;
  onImportJSON: () => void;
  onPrint: () => void;
}

export default function SettingsView({
  institution,
  onChangeInstitution,
  onExportJSON,
  onImportJSON,
  onPrint,
}: SettingsViewProps) {
  const update = (field: keyof InstitutionInfo, value: string) => {
    onChangeInstitution({ ...institution, [field]: value });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Institution details */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900">
            Datos del plantel educativo
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Esta información aparece en el encabezado oficial al imprimir tus reportes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-2 lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Centro educativo
            </label>
            <input
              type="text"
              value={institution.colegio}
              onChange={(e) => update('colegio', e.target.value)}
              className="w-full px-3 py-2 text-sm font-medium border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Año lectivo
            </label>
            <input
              type="text"
              value={institution.anioLectivo}
              onChange={(e) => update('anioLectivo', e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Ministerio de Educación
            </label>
            <input
              type="text"
              value={institution.ministerio}
              onChange={(e) => update('ministerio', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              República
            </label>
            <input
              type="text"
              value={institution.republica}
              onChange={(e) => update('republica', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Dirección regional
            </label>
            <input
              type="text"
              value={institution.direccionRegional}
              onChange={(e) => update('direccionRegional', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Región escolar
            </label>
            <input
              type="text"
              value={institution.regionEscolar}
              onChange={(e) => update('regionEscolar', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Distrito
            </label>
            <input
              type="text"
              value={institution.distrito}
              onChange={(e) => update('distrito', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Grado / Grupo
            </label>
            <input
              type="text"
              value={institution.grado}
              onChange={(e) => update('grado', e.target.value)}
              className="w-full px-3 py-2 text-sm font-semibold border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Zona de supervisión
            </label>
            <input
              type="text"
              value={institution.zonaSupervision}
              onChange={(e) => update('zonaSupervision', e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Turno
            </label>
            <select
              value={institution.turno}
              onChange={(e) => update('turno', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            >
              <option value="Matutino">Matutino</option>
              <option value="Vespertino">Vespertino</option>
            </select>
          </div>
        </div>
      </div>

      {/* Teacher details */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900">
            Ficha del docente titular
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Datos administrativos para actas e impresiones oficiales.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-2 lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Nombre completo
            </label>
            <input
              type="text"
              placeholder="Ej. Aníbal Castillo"
              value={institution.docenteNombre}
              onChange={(e) => update('docenteNombre', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Seguro social
            </label>
            <input
              type="text"
              placeholder="No. Seguro"
              value={institution.docenteSeguro}
              onChange={(e) => update('docenteSeguro', e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Posición
            </label>
            <input
              type="text"
              placeholder="No. Posición"
              value={institution.docentePosicion}
              onChange={(e) => update('docentePosicion', e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Categoría
            </label>
            <input
              type="text"
              placeholder="Categoría"
              value={institution.docenteCategoria}
              onChange={(e) => update('docenteCategoria', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Condición
            </label>
            <input
              type="text"
              placeholder="Ej. Nombramiento"
              value={institution.docenteCondicion}
              onChange={(e) => update('docenteCondicion', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Inicio de labores
            </label>
            <input
              type="date"
              value={institution.docenteInicio}
              onChange={(e) => update('docenteInicio', e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Término de labores
            </label>
            <input
              type="date"
              value={institution.docenteTermino}
              onChange={(e) => update('docenteTermino', e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D8A8F]/25 focus:border-[#0D8A8F]"
            />
          </div>
        </div>
      </div>

      {/* Backup & Print */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900">
            Respaldo e impresión
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Todos los cambios se guardan automáticamente en este navegador. Puedes descargar una copia en JSON para respaldar o trasladar tu registro.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0D8A8F] hover:bg-[#096F73] rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Exportar respaldo JSON</span>
          </button>
          <button
            type="button"
            onClick={onImportJSON}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>Importar JSON</span>
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir vista</span>
          </button>
        </div>
      </div>
    </div>
  );
}
