export interface Student {
  nombre: string;
  genero: 'Masculino' | 'Femenino';
  cedula: string;
  fechaNac: string;
  edad31Marzo: string;
  condicionAlumno: 'Nuevo' | 'Repitente' | 'Trasladado';
  escuelaProcedencia: string;
  acudiente: string;
  profesionOficio: string;
  direccion: string;
  telefono: string;
}

export interface Evaluation {
  nombre: string;
  fecha: string;
}

export interface ScheduleRow {
  hora: string;
  lunes: string;
  martes: string;
  miercoles: string;
  jueves: string;
  viernes: string;
}

export interface InstitutionInfo {
  ministerio: string;
  direccionRegional: string;
  colegio: string;
  republica: string;
  anioLectivo: string;
  grado: string;
  regionEscolar: string;
  distrito: string;
  zonaSupervision: string;
  turno: string;
  docenteNombre: string;
  docenteSeguro: string;
  docentePosicion: string;
  docenteCategoria: string;
  docenteCondicion: string;
  docenteInicio: string;
  docenteTermino: string;
}

export type SubjectKey =
  | 'espanol'
  | 'matematica'
  | 'religion'
  | 'csociales'
  | 'arte'
  | 'cnaturales';

export type TabId =
  | 'estudiantes'
  | 'asistencia'
  | 'notas'
  | 'habitos'
  | 'promedios'
  | 'seguimiento'
  | 'resumenRendimiento'
  | 'horario'
  | 'estadisticas'
  | 'configuracion';

export type FollowUpStatus = 'pendiente' | 'notificado' | 'seguimiento' | 'atendido';

export interface FollowUpRecord {
  status: FollowUpStatus;
  lastChannel?: 'whatsapp' | 'escrita';
  lastDate?: string;
  meetingDate?: string;
  meetingTime?: string;
  notes?: string;
}

export interface LowGradeItem {
  materiaKey: SubjectKey;
  materiaNombre: string;
  tipo: 'evaluacion' | 'promedio';
  label: string;
  fecha?: string;
  nota: number;
}

export interface StudentAlert {
  estIdx: number;
  student: Student;
  lowItems: LowGradeItem[];
  lowestGrade: number;
  failedSubjectsCount: number;
}

export interface SubjectMeta {
  nombre: string;
  corto: string;
  headerBg: string;
  dotColor: string;
  softBg: string;
  textColor: string;
}

export const MATERIAS: Record<SubjectKey, SubjectMeta> = {
  espanol: {
    nombre: 'Español',
    corto: 'ESP',
    headerBg: 'bg-sky-600',
    dotColor: '#0284c7',
    softBg: 'bg-sky-50',
    textColor: 'text-sky-700',
  },
  matematica: {
    nombre: 'Matemática',
    corto: 'MAT',
    headerBg: 'bg-indigo-600',
    dotColor: '#4f46e5',
    softBg: 'bg-indigo-50',
    textColor: 'text-indigo-700',
  },
  religion: {
    nombre: 'Religión',
    corto: 'REL',
    headerBg: 'bg-violet-600',
    dotColor: '#7c3aed',
    softBg: 'bg-violet-50',
    textColor: 'text-violet-700',
  },
  csociales: {
    nombre: 'Ciencias Sociales',
    corto: 'C.SOC',
    headerBg: 'bg-amber-600',
    dotColor: '#d97706',
    softBg: 'bg-amber-50',
    textColor: 'text-amber-700',
  },
  arte: {
    nombre: 'Expresiones Artísticas',
    corto: 'ART',
    headerBg: 'bg-rose-600',
    dotColor: '#e11d48',
    softBg: 'bg-rose-50',
    textColor: 'text-rose-700',
  },
  cnaturales: {
    nombre: 'Ciencias Naturales',
    corto: 'C.NAT',
    headerBg: 'bg-emerald-600',
    dotColor: '#059669',
    softBg: 'bg-emerald-50',
    textColor: 'text-emerald-700',
  },
};

export const MATERIAS_LIST: SubjectKey[] = [
  'espanol',
  'matematica',
  'religion',
  'csociales',
  'arte',
  'cnaturales',
];

