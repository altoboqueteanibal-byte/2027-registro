import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Menu, Printer, Users, Award, ClipboardCheck, AlertTriangle, ArrowRight } from 'lucide-react';
import {
  Student,
  Evaluation,
  ScheduleRow,
  InstitutionInfo,
  SubjectKey,
  TabId,
  FollowUpRecord,
  LowGradeItem,
  StudentAlert,
  MATERIAS,
  MATERIAS_LIST,
  CAMPOS_HABITOS,
  DEFAULT_INSTITUTION,
  SAMPLE_STUDENTS,
  STORAGE_KEY,
  generarHorarioDefault,
  calcularEdad31Marzo,
} from './types';
import Sidebar from './components/Sidebar';
import StudentDrawer from './components/StudentDrawer';
import ConfirmModal from './components/ConfirmModal';
import NotificationModal from './components/NotificationModal';
import Toast, { ToastState } from './components/Toast';
import StudentsView from './components/views/StudentsView';
import AttendanceView from './components/views/AttendanceView';
import GradesView from './components/views/GradesView';
import HabitsView from './components/views/HabitsView';
import AveragesView from './components/views/AveragesView';
import FollowUpView from './components/views/FollowUpView';
import PerformanceView from './components/views/PerformanceView';
import ScheduleView from './components/views/ScheduleView';
import StatisticsView from './components/views/StatisticsView';
import SettingsView from './components/views/SettingsView';

const VIEW_TITLES: Record<TabId, string> = {
  notas: 'Calificaciones',
  asistencia: 'Asistencia semanal',
  habitos: 'Hábitos y valores',
  estudiantes: 'Estudiantes',
  promedios: 'Promedios generales',
  seguimiento: 'Seguimiento y alertas',
  resumenRendimiento: 'Rendimiento académico',
  estadisticas: 'Estadísticas del grupo',
  horario: 'Horario semanal',
  configuracion: 'Plantel y datos',
};