export const CAMPOS_HABITOS = [
  { key: 'responsabilidad', label: 'Responsabilidad', short: 'Resp.' },
  { key: 'puntualidad', label: 'Puntualidad', short: 'Punt.' },
  { key: 'honradez', label: 'Honradez', short: 'Honr.' },
  { key: 'conciencia_civica', label: 'Conciencia cívica y social', short: 'Cívica' },
  { key: 'orden', label: 'Modales, orden y aseo', short: 'Orden' },
  { key: 'organizacion', label: 'Organización', short: 'Organiz.' },
  { key: 'autonomia', label: 'Autonomía', short: 'Auton.' },
  { key: 'iniciativa', label: 'Iniciativa', short: 'Iniciat.' },
  { key: 'cooperacion', label: 'Cooperación', short: 'Cooper.' },
  { key: 'respeto', label: 'Respeto', short: 'Respeto' },
];

export const HORAS_DEFAULT = [
  '1° Período (7:00-7:40)',
  '2° Período (7:40-8:20)',
  '3° Período (8:20-9:00)',
  '4° Período (9:00-9:40)',
  '5° Período (9:40-10:20)',
  'RECREO (10:20-10:50)',
  '6° Período (10:50-11:30)',
  '7° Período (11:30-12:10)',
  '8° Período (12:10-12:50)',
];

const MATERIAS_DEFAULT_SCHEDULE = [
  'Español',
  'Matemática',
  'Ciencias Naturales',
  'Ciencias Sociales',
  'Inglés',
  'RECREO',
  'Expresiones Artísticas',
  'Religión/Ética',
  'Educación Física',
];

export const DEFAULT_INSTITUTION: InstitutionInfo = {
  ministerio: 'Ministerio de Educación de Panamá',
  direccionRegional: 'Dirección Regional de Educación',
  colegio: 'ESCUELA CERRO IGLESIA',
  republica: 'REPÚBLICA DE PANAMÁ',
  anioLectivo: '2026',
  grado: '1-A',
  regionEscolar: 'Panamá Oeste',
  distrito: 'La Chorrera',
  zonaSupervision: '01',
  turno: 'Matutino',
  docenteNombre: '',
  docenteSeguro: '',
  docentePosicion: '',
  docenteCategoria: '',
  docenteCondicion: '',
  docenteInicio: '',
  docenteTermino: '',
};

export const SAMPLE_STUDENTS: Student[] = [
  {
    nombre: 'Ana Martínez',
    genero: 'Femenino',
    cedula: '8-123-456',
    fechaNac: '2014-05-15',
    edad31Marzo: '11',
    condicionAlumno: 'Nuevo',
    escuelaProcedencia: 'C.E. Las Palmas',
    acudiente: 'María Martínez',
    profesionOficio: 'Ama de casa',
    direccion: 'Calle Principal',
    telefono: '6123-4567',
  },
  {
    nombre: 'Carlos Pérez',
    genero: 'Masculino',
    cedula: '8-123-457',
    fechaNac: '2014-08-22',
    edad31Marzo: '11',
    condicionAlumno: 'Repitente',
    escuelaProcedencia: 'C.E. San José',
    acudiente: 'Juan Pérez',
    profesionOficio: 'Comerciante',
    direccion: 'Avenida Central',
    telefono: '6123-4568',
  },
  {
    nombre: 'Laura Gómez',
    genero: 'Femenino',
    cedula: '8-123-458',
    fechaNac: '2014-03-10',
    edad31Marzo: '12',
    condicionAlumno: 'Nuevo',
    escuelaProcedencia: 'C.E. Santa María',
    acudiente: 'Ana Gómez',
    profesionOficio: 'Enfermera',
    direccion: 'Barrio Nuevo',
    telefono: '6123-4569',
  },
];

export const STORAGE_KEY = 'registroDigitalCerroIglesia';

export function generarHorarioDefault(): ScheduleRow[] {
  return HORAS_DEFAULT.map((hora, i) => ({
    hora,
    lunes: MATERIAS_DEFAULT_SCHEDULE[i % MATERIAS_DEFAULT_SCHEDULE.length],
    martes: MATERIAS_DEFAULT_SCHEDULE[(i + 1) % MATERIAS_DEFAULT_SCHEDULE.length],
    miercoles: MATERIAS_DEFAULT_SCHEDULE[(i + 2) % MATERIAS_DEFAULT_SCHEDULE.length],
    jueves: MATERIAS_DEFAULT_SCHEDULE[(i + 3) % MATERIAS_DEFAULT_SCHEDULE.length],
    viernes: MATERIAS_DEFAULT_SCHEDULE[(i + 4) % MATERIAS_DEFAULT_SCHEDULE.length],
  }));
}

export function calcularEdad31Marzo(fechaNac: string, anioLectivo = 2026): string {
  if (!fechaNac) return '';
  const nac = new Date(fechaNac + 'T00:00:00');
  if (isNaN(nac.getTime())) return '';
  let edad = anioLectivo - nac.getFullYear();
  if (new Date(anioLectivo, 2, 31) < new Date(anioLectivo, nac.getMonth(), nac.getDate())) {
    edad--;
  }
  return edad > 0 ? edad.toString() : '';
}

export function calcularEdadActual(fechaNac: string): string {
  if (!fechaNac) return '';
  const nac = new Date(fechaNac + 'T00:00:00');
  if (isNaN(nac.getTime())) return '';
  const hoy = new Date();
  let edad = hoy.getFullYear() - nac.getFullYear();
  if (
    hoy.getMonth() < nac.getMonth() ||
    (hoy.getMonth() === nac.getMonth() && hoy.getDate() < nac.getDate())
  ) {
    edad--;
  }
  return edad > 0 ? edad.toString() : '';
}

export function getInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ES';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_PALETTES = [
  'bg-teal-100 text-teal-800',
  'bg-sky-100 text-sky-800',
  'bg-indigo-100 text-indigo-800',
  'bg-emerald-100 text-emerald-800',
  'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-800',
  'bg-violet-100 text-violet-800',
  'bg-cyan-100 text-cyan-800',
];

export function getAvatarColor(index: number): string {
  return AVATAR_PALETTES[index % AVATAR_PALETTES.length];
}

// Additio-inspired conditional color classes for grades (1.0 - 5.0 Panamanian scale)
export function getGradeCellStyle(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return 'bg-white text-slate-400 border-slate-200';
  }
  if (value >= 4.5) {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (value >= 4.0) {
    return 'bg-sky-50 text-sky-800 border-sky-200';
  }
  if (value >= 3.0) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-rose-50 text-rose-700 border-rose-200';
}

export function getGradeLabel(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return 'Sin nota';
  if (value >= 4.5) return 'Excelente';
  if (value >= 4.0) return 'Bueno';
  if (value >= 3.0) return 'Regular';
  return 'Reprobado';
}