interface ConfirmState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('notas');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [trimestreActual, setTrimestreActual] = useState<number>(1);
  const [semanaActual, setSemanaActual] = useState<number>(0);
  const [materiaActual, setMateriaActual] = useState<SubjectKey>('espanol');

  const [institution, setInstitution] = useState<InstitutionInfo>(DEFAULT_INSTITUTION);
  const [estudiantes, setEstudiantes] = useState<Student[]>([]);
  const [asistenciaData, setAsistenciaData] = useState<Record<string, string>>({});
  const [notasData, setNotasData] = useState<Record<string, number>>({});
  const [habitosData, setHabitosData] = useState<Record<string, string>>({});
  const [evaluacionesMeta, setEvaluacionesMeta] = useState<Record<string, Evaluation>>({});
  const [horarioData, setHorarioData] = useState<ScheduleRow[]>([]);
  const [seguimientoData, setSeguimientoData] = useState<Record<string, FollowUpRecord>>({});
  const [hasLoaded, setHasLoaded] = useState(false);

  const [selectedStudentIdx, setSelectedStudentIdx] = useState<number | null>(null);
  const [notificationTarget, setNotificationTarget] = useState<{
    alert: StudentAlert;
    mode: 'whatsapp' | 'escrita';
  } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [confirmState, setConfirmState] = useState<ConfirmState>({
    open: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const notify = useCallback((message: string, type: ToastState['type'] = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  const askConfirm = useCallback(
    (
      title: string,
      message: string,
      onConfirm: () => void,
      confirmLabel = 'Eliminar',
      danger = true
    ) => {
      setConfirmState({ open: true, title, message, confirmLabel, danger, onConfirm });
    },
    []
  );

  // Load saved data from localStorage (preserving exact existing key for backward compatibility)
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const d = JSON.parse(saved);
        if (Array.isArray(d.estudiantes)) setEstudiantes(d.estudiantes);
        else setEstudiantes(SAMPLE_STUDENTS);

        if (d.asistenciaData) setAsistenciaData(d.asistenciaData);
        if (d.notasData) setNotasData(d.notasData);
        if (d.habitosData) setHabitosData(d.habitosData);
        if (d.seguimientoData) setSeguimientoData(d.seguimientoData);
        if (d.trimestreActual) setTrimestreActual(d.trimestreActual);
        if (typeof d.semanaActual === 'number') setSemanaActual(d.semanaActual);
        if (Array.isArray(d.horarioData) && d.horarioData.length > 0) {
          setHorarioData(d.horarioData);
        } else {
          setHorarioData(generarHorarioDefault());
        }

        if (d.evaluacionesMeta) {
          const formatted: Record<string, Evaluation> = {};
          for (const key in d.evaluacionesMeta) {
            const val = d.evaluacionesMeta[key];
            if (typeof val === 'string') {
              formatted[key] = { nombre: val, fecha: '' };
            } else if (val && typeof val === 'object') {
              formatted[key] = { nombre: val.nombre || '', fecha: val.fecha || '' };
            }
          }
          setEvaluacionesMeta(formatted);
        }

        if (d.institution) {
          setInstitution({ ...DEFAULT_INSTITUTION, ...d.institution });
        } else {
          setInstitution({
            ministerio: d.ministerio || DEFAULT_INSTITUTION.ministerio,
            direccionRegional: d.direccionRegional || DEFAULT_INSTITUTION.direccionRegional,
            colegio: d.colegio || d.centroEducativo || DEFAULT_INSTITUTION.colegio,
            republica: d.republica || DEFAULT_INSTITUTION.republica,
            anioLectivo: d.anioLectivo || d.anio || DEFAULT_INSTITUTION.anioLectivo,
            grado: d.grado || d.gradoEscolar || DEFAULT_INSTITUTION.grado,
            regionEscolar: d.regionEscolar || DEFAULT_INSTITUTION.regionEscolar,
            distrito: d.distrito || DEFAULT_INSTITUTION.distrito,
            zonaSupervision: d.zonaSupervision || DEFAULT_INSTITUTION.zonaSupervision,
            turno: d.turno || DEFAULT_INSTITUTION.turno,
            docenteNombre: d.docenteNombre || '',
            docenteSeguro: d.docenteSeguro || '',
            docentePosicion: d.docentePosicion || '',
            docenteCategoria: d.docenteCategoria || '',
            docenteCondicion: d.docenteCondicion || '',
            docenteInicio: d.docenteInicio || '',
            docenteTermino: d.docenteTermino || '',
          });
        }
      } catch {
        setEstudiantes(SAMPLE_STUDENTS);
        setHorarioData(generarHorarioDefault());
      }
    } else {
      setEstudiantes(SAMPLE_STUDENTS);
      setHorarioData(generarHorarioDefault());
      // Pre-seed two realistic evaluations so the Additio-style gradebook is immediately ready to explore
      const today = new Date().toISOString().split('T')[0];
      setEvaluacionesMeta({
        '1_espanol_1': { nombre: 'Lectura comprensiva', fecha: today },
        '1_espanol_2': { nombre: 'Prueba parcial 1', fecha: today },
      });
      setNotasData({
        '0_1_espanol_1': 4.8,
        '0_1_espanol_2': 4.5,
        '1_1_espanol_1': 3.6,
        '1_1_espanol_2': 3.9,
        '2_1_espanol_1': 4.2,
        '2_1_espanol_2': 2.8,
      });
    }
    setHasLoaded(true);
  }, []);

  // Auto-save after initial hydration
  useEffect(() => {
    if (!hasLoaded) return;
    const payload = {
      estudiantes,
      asistenciaData,
      notasData,
      habitosData,
      seguimientoData,
      trimestreActual,
      semanaActual,
      horarioData,
      evaluacionesMeta,
      institution,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [
    hasLoaded,
    estudiantes,
    asistenciaData,
    notasData,
    habitosData,
    seguimientoData,
    trimestreActual,
    semanaActual,
    horarioData,
    evaluacionesMeta,
    institution,
  ]);

  // ==================== CALCULATION HELPERS ====================
  const getActividades = useCallback(
    (trim: number, materia: SubjectKey) => {
      const items: { key: string; nombre: string; fecha: string; num: number }[] = [];
      for (const key in evaluacionesMeta) {
        const parts = key.split('_');
        if (parts.length === 3 && parseInt(parts[0], 10) === trim && parts[1] === materia) {
          items.push({
            key,
            nombre: evaluacionesMeta[key].nombre || 'Sin nombre',
            fecha: evaluacionesMeta[key].fecha || '',
            num: parseInt(parts[2], 10),
          });
        }
      }
      items.sort((a, b) => a.num - b.num);
      return items;
    },
    [evaluacionesMeta]
  );

  const obtenerPromedioMateria = useCallback(
    (estIdx: number, materia: SubjectKey, trim = trimestreActual) => {
      let suma = 0;
      let count = 0;
      for (const key in evaluacionesMeta) {
        const parts = key.split('_');
        if (parts.length === 3 && parseInt(parts[0], 10) === trim && parts[1] === materia) {
          const nota = notasData[`${estIdx}_${key}`];
          if (typeof nota === 'number' && !isNaN(nota) && nota >= 1 && nota <= 5) {
            suma += nota;
            count++;
          }
        }
      }
      return count > 0 ? suma / count : null;
    },
    [evaluacionesMeta, notasData, trimestreActual]
  );

  const obtenerHabito = useCallback(
    (estIdx: number, campo: string) => habitosData[`${estIdx}_${campo}`] || 'S',
    [habitosData]
  );

  const calcularPuntajeHabitos = useCallback(
    (estIdx: number) => {
      let suma = 0;
      for (const campo of CAMPOS_HABITOS) {
        const val = obtenerHabito(estIdx, campo.key);
        if (val === 'S') suma += 3;
        else if (val === 'R') suma += 2;
        else suma += 1;
      }
      return suma;
    },
    [obtenerHabito]
  );

  const evaluarHabitos = useCallback(
    (estIdx: number) => {
      const promedio = calcularPuntajeHabitos(estIdx) / CAMPOS_HABITOS.length;
      if (promedio >= 2.5) return 'Satisfactorio';
      if (promedio >= 1.8) return 'Regular';
      return 'No satisfactorio';
    },
    [calcularPuntajeHabitos]
  );

  const calcularEstadisticasEstudiante = useCallback(
    (estIdx: number) => {
      let ausencias = 0;
      let tardanzas = 0;
      let justificados = 0;
      let totalDias = 0;

      for (const key in asistenciaData) {
        const match =
          key.endsWith(`_${estIdx}_0`) ||
          key.endsWith(`_${estIdx}_1`) ||
          key.endsWith(`_${estIdx}_2`) ||
          key.endsWith(`_${estIdx}_3`) ||
          key.endsWith(`_${estIdx}_4`);
        if (match) {
          const v = asistenciaData[key];
          if (v) {
            totalDias++;
            if (v === 'A') ausencias++;
            else if (v === 'T') tardanzas++;
            else if (v === 'J') justificados++;
          }
        }
      }

      if (totalDias === 0) {
        for (let d = 0; d < 5; d++) {
          const v = asistenciaData[`semana_${semanaActual}_${estIdx}_${d}`] || 'P';
          totalDias++;
          if (v === 'A') ausencias++;
          else if (v === 'T') tardanzas++;
          else if (v === 'J') justificados++;
        }
      }

      const pct =
        totalDias > 0 ? (((totalDias - ausencias) / totalDias) * 100).toFixed(1) : '100.0';
      return { ausencias, tardanzas, justificados, porcentajeAsistencia: pct };
    },
    [asistenciaData, semanaActual]
  );

  const generalStats = useMemo(() => {
    let ninas = 0;
    let varones = 0;
    estudiantes.forEach((e) => {
      if (e.genero === 'Femenino') ninas++;
      else varones++;
    });

    let sumaGeneral = 0;
    let countGeneral = 0;
    estudiantes.forEach((_, idx) => {
      MATERIAS_LIST.forEach((m) => {
        const prom = obtenerPromedioMateria(idx, m);
        if (prom !== null) {
          sumaGeneral += prom;
          countGeneral++;
        }
      });
    });
    const promGeneral = countGeneral > 0 ? (sumaGeneral / countGeneral).toFixed(2) : '—';

    let sumaPorcentajes = 0;
    estudiantes.forEach((_, idx) => {
      sumaPorcentajes += parseFloat(calcularEstadisticasEstudiante(idx).porcentajeAsistencia);
    });
    const pctAsistenciaGen =
      estudiantes.length > 0 ? (sumaPorcentajes / estudiantes.length).toFixed(1) : '100.0';

    return {
      total: estudiantes.length,
      ninas,
      varones,
      promedios: promGeneral,
      asistenciaPct: `${pctAsistenciaGen}%`,
    };
  }, [estudiantes, obtenerPromedioMateria, calcularEstadisticasEstudiante]);

  const distribucionEdad = useMemo(() => {
    const mapa = new Map<number, number>();
    estudiantes.forEach((est) => {
      const eStr =
        est.edad31Marzo ||
        calcularEdad31Marzo(est.fechaNac, parseInt(institution.anioLectivo || '2026', 10));
      const eNum = parseInt(eStr, 10);
      if (!isNaN(eNum) && eNum > 0) {
        mapa.set(eNum, (mapa.get(eNum) || 0) + 1);
      }
    });
    return Array.from(mapa.entries()).sort((a, b) => a[0] - b[0]);
  }, [estudiantes, institution.anioLectivo]);

  const condicionBreakdown = useMemo(() => {
    const mapa = new Map<string, number>();
    estudiantes.forEach((est) => {
      const c = est.condicionAlumno || 'Nuevo';
      mapa.set(c, (mapa.get(c) || 0) + 1);
    });
    return Array.from(mapa.entries());
  }, [estudiantes]);

  // Detect students with grades or subject averages below 3.0 in active trimester
  const studentAlerts = useMemo<StudentAlert[]>(() => {
    const alerts: StudentAlert[] = [];
    estudiantes.forEach((student, estIdx) => {
      const lowItems: LowGradeItem[] = [];
      let failedSubjectsCount = 0;

      MATERIAS_LIST.forEach((m) => {
        const subjectMeta = MATERIAS[m];
        const prom = obtenerPromedioMateria(estIdx, m, trimestreActual);
        if (prom !== null && prom < 3.0) {
          failedSubjectsCount++;
          lowItems.push({
            materiaKey: m,
            materiaNombre: subjectMeta.nombre,
            tipo: 'promedio',
            label: 'Promedio trimestral',
            nota: prom,
          });
        }

        const evals = getActividades(trimestreActual, m);
        evals.forEach((ev) => {
          const val = notasData[`${estIdx}_${ev.key}`];
          if (typeof val === 'number' && !isNaN(val) && val < 3.0) {
            lowItems.push({
              materiaKey: m,
              materiaNombre: subjectMeta.nombre,
              tipo: 'evaluacion',
              label: ev.nombre,
              fecha: ev.fecha,
              nota: val,
            });
          }
        });
      });

      if (lowItems.length > 0) {
        const lowestGrade = Math.min(...lowItems.map((i) => i.nota));
        alerts.push({ estIdx, student, lowItems, lowestGrade, failedSubjectsCount });
      }
    });
    return alerts;
  }, [estudiantes, trimestreActual, obtenerPromedioMateria, getActividades, notasData]);

  // ==================== HANDLERS ====================
  const handleUpdateStudent = (idx: number, field: keyof Student, val: string) => {
    setEstudiantes((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      if (field === 'fechaNac') {
        const calcEdad = calcularEdad31Marzo(
          val,
          parseInt(institution.anioLectivo || '2026', 10)
        );
        if (calcEdad) next[idx].edad31Marzo = calcEdad;
      }
      return next;
    });
  };

  const handleAddStudent = () => {
    const newIndex = estudiantes.length;
    setEstudiantes((prev) => [
      ...prev,
      {
        nombre: 'Nuevo Estudiante',
        genero: 'Masculino',
        cedula: '',
        fechaNac: '',
        edad31Marzo: '',
        condicionAlumno: 'Nuevo',
        escuelaProcedencia: '',
        acudiente: '',
        profesionOficio: '',
        direccion: '',
        telefono: '',
      },
    ]);
    setSelectedStudentIdx(newIndex);
    notify('Estudiante agregado. Completa su ficha.');
  };

  const handleDeleteStudent = (idx: number) => {
    const name = estudiantes[idx]?.nombre || 'este estudiante';
    askConfirm(
      'Eliminar estudiante',
      `¿Deseas eliminar a ${name} del registro? Esta acción quitará su fila de la lista.`,
      () => {
        setEstudiantes((prev) => prev.filter((_, i) => i !== idx));
        setSelectedStudentIdx(null);
        setConfirmState((s) => ({ ...s, open: false }));
        notify('Estudiante eliminado', 'info');
      }
    );
  };

  const handleSaveGrade = (estIdx: number, evalKey: string, valStr: string) => {
    const gradeKey = `${estIdx}_${evalKey}`;
    setNotasData((prev) => {
      const next = { ...prev };
      if (valStr.trim() === '') {
        delete next[gradeKey];
        return next;
      }
      const val = parseFloat(valStr);
      if (!isNaN(val) && val >= 1 && val <= 5) {
        next[gradeKey] = val;
        if (val < 3.0) {
          const studentName = estudiantes[estIdx]?.nombre || 'Estudiante';
          notify(`Alerta (< 3.0): ${studentName} requiere seguimiento`, 'error');
        }
      }
      return next;
    });
  };

  const handleCreateEvaluation = (
    nombre: string,
    materia: SubjectKey,
    fecha: string
  ): boolean => {
    if (!nombre.trim()) {
      notify('Ingresa un nombre para la evaluación', 'error');
      return false;
    }
    if (!fecha) {
      notify('Selecciona una fecha para la evaluación', 'error');
      return false;
    }
    let num = 1;
    while (evaluacionesMeta[`${trimestreActual}_${materia}_${num}`]) {
      num++;
    }
    const key = `${trimestreActual}_${materia}_${num}`;
    setEvaluacionesMeta((prev) => ({
      ...prev,
      [key]: { nombre: nombre.trim(), fecha },
    }));
    setMateriaActual(materia);
    notify(`Evaluación "${nombre.trim()}" creada`);
    return true;
  };

  const handleDeleteEvaluation = (key: string) => {
    const evalName = evaluacionesMeta[key]?.nombre || 'esta evaluación';
    askConfirm(
      'Eliminar evaluación',
      `¿Eliminar "${evalName}" y todas las calificaciones registradas en ella?`,
      () => {
        setEvaluacionesMeta((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        setNotasData((prev) => {
          const next = { ...prev };
          Object.keys(next).forEach((k) => {
            if (k.endsWith(`_${key}`)) delete next[k];
          });
          return next;
        });
        setConfirmState((s) => ({ ...s, open: false }));
        notify('Evaluación eliminada', 'info');
      }
    );
  };

  const handleSaveHabito = (estIdx: number, campoKey: string, val: string) => {
    setHabitosData((prev) => ({
      ...prev,
      [`${estIdx}_${campoKey}`]: val,
    }));
  };

  const handleSaveAsistencia = (estIdx: number, diaIndex: number, val: string) => {
    setAsistenciaData((prev) => ({
      ...prev,
      [`semana_${semanaActual}_${estIdx}_${diaIndex}`]: val,
    }));
  };

  const handleMarkAllPresent = (diaIndex: number) => {
    setAsistenciaData((prev) => {
      const next = { ...prev };
      estudiantes.forEach((_, idx) => {
        next[`semana_${semanaActual}_${idx}_${diaIndex}`] = 'P';
      });
      return next;
    });
    notify('Todos marcados como presentes');
  };

  const handleUpdateScheduleRow = (
    rowIdx: number,
    field: keyof ScheduleRow,
    value: string
  ) => {
    setHorarioData((prev) => {
      const next = [...prev];
      next[rowIdx] = { ...next[rowIdx], [field]: value };
      return next;
    });
  };

  const handleResetHorario = () => {
    askConfirm(
      'Restablecer horario',
      '¿Deseas volver al horario semanal predeterminado? Se reemplazarán los bloques actuales.',
      () => {
        setHorarioData(generarHorarioDefault());
        setConfirmState((s) => ({ ...s, open: false }));
        notify('Horario restablecido');
      },
      'Restablecer',
      false
    );
  };

  const handleExportJSON = () => {
    const payload = {
      estudiantes,
      asistenciaData,
      notasData,
      habitosData,
      seguimientoData,
      trimestreActual,
      semanaActual,
      horarioData,
      evaluacionesMeta,
      institution,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registro_${institution.colegio
      .toLowerCase()
      .replace(/\s+/g, '_')}_${institution.grado}_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Respaldo JSON descargado');
  };

  const handleImportJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const d = JSON.parse(ev.target?.result as string);
          if (d.estudiantes) setEstudiantes(d.estudiantes);
          if (d.asistenciaData) setAsistenciaData(d.asistenciaData);
          if (d.notasData) setNotasData(d.notasData);
          if (d.habitosData) setHabitosData(d.habitosData);
          if (d.seguimientoData) setSeguimientoData(d.seguimientoData);
          if (d.trimestreActual) setTrimestreActual(d.trimestreActual);
          if (typeof d.semanaActual === 'number') setSemanaActual(d.semanaActual);
          if (d.horarioData) setHorarioData(d.horarioData);
          if (d.evaluacionesMeta) setEvaluacionesMeta(d.evaluacionesMeta);
          if (d.institution) setInstitution({ ...DEFAULT_INSTITUTION, ...d.institution });
          notify('Datos importados correctamente');
        } catch {
          notify('No se pudo leer el archivo JSON', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const showTrimesterControl =
    activeTab === 'notas' ||
    activeTab === 'promedios' ||
    activeTab === 'seguimiento' ||
    activeTab === 'estadisticas' ||
    activeTab === 'asistencia' ||
    activeTab === 'habitos';

  const selectedStudent =
    selectedStudentIdx !== null ? estudiantes[selectedStudentIdx] ?? null : null;
  const selectedStudentAlert =
    selectedStudentIdx !== null
      ? studentAlerts.find((a) => a.estIdx === selectedStudentIdx) ?? null
      : null;

  const handleUpdateFollowUp = (key: string, next: FollowUpRecord) => {
    setSeguimientoData((prev) => ({
      ...prev,
      [key]: next,
    }));
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900">
      {/* Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        institution={institution}
        studentCount={estudiantes.length}
        alertCount={studentAlerts.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen print-reset">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display font-bold text-lg text-slate-900 truncate whitespace-nowrap">
              {VIEW_TITLES[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {showTrimesterControl && (
              <div
                className="flex items-center gap-0.5 p-1 bg-slate-100 rounded-lg"
                role="tablist"
                aria-label="Trimestre"
              >
                {[1, 2, 3].map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={trimestreActual === t}
                    onClick={() => setTrimestreActual(t)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      trimestreActual === t
                        ? 'bg-white text-[#0D8A8F] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    T{t}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Imprimir</span>
            </button>
          </div>
        </header>

        {/* Official Print-Only Header */}
        <div className="hidden print-only mb-6 pb-4 border-b border-slate-300">
          <div className="text-center">
            <div className="text-xs font-semibold">{institution.republica}</div>
            <div className="text-xs">{institution.ministerio}</div>
            <div className="text-xs text-slate-600">{institution.direccionRegional}</div>
            <h1 className="text-xl font-bold mt-2">{institution.colegio}</h1>
            <h2 className="text-sm font-semibold mt-0.5">
              {VIEW_TITLES[activeTab]} · Trimestre {trimestreActual} · Año lectivo{' '}
              {institution.anioLectivo}
            </h2>
          </div>
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-700">
            <span>
              <strong>Grado:</strong> {institution.grado} ({institution.turno})
            </span>
            <span>
              <strong>Región:</strong> {institution.regionEscolar} · {institution.distrito}
            </span>
            <span>
              <strong>Docente:</strong> {institution.docenteNombre || 'Aníbal Castillo'}
            </span>
          </div>
        </div>

        {/* Main Workspace Viewport */}
        <main className="flex-1 p-4 lg:p-8 max-w-[1360px] w-full mx-auto space-y-5 print-reset">
          {/* Compact summary bar */}
          {activeTab !== 'configuracion' && activeTab !== 'horario' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 no-print">
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500">Estudiantes</div>
                  <div className="mt-0.5 font-display font-bold text-xl text-slate-900 tabular-nums">
                    {generalStats.total}
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    {generalStats.ninas} niñas · {generalStats.varones} varones
                  </div>
                </div>
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500">
                    Promedio grupal (T{trimestreActual})
                  </div>
                  <div className="mt-0.5 font-display font-bold text-xl text-slate-900 font-mono tabular-nums">
                    {generalStats.promedios}
                  </div>
                  <div className="text-[11px] text-slate-400">Escala 1.0 a 5.0</div>
                </div>
                <div className="w-9 h-9 rounded-lg bg-teal-50 text-[#0D8A8F] flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500">Asistencia global</div>
                  <div className="mt-0.5 font-display font-bold text-xl text-slate-900 font-mono tabular-nums">
                    {generalStats.asistenciaPct}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Grado {institution.grado} · {institution.turno}
                  </div>
                </div>
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-4 h-4" />
                </div>
              </div>
            </div>
          )}

          {/* Subtle low-grade alert bar on Grades / Averages */}
          {(activeTab === 'notas' || activeTab === 'promedios') &&
            studentAlerts.length > 0 && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
                <div className="flex items-center gap-2.5 text-sm text-rose-900">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    <strong className="tabular-nums">{studentAlerts.length}</strong>{' '}
                    {studentAlerts.length === 1
                      ? 'estudiante presenta'
                      : 'estudiantes presentan'}{' '}
                    calificaciones menores a <strong>3.0</strong> en el Trimestre{' '}
                    {trimestreActual}.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('seguimiento')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 hover:text-rose-950 whitespace-nowrap"
                >
                  <span>Notificar acudientes</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

          {/* Active View */}
          {activeTab === 'notas' && (
            <GradesView
              estudiantes={estudiantes}
              trimestreActual={trimestreActual}
              materiaActual={materiaActual}
              onChangeMateria={setMateriaActual}
              getActividades={getActividades}
              notasData={notasData}
              onSaveGrade={handleSaveGrade}
              onCreateEvaluation={handleCreateEvaluation}
              onDeleteEvaluation={handleDeleteEvaluation}
              onOpenStudent={setSelectedStudentIdx}
              onNotify={notify}
            />
          )}

          {activeTab === 'asistencia' && (
            <AttendanceView
              estudiantes={estudiantes}
              semanaActual={semanaActual}
              onChangeSemana={(delta) => setSemanaActual((s) => s + delta)}
              asistenciaData={asistenciaData}
              onSaveAsistencia={handleSaveAsistencia}
              onMarkAllPresent={handleMarkAllPresent}
              getAttendanceStats={calcularEstadisticasEstudiante}
              onOpenStudent={setSelectedStudentIdx}
              onNotify={notify}
            />
          )}

          {activeTab === 'habitos' && (
            <HabitsView
              estudiantes={estudiantes}
              obtenerHabito={obtenerHabito}
              calcularPuntajeHabitos={calcularPuntajeHabitos}
              evaluarHabitos={evaluarHabitos}
              onSaveHabito={handleSaveHabito}
              onOpenStudent={setSelectedStudentIdx}
              onNotify={notify}
            />
          )}

          {activeTab === 'estudiantes' && (
            <StudentsView
              estudiantes={estudiantes}
              onAddStudent={handleAddStudent}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
              onOpenStudent={setSelectedStudentIdx}
              onNotify={notify}
            />
          )}

          {activeTab === 'promedios' && (
            <AveragesView
              estudiantes={estudiantes}
              trimestreActual={trimestreActual}
              obtenerPromedioMateria={obtenerPromedioMateria}
              evaluarHabitos={evaluarHabitos}
              onOpenStudent={setSelectedStudentIdx}
              onNotify={notify}
            />
          )}

          {activeTab === 'seguimiento' && (
            <FollowUpView
              alerts={studentAlerts}
              trimestreActual={trimestreActual}
              seguimientoData={seguimientoData}
              onUpdateRecord={handleUpdateFollowUp}
              onOpenNotification={(alert, mode) =>
                setNotificationTarget({ alert, mode })
              }
              onOpenStudent={setSelectedStudentIdx}
              onNotify={notify}
            />
          )}

          {activeTab === 'resumenRendimiento' && (
            <PerformanceView
              studentCount={estudiantes.length}
              obtenerPromedioMateria={obtenerPromedioMateria}
            />
          )}

          {activeTab === 'horario' && (
            <ScheduleView
              horarioData={horarioData}
              onUpdateRow={handleUpdateScheduleRow}
              onReset={handleResetHorario}
            />
          )}

          {activeTab === 'estadisticas' && (
            <StatisticsView
              generalStats={generalStats}
              distribucionEdad={distribucionEdad}
              condicionBreakdown={condicionBreakdown}
              trimestreActual={trimestreActual}
              studentCount={estudiantes.length}
              obtenerPromedioMateria={obtenerPromedioMateria}
            />
          )}

          {activeTab === 'configuracion' && (
            <SettingsView
              institution={institution}
              onChangeInstitution={setInstitution}
              onExportJSON={handleExportJSON}
              onImportJSON={handleImportJSON}
              onPrint={() => window.print()}
            />
          )}
        </main>
      </div>

      {/* Student Profile Drawer */}
      <StudentDrawer
        student={selectedStudent}
        studentIndex={selectedStudentIdx}
        studentAlert={selectedStudentAlert}
        anioLectivo={institution.anioLectivo}
        trimestreActual={trimestreActual}
        onClose={() => setSelectedStudentIdx(null)}
        onUpdate={handleUpdateStudent}
        onDelete={handleDeleteStudent}
        onOpenNotification={(alert, mode) =>
          setNotificationTarget({ alert, mode })
        }
        getSubjectAverage={obtenerPromedioMateria}
        getAttendanceStats={calcularEstadisticasEstudiante}
        getHabitsDiagnosis={evaluarHabitos}
        getHabitsScore={calcularPuntajeHabitos}
      />

      {/* Parent Notification Modal (WhatsApp / Official Written Notice) */}
      <NotificationModal
        alert={notificationTarget?.alert ?? null}
        institution={institution}
        trimestreActual={trimestreActual}
        record={
          notificationTarget
            ? seguimientoData[`T${trimestreActual}_${notificationTarget.alert.estIdx}`] || {
                status: 'pendiente',
              }
            : { status: 'pendiente' }
        }
        initialMode={notificationTarget?.mode ?? 'whatsapp'}
        onClose={() => setNotificationTarget(null)}
        onSaveRecord={(next) => {
          if (notificationTarget) {
            handleUpdateFollowUp(
              `T${trimestreActual}_${notificationTarget.alert.estIdx}`,
              next
            );
          }
        }}
        onNotify={notify}
      />

      {/* In-App Confirm Modal */}
      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        danger={confirmState.danger}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />

      {/* Toast Notification */}
      <Toast toast={toast} />
    </div>
  );
}