export function getApprovalStatus(value: number | null | undefined): {
  label: 'Aprobado' | 'Reprobado' | 'Pendiente';
  className: string;
} {
  if (value === null || value === undefined || isNaN(value)) {
    return {
      label: 'Pendiente',
      className: 'bg-slate-100 text-slate-500 border-slate-200',
    };
  }
  if (value >= 3.0) {
    return {
      label: 'Aprobado',
      className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
  }
  return {
    label: 'Reprobado',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  };
}

export function getHabitBadgeStyle(val: string): {
  bg: string;
  label: string;
  shortLabel: string;
} {
  if (val === 'S') {
    return {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
      label: 'Satisfactorio',
      shortLabel: 'S',
    };
  }
  if (val === 'R') {
    return {
      bg: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
      label: 'Regular',
      shortLabel: 'R',
    };
  }
  return {
    bg: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    label: 'No satisfactorio',
    shortLabel: 'X',
  };
}

export function getDiagnosisStyle(evaluacion: string): string {
  if (evaluacion === 'Satisfactorio' || evaluacion === 'Excelente') {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (evaluacion === 'Regular' || evaluacion === 'Bien') {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-rose-50 text-rose-700 border-rose-200';
}

export function getAttendanceStyle(val: string): {
  bg: string;
  label: string;
  code: string;
} {
  switch (val) {
    case 'A':
      return {
        bg: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
        label: 'Ausente',
        code: 'A',
      };
    case 'T':
      return {
        bg: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
        label: 'Tardanza',
        code: 'T',
      };
    case 'J':
      return {
        bg: 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100',
        label: 'Justificado',
        code: 'J',
      };
    default:
      return {
        bg: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
        label: 'Presente',
        code: 'P',
      };
  }
}

export function getScheduleSubjectColor(text: string): string {
  const normalized = (text || '').toLowerCase();
  if (normalized.includes('recreo')) return 'bg-slate-100 text-slate-600 border-slate-200';
  if (normalized.includes('español') || normalized.includes('espanol'))
    return 'bg-sky-50 text-sky-900 border-sky-200';
  if (normalized.includes('matem')) return 'bg-indigo-50 text-indigo-900 border-indigo-200';
  if (normalized.includes('natural')) return 'bg-emerald-50 text-emerald-900 border-emerald-200';
  if (normalized.includes('social')) return 'bg-amber-50 text-amber-900 border-amber-200';
  if (normalized.includes('inglés') || normalized.includes('ingles'))
    return 'bg-cyan-50 text-cyan-900 border-cyan-200';
  if (normalized.includes('art')) return 'bg-rose-50 text-rose-900 border-rose-200';
  if (normalized.includes('relig') || normalized.includes('ética') || normalized.includes('etica'))
    return 'bg-violet-50 text-violet-900 border-violet-200';
  if (normalized.includes('física') || normalized.includes('fisica') || normalized.includes('deporte'))
    return 'bg-orange-50 text-orange-900 border-orange-200';
  return 'bg-white text-slate-800 border-slate-200';
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}`;
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (v: string | number) => {
    const s = String(v ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function getFollowUpStatusMeta(status: FollowUpStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'notificado':
      return {
        label: 'Notificado',
        className: 'bg-sky-50 text-sky-800 border-sky-200',
      };
    case 'seguimiento':
      return {
        label: 'En seguimiento',
        className: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    case 'atendido':
      return {
        label: 'Atendido',
        className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      };
    default:
      return {
        label: 'Pendiente',
        className: 'bg-rose-50 text-rose-700 border-rose-200',
      };
  }
}

export function formatPanamaWhatsAppNumber(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 8) return `507${digits}`;
  if (digits.startsWith('507') && digits.length >= 11) return digits;
  return digits;
}

export function buildParentNotificationMessage(params: {
  institution: InstitutionInfo;
  student: Student;
  trimestre: number;
  lowItems: LowGradeItem[];
  meetingDate?: string;
  meetingTime?: string;
  notes?: string;
}): string {
  const { institution, student, trimestre, lowItems, meetingDate, meetingTime, notes } = params;
  const teacher = institution.docenteNombre || 'Docente Titular';
  const acudiente = student.acudiente || 'Padre de familia / Acudiente';

  const details = lowItems
    .map((item) => {
      if (item.tipo === 'promedio') {
        return `- ${item.materiaNombre}: Promedio ${item.nota.toFixed(2)} (menor a 3.0)`;
      }
      const datePart = item.fecha ? ` [${item.fecha}]` : '';
      return `- ${item.materiaNombre} (${item.label}${datePart}): ${item.nota.toFixed(1)}`;
    })
    .join('\n');

  const citationLine = meetingDate
    ? `\nCitación sugerida: ${meetingDate}${meetingTime ? ` a las ${meetingTime}` : ''} en el aula de grado ${institution.grado}.`
    : `\nSolicitamos amablemente acercarse al centro educativo para coordinar una reunión de seguimiento académico.`;

  const notesLine = notes?.trim()
    ? `\nObservaciones y apoyo sugerido: ${notes.trim()}`
    : `\nRecomendamos reforzar los contenidos en casa y mantener comunicación constante para favorecer la recuperación del estudiante.`;

  return (
    `*${institution.colegio}*\n` +
    `${institution.ministerio} · Año lectivo ${institution.anioLectivo}\n\n` +
    `Estimado(a) ${acudiente}:\n\n` +
    `Reciba un cordial saludo. Le informamos que durante el *Trimestre ${trimestre}*, el estudiante *${student.nombre}* (Grado ${institution.grado}, turno ${institution.turno}) presenta las siguientes calificaciones por debajo de la nota mínima aprobatoria (3.0) establecida por MEDUCA:\n\n` +
    `${details}\n` +
    `${notesLine}\n` +
    `${citationLine}\n\n` +
    `Agradecemos su apoyo y compromiso.\n\n` +
    `Atentamente,\n` +
    `${teacher}\n` +
    `Docente Titular`
  );
}
