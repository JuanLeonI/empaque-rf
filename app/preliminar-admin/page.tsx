"use client";
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import GuardiaSesion from '@/components/GuardiaSesion';
import {
  LogOut,
  RefreshCcw,
  Plus,
  Pencil,
  Trash2,
  Printer,
  Copy,
  BarChart3,
  FileSpreadsheet,
  Users,
  Calendar,
  Sprout,
  Truck,
  CheckCircle2,
  AlertCircle,
  X,
  Layers,
  PieChart
} from 'lucide-react';

interface Preliminar {
  id: number;
  fecha: string;
  hora_acarreo: string;
  inspector_id: string;
  nombre_inspector?: string;
  producto: string;
  variedad: string;
  etapa: string;
  cuadro: string;
  peso_neto_kg: number | string;
  temperatura_c: number | string;
  total_fruta_pz: number | string;
  pz_primera: number | string;
  pct_primera: number | string;
  pz_segunda: number | string;
  pct_segunda: number | string;
  pz_rezaga: number | string;
  pct_rezaga: number | string;
  tamanos_pz?: Record<string, number> | null;
  defectos_segunda_pz?: Record<string, number> | null;
  defectos_rezaga_pz?: Record<string, number> | null;
  cajas_pronosticadas?: number | string;
  cajas_recibidas?: number | string;
  observaciones?: string;
  manifiesto?: string;
  lote?: string;
  transporte?: string;
}

interface EtapaProcesoData {
  etapaLabel: string;
  cuadrosTexto: string;
  acarreo: number;
  invAnterior: number;
  procesado: number;
  invActual: number;
  empacado: number;
  cal1_14x2: number;
  cal1_8x35: number;
  cal1_fancy: number;
  cal1_medium: number;
  cal1_large: number;
  cal2_fancy: number;
  cal2_medium: number;
  rezagaCajas: number;
  rezagaKgm: number;
  productividadCajas: number;
  productividadKgm: number;
  tamResumen_xf: number;
  tamResumen_f: number;
  tamResumen_m: number;
  tamResumen_l: number;
  factorConversion: number;
}

interface ProcesoPorProducto {
  producto: string;
  variedadesTexto: string;
  fechaTexto: string;
  totalKg: number;
  totalCajasPron: number;
  totalCajasRec: number;
  tiempoLinea: string;
  fcGlobal: string;
  indicaciones: string;
  notas: string;
  etapa2: EtapaProcesoData;
  etapa3: EtapaProcesoData;
}

interface TemaProducto {
  hex: string;
  pill: string;
  banner: string;
  card: string;
  accentText: string;
}

const CAPTURISTAS_PRELIMINAR = [
  { id: '200', nombre: 'Joel' },
  { id: '005', nombre: 'Antonio' },
  { id: '006', nombre: 'José Juan' }
];

const CATALOGO_PRODUCTOS: Record<string, {
  variedades: string[];
  etapas: { nombre: string; cuadros: string[] }[];
}> = {
  "Zucchini": {
    variedades: ["Alessandra", "Monarca", "Züc-Elite"],
    etapas: [
      { nombre: "Etapa - 1", cuadros: ["9-4", "9-5", "9-6", "9-7", "9-8", "9-3"] },
      { nombre: "Etapa - 2", cuadros: ["4", "5", "3-4", "3-5", "3-6", "3-3"] },
      { nombre: "Etapa - 3", cuadros: ["12-5", "12-6", "12-7", "12-8", "12-4"] }
    ]
  },
  "Calabaza Amarilla": {
    variedades: ["Grand Priz", "Multipack"],
    etapas: [
      { nombre: "Etapa - 1", cuadros: ["9-1", "9-2"] },
      { nombre: "Etapa - 2", cuadros: ["3-1", "3-2", "6", "8-10", "8-11", "8-12"] },
      { nombre: "Etapa - 3", cuadros: ["12-1", "12-2"] }
    ]
  },
  "Pepino": {
    variedades: ["Azulan", "Hércules"],
    etapas: [
      { nombre: "Etapa - 1", cuadros: ["8-1", "8-2", "8-3", "8-4", "8-5", "8-6"] },
      { nombre: "Etapa - 2", cuadros: ["8-7", "8-8", "8-9"] }
    ]
  },
  "Sandía": {
    variedades: ["Crimson Sweet", "Seedless"],
    etapas: [
      { nombre: "Etapa - 1", cuadros: ["S-1", "S-2"] },
      { nombre: "Etapa - 2", cuadros: ["S-3", "S-4"] }
    ]
  },
  "Sandía Mini": {
    variedades: ["Mini Love", "Extrema"],
    etapas: [
      { nombre: "Etapa - 1", cuadros: ["SM-1", "SM-2"] }
    ]
  },
  "Berenjena": {
    variedades: ["Classic", "Noche Oscura"],
    etapas: [
      { nombre: "Etapa - 1", cuadros: ["B-1", "B-2"] }
    ]
  },
  "Butternut": {
    variedades: ["Waltham", "Atlas"],
    etapas: [{ nombre: "Etapa Única", cuadros: ["D-1", "D-2", "D-3", "11-4", "11-5", "11-6", "11-7", "11-8", "11-9"] }]
  },
  "Delicata": {
    variedades: ["Honey Boat", "Bush Delicata"],
    etapas: [{ nombre: "Etapa Única", cuadros: ["D-4", "D-5"] }]
  },
  "Acorn": {
    variedades: ["Table Queen", "Honey Bear"],
    etapas: [{ nombre: "Etapa Única", cuadros: ["A-1", "A-2"] }]
  },
  "Spaghetti": {
    variedades: ["Tivoli", "Vegetable Spaghetti"],
    etapas: [{ nombre: "Etapa Única", cuadros: ["SP-1", "SP-2"] }]
  },
  "Kabocha": {
    variedades: ["Sunshine", "Sweet Mama"],
    etapas: [{ nombre: "Etapa Única", cuadros: ["K-1", "K-2"] }]
  }
};

const TAMAÑOS_POR_PRODUCTO: Record<string, string[]> = {
  "Zucchini": ["X.FANCY", "FANCY", "MEDIUM", "LARGE", "X.LARGE"],
  "Calabaza Amarilla": ["X.FANCY", "FANCY", "MEDIUM", "LARGE", "MENOR A XF"],
  "Pepino": ["42", "36", "30", "24", "MENOR A 42"],
  "Sandía": ["AGUSTIN", "GRANEL", "STANDARD"],
  "Sandía Mini": ["MINI 5", "MINI 6", "MINI 8"],
  "Berenjena": ["FANCY", "CHOICE", "JUMBO"],
  "Butternut": ["LARGE", "MEDIUM", "SMALL"],
  "Delicata": ["STANDARD", "LARGE"],
  "Acorn": ["MEDIUM", "LARGE"],
  "Spaghetti": ["MEDIUM", "LARGE"],
  "Kabocha": ["MEDIUM", "LARGE"]
};

const DEFECTOS_SEGUNDA_POR_PRODUCTO: Record<string, string[]> = {
  "Zucchini": [
    "LACRADO",
    "COLOR BAJO CACHETEADO",
    "DEFORME",
    "DAÑO X PROTUBERANCIA",
    "GOLPE #2",
    "DAÑO X HOJA",
    "PITTING #2",
    "FLOR EN ZUCCHINI",
    "TAMAÑO MENOR A 7\""
  ],
  "Pepino": [
    "LACRADO #2",
    "BAJO DIAMETRO",
    "BAJO COLOR",
    "FUERA DE TAMAÑO",
    "DEFORME",
    "S/QUICHI",
    "DAÑO DE HOJA",
    "PUNTAS DELGADAS",
    "GOLPE",
    "FLOR EN PEPINO"
  ],
  "Calabaza Amarilla": [
    "LACRADO #2",
    "COLOR BAJO",
    "DEFORME",
    "DAÑO X HOJA",
    "CURBO",
    "DAÑO X GOLPE #2",
    "VIROSIS 2",
    "CURVOS",
    "DAÑO #2",
    "VIROSIS #1"
  ]
};

const DEFECTOS_SEGUNDA_DEFAULT = [
  "LACRADO",
  "COLOR BAJO CACHETEADO",
  "DEFORME",
  "DAÑO X PROTUBERANCIA",
  "GOLPE #2",
  "DAÑO X HOJA",
  "PITTING #2",
  "BAJO DIAMETRO",
  "FLOR EN FRUTA"
];

const DEFECTOS_REZAGA_POR_PRODUCTO: Record<string, string[]> = {
  "Zucchini": [
    "PITTING",
    "AMARILLO CACHETEADO",
    "MALFORMACION",
    "LACRADO",
    "DAÑO MECANICO",
    "DAÑO X PECIOLO",
    "DESHIDRATACION",
    "DEFORME",
    "PASADA",
    "CUCHILLO",
    "DAÑO X PLAGA"
  ],
  "Pepino": [
    "DAÑO MECANICO",
    "DEFORME",
    "MALFORMACION",
    "LACRADO",
    "DAÑO X PLAGA",
    "DESHIDRATACION",
    "BAJO DIAMETRO"
  ],
  "Calabaza Amarilla": [
    "DAÑO MECANICO",
    "DEFORME",
    "CURBO",
    "LACRADO",
    "MALFORMACION",
    "PUDRICION",
    "DAÑO X PECIOLO",
    "PASADO"
  ]
};

const DEFECTOS_REZAGA_DEFAULT = [
  "PITTING",
  "AMARILLO CACHETEADO",
  "MALFORMACION",
  "LACRADO",
  "DAÑO MECANICO",
  "DAÑO X PECIOLO",
  "DESHIDRATACION",
  "DEFORME",
  "PASADA",
  "CUCHILLO",
  "DAÑO X PLAGA",
  "BAJO DIAMETRO"
];

const TEMAS_PRODUCTO: Record<string, TemaProducto> = {
  "Zucchini": {
    hex: '#d97706',
    pill: 'bg-amber-100 text-amber-950 border-amber-400',
    banner: 'bg-amber-50 border-amber-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-amber-800'
  },
  "Calabaza Amarilla": {
    hex: '#eab308',
    pill: 'bg-yellow-100 text-yellow-950 border-yellow-400',
    banner: 'bg-yellow-50 border-yellow-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-yellow-800'
  },
  "Pepino": {
    hex: '#16a34a',
    pill: 'bg-emerald-100 text-emerald-950 border-emerald-400',
    banner: 'bg-emerald-50 border-emerald-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-emerald-800'
  },
  "Sandía": {
    hex: '#dc2626',
    pill: 'bg-red-100 text-red-950 border-red-400',
    banner: 'bg-red-50 border-red-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-red-800'
  },
  "Sandía Mini": {
    hex: '#9f1239',
    pill: 'bg-rose-100 text-rose-950 border-rose-400',
    banner: 'bg-rose-50 border-rose-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-rose-900'
  },
  "Berenjena": {
    hex: '#7e22ce',
    pill: 'bg-purple-100 text-purple-950 border-purple-400',
    banner: 'bg-purple-50 border-purple-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-purple-900'
  },
  "Butternut": {
    hex: '#a88961',
    pill: 'bg-stone-100 text-stone-900 border-stone-400',
    banner: 'bg-stone-50 border-stone-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-stone-800'
  },
  "Delicata": {
    hex: '#059669',
    pill: 'bg-teal-100 text-teal-950 border-teal-400',
    banner: 'bg-teal-50 border-teal-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-teal-900'
  },
  "Acorn": {
    hex: '#2563eb',
    pill: 'bg-blue-100 text-blue-950 border-blue-400',
    banner: 'bg-blue-50 border-blue-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-blue-900'
  },
  "Spaghetti": {
    hex: '#78350f',
    pill: 'bg-orange-100 text-orange-950 border-orange-400',
    banner: 'bg-orange-50 border-orange-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-orange-950'
  },
  "Kabocha": {
    hex: '#166534',
    pill: 'bg-lime-100 text-lime-950 border-lime-500',
    banner: 'bg-lime-50 border-lime-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-lime-900'
  }
};

const obtenerTemaCultivo = (producto: string): TemaProducto => {
  if (TEMAS_PRODUCTO[producto]) return TEMAS_PRODUCTO[producto];
  const p = (producto || '').toLowerCase();
  const matchKey = Object.keys(TEMAS_PRODUCTO).find(k => p.includes(k.toLowerCase()));
  if (matchKey) return TEMAS_PRODUCTO[matchKey];
  return {
    hex: '#0284c7',
    pill: 'bg-sky-100 text-sky-950 border-sky-400',
    banner: 'bg-sky-50 border-sky-300 text-slate-900',
    card: 'border-slate-200 bg-white',
    accentText: 'text-sky-900'
  };
};

const obtenerDefectosSegundaBase = (producto: string) =>
  DEFECTOS_SEGUNDA_POR_PRODUCTO[producto] || DEFECTOS_SEGUNDA_DEFAULT;

const obtenerDefectosRezagaBase = (producto: string) =>
  DEFECTOS_REZAGA_POR_PRODUCTO[producto] || DEFECTOS_REZAGA_DEFAULT;

const sumarMapa = (mapa?: Record<string, number> | null): number => {
  if (!mapa) return 0;
  return Object.values(mapa).reduce((acc, val) => acc + Number(val || 0), 0);
};

const parseEnteroInput = (raw: string): number => {
  const limpio = raw.replace(/^0+(?=\d)/, '');
  const n = parseInt(limpio, 10);
  return Number.isNaN(n) || n < 0 ? 0 : n;
};

const obtenerNumeroSemana = (fechaStr?: string): string => {
  if (!fechaStr) return '—';
  const base = new Date(`${fechaStr.split('T')[0]}T12:00:00`);
  if (Number.isNaN(base.getTime())) return '—';
  const inicioAno = new Date(base.getFullYear(), 0, 1);
  const dias = Math.floor((base.getTime() - inicioAno.getTime()) / 86400000);
  return String(Math.ceil((dias + inicioAno.getDay() + 1) / 7));
};

const obtenerCalidadesEfectivas = (reg: {
  total_fruta_pz?: number | string;
  pz_primera?: number | string;
  pz_segunda?: number | string;
  pz_rezaga?: number | string;
  defectos_segunda_pz?: Record<string, number> | null;
  defectos_rezaga_pz?: Record<string, number> | null;
}) => {
  const total = Number(reg.total_fruta_pz || 0);
  const sumaDefSegunda = sumarMapa(reg.defectos_segunda_pz);
  const sumaDefRezaga = sumarMapa(reg.defectos_rezaga_pz);

  const hasDefSegunda = Object.keys(reg.defectos_segunda_pz || {}).length > 0 && sumaDefSegunda > 0;
  const hasDefRezaga = Object.keys(reg.defectos_rezaga_pz || {}).length > 0 && sumaDefRezaga > 0;

  const pzSegunda = hasDefSegunda ? sumaDefSegunda : Number(reg.pz_segunda || 0);
  const pzRezaga = hasDefRezaga ? sumaDefRezaga : Number(reg.pz_rezaga || 0);

  let pzPrimera = Number(reg.pz_primera || 0);
  if (total > 0 && (hasDefSegunda || hasDefRezaga)) {
    pzPrimera = Math.max(0, Number((total - pzSegunda - pzRezaga).toFixed(2)));
  }

  return {
    pzPrimera,
    pzSegunda,
    pzRezaga,
    sumaDefSegunda,
    sumaDefRezaga
  };
};

const emptyEtapaProceso = (etapaLabel: string): EtapaProcesoData => ({
  etapaLabel,
  cuadrosTexto: '',
  acarreo: 0,
  invAnterior: 0,
  procesado: 0,
  invActual: 0,
  empacado: 0,
  cal1_14x2: 0,
  cal1_8x35: 0,
  cal1_fancy: 0,
  cal1_medium: 0,
  cal1_large: 0,
  cal2_fancy: 0,
  cal2_medium: 0,
  rezagaCajas: 0,
  rezagaKgm: 0,
  productividadCajas: 0,
  productividadKgm: 0,
  tamResumen_xf: 0,
  tamResumen_f: 0,
  tamResumen_m: 0,
  tamResumen_l: 0,
  factorConversion: 1
});

const crearProcesoDesdeRegistros = (producto: string, items: Preliminar[]): ProcesoPorProducto => {
  const cuadros = Array.from(new Set(items.map(r => r.cuadro).filter(Boolean))).join(', ');
  const variedades = Array.from(new Set(items.map(r => r.variedad).filter(Boolean))).join(', ') || 'Todas';
  const fechas = Array.from(new Set(items.map(r => String(r.fecha || '').split('T')[0]).filter(Boolean))).join(', ') || '—';

  const acum = items.reduce(
    (acc, item) => {
      const cal = obtenerCalidadesEfectivas(item);
      acc.totalPz += Number(item.total_fruta_pz || 0);
      acc.primPz += cal.pzPrimera;
      acc.segPz += cal.pzSegunda;
      acc.rezPz += cal.pzRezaga;
      acc.kgTotal += Number(item.peso_neto_kg || 0);
      acc.cajasPron += Number(item.cajas_pronosticadas || 0);
      acc.cajasRec += Number(item.cajas_recibidas || 0);
      Object.entries(item.tamanos_pz || {}).forEach(([k, v]) => {
        const key = k.toUpperCase();
        acc.tamanos[key] = (acc.tamanos[key] || 0) + Number(v || 0);
      });
      return acc;
    },
    {
      totalPz: 0,
      primPz: 0,
      segPz: 0,
      rezPz: 0,
      kgTotal: 0,
      cajasPron: 0,
      cajasRec: 0,
      tamanos: {} as Record<string, number>
    }
  );

  const totalPzInt = Math.round(acum.totalPz);
  const primPzInt = Math.round(acum.primPz);
  const segPzInt = Math.round(acum.segPz);
  const rezPzInt = Math.round(acum.rezPz);
  const kgTotalNum = Number(acum.kgTotal.toFixed(2));
  const kgEntero = Math.round(acum.kgTotal);
  const obsTexto = Array.from(new Set(items.map(r => (r.observaciones || '').trim()).filter(Boolean))).join(' · ');

  return {
    producto,
    variedadesTexto: variedades,
    fechaTexto: fechas,
    totalKg: kgTotalNum,
    totalCajasPron: Math.round(acum.cajasPron),
    totalCajasRec: Math.round(acum.cajasRec),
    tiempoLinea: '',
    fcGlobal: '',
    indicaciones: '',
    notas: obsTexto,
    etapa2: {
      ...emptyEtapaProceso('ETAPA #2'),
      cuadrosTexto: cuadros,
      acarreo: totalPzInt,
      procesado: totalPzInt,
      empacado: primPzInt,
      cal1_fancy: Math.round(acum.tamanos['FANCY'] || 0),
      cal1_medium: Math.round(acum.tamanos['MEDIUM'] || 0),
      cal1_large: Math.round(acum.tamanos['LARGE'] || 0),
      cal2_fancy: segPzInt,
      rezagaCajas: rezPzInt,
      rezagaKgm: kgEntero,
      productividadCajas: primPzInt,
      productividadKgm: kgEntero,
      tamResumen_xf: Math.round(acum.tamanos['X.FANCY'] || acum.tamanos['XF'] || 0),
      tamResumen_f: Math.round(acum.tamanos['FANCY'] || acum.tamanos['F'] || 0),
      tamResumen_m: Math.round(acum.tamanos['MEDIUM'] || acum.tamanos['M'] || 0),
      tamResumen_l: Math.round(acum.tamanos['LARGE'] || acum.tamanos['L'] || 0)
    },
    etapa3: emptyEtapaProceso('ETAPA #3')
  };
};

const emptyForm = () => ({
  fecha: '',
  hora_acarreo: '',
  inspector_id: '200',
  nombre_inspector: 'Joel',
  producto: 'Zucchini',
  variedad: 'Alessandra',
  etapa: 'Etapa - 2',
  cuadro: '5',
  peso_neto_kg: '' as string | number,
  temperatura_c: '' as string | number,
  total_fruta_pz: '' as string | number,
  pz_primera: '' as string | number,
  pz_segunda: '' as string | number,
  pz_rezaga: '' as string | number,
  cajas_pronosticadas: '' as string | number,
  cajas_recibidas: '' as string | number,
  observaciones: '',
  manifiesto: '',
  lote: '',
  transporte: '',
  tamanos_pz: {} as Record<string, number>,
  defectos_segunda_pz: {} as Record<string, number>,
  defectos_rezaga_pz: {} as Record<string, number>
});

const obtenerFechaHoraActual = () => {
  const hoy = new Date();
  return {
    fecha: hoy.toISOString().split('T')[0],
    hora_acarreo: hoy.toTimeString().split(' ')[0].substring(0, 5)
  };
};

const calcularPorcentaje = (pz: number | string, total: number | string): string => {
  const nPz = Number(pz || 0);
  const nTotal = Number(total || 0);
  if (nTotal <= 0) return '0.0';
  return ((nPz / nTotal) * 100).toFixed(1);
};

const nombreCapturistaPorId = (id: string, nombre?: string): string => {
  const cleanId = String(id || '').trim();
  if (cleanId === '005') return 'Antonio (005)';
  if (cleanId === '006') return 'José Juan (006)';
  if (cleanId === '200') return 'Joel (200)';
  return nombre ? `${nombre} (${cleanId})` : cleanId || 'Sin asignar';
};

const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians)
  };
};

const describeDonutArc = (
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number
) => {
  const startOuter = polarToCartesian(cx, cy, outerR, endAngle);
  const endOuter = polarToCartesian(cx, cy, outerR, startAngle);
  const startInner = polarToCartesian(cx, cy, innerR, endAngle);
  const endInner = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M', startOuter.x, startOuter.y,
    'A', outerR, outerR, 0, largeArcFlag, 0, endOuter.x, endOuter.y,
    'L', endInner.x, endInner.y,
    'A', innerR, innerR, 0, largeArcFlag, 1, startInner.x, startInner.y,
    'Z'
  ].join(' ');
};

export default function PreliminarAdminPage() {
  const router = useRouter();
  const [usuarioId, setUsuarioId] = useState<string>('200');
  const [usuarioNombre, setUsuarioNombre] = useState<string>('Joel');

  const [registros, setRegistros] = useState<Preliminar[]>([]);
  const [loading, setLoading] = useState(true);
  const [notificacion, setNotificacion] = useState<{ tipo: 'exito' | 'error'; mensaje: string } | null>(null);

  const [registroPorEliminar, setRegistroPorEliminar] = useState<Preliminar | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const [agrupacionVista, setAgrupacionVista] = useState<'capturista' | 'dia' | 'variedad'>('capturista');

  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroProducto, setFiltroProducto] = useState('');
  const [filtroVariedad, setFiltroVariedad] = useState('');
  const [filtroInspector, setFiltroInspector] = useState('');

  const [seleccionadosIds, setSeleccionadosIds] = useState<number[]>([]);
  const [mostrarReporteGeneral, setMostrarReporteGeneral] = useState(false);

  const [procesosEditadosPorProducto, setProcesosEditadosPorProducto] = useState<Record<string, ProcesoPorProducto>>({});

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [nuevoDefectoSegunda, setNuevoDefectoSegunda] = useState('');
  const [nuevoDefectoRezaga, setNuevoDefectoRezaga] = useState('');

  const [reporteSeleccionado, setReporteSeleccionado] = useState<Preliminar | null>(null);

  const mostrarAlerta = useCallback((mensaje: string, tipo: 'exito' | 'error' = 'exito') => {
    setNotificacion({ mensaje, tipo });
    setTimeout(() => setNotificacion(null), 3200);
  }, []);

  const cargarRegistros = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/preliminares');
      const data = await res.json();
      if (Array.isArray(data)) {
        setRegistros(data);
      }
    } catch (err) {
      console.error('Error al cargar preliminares:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/preliminares')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data)) {
          setRegistros(data);
        }
      })
      .catch((err) => {
        if (active) console.error('Error al cargar preliminares:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const actualizarDefectosSegunda = (nuevoMapa: Record<string, number>) => {
    setFormData(prev => {
      const total = Number(prev.total_fruta_pz || 0);
      const sumaSegunda = sumarMapa(nuevoMapa);
      const rezActual = Number(prev.pz_rezaga || 0);
      const nuevaPrimera = total > 0 ? Math.max(0, Number((total - sumaSegunda - rezActual).toFixed(2))) : prev.pz_primera;
      return {
        ...prev,
        defectos_segunda_pz: nuevoMapa,
        pz_segunda: sumaSegunda,
        pz_primera: nuevaPrimera
      };
    });
  };

  const actualizarDefectosRezaga = (nuevoMapa: Record<string, number>) => {
    setFormData(prev => {
      const total = Number(prev.total_fruta_pz || 0);
      const sumaRezaga = sumarMapa(nuevoMapa);
      const segActual = Number(prev.pz_segunda || 0);
      const nuevaPrimera = total > 0 ? Math.max(0, Number((total - segActual - sumaRezaga).toFixed(2))) : prev.pz_primera;
      return {
        ...prev,
        defectos_rezaga_pz: nuevoMapa,
        pz_rezaga: sumaRezaga,
        pz_primera: nuevaPrimera
      };
    });
  };

  const variedadesDisponiblesFiltro = useMemo(() => {
    if (filtroProducto && CATALOGO_PRODUCTOS[filtroProducto]) {
      return CATALOGO_PRODUCTOS[filtroProducto].variedades;
    }
    return Array.from(new Set(registros.map(r => r.variedad).filter(Boolean)));
  }, [filtroProducto, registros]);

  const registrosFiltrados = useMemo(() => {
    return registros.filter(r => {
      const fechaStr = String(r.fecha || '').split('T')[0];
      if (filtroFecha && fechaStr !== filtroFecha) return false;
      if (filtroProducto && r.producto !== filtroProducto) return false;
      if (filtroVariedad && r.variedad !== filtroVariedad) return false;
      if (filtroInspector && String(r.inspector_id).trim() !== filtroInspector) return false;
      return true;
    });
  }, [registros, filtroFecha, filtroProducto, filtroVariedad, filtroInspector]);

  const registrosReporteGeneral = useMemo(() => {
    if (seleccionadosIds.length > 0) {
      return registrosFiltrados.filter(r => seleccionadosIds.includes(r.id));
    }
    return registrosFiltrados;
  }, [registrosFiltrados, seleccionadosIds]);

  const registrosPorProducto = useMemo(() => {
    const mapa: Record<string, Preliminar[]> = {};
    registrosReporteGeneral.forEach(item => {
      const prod = item.producto || 'Sin Producto';
      if (!mapa[prod]) mapa[prod] = [];
      mapa[prod].push(item);
    });
    return mapa;
  }, [registrosReporteGeneral]);

  const productosEnReporte = useMemo(() => Object.keys(registrosPorProducto), [registrosPorProducto]);

  const procesosBasePorProducto = useMemo(() => {
    const baseMap: Record<string, ProcesoPorProducto> = {};
    productosEnReporte.forEach(prod => {
      baseMap[prod] = crearProcesoDesdeRegistros(prod, registrosPorProducto[prod] || []);
    });
    return baseMap;
  }, [productosEnReporte, registrosPorProducto]);

  const procesosEfectivosPorProducto = useMemo(() => {
    const efectivos: Record<string, ProcesoPorProducto> = {};
    productosEnReporte.forEach(prod => {
      const baseFresh = procesosBasePorProducto[prod];
      const editado = procesosEditadosPorProducto[prod];
      if (!baseFresh) return;
      if (editado) {
        efectivos[prod] = {
          ...editado,
          variedadesTexto: baseFresh.variedadesTexto,
          fechaTexto: baseFresh.fechaTexto,
          totalKg: baseFresh.totalKg,
          totalCajasPron: baseFresh.totalCajasPron,
          totalCajasRec: baseFresh.totalCajasRec
        };
      } else {
        efectivos[prod] = baseFresh;
      }
    });
    return efectivos;
  }, [productosEnReporte, procesosBasePorProducto, procesosEditadosPorProducto]);

  const actualizarProcesoProducto = useCallback((prod: string, updater: (actual: ProcesoPorProducto) => ProcesoPorProducto) => {
    setProcesosEditadosPorProducto(prev => {
      const actual = prev[prod] || procesosEfectivosPorProducto[prod] || crearProcesoDesdeRegistros(prod, registrosPorProducto[prod] || []);
      return {
        ...prev,
        [prod]: updater(actual)
      };
    });
  }, [procesosEfectivosPorProducto, registrosPorProducto]);

  const autorrellenarProductosDesdePreliminares = useCallback(() => {
    setProcesosEditadosPorProducto(prev => {
      const siguientes: Record<string, ProcesoPorProducto> = {};
      productosEnReporte.forEach(prod => {
        const baseGenerada = crearProcesoDesdeRegistros(prod, registrosPorProducto[prod] || []);
        const anterior = prev[prod];
        siguientes[prod] = {
          ...baseGenerada,
          tiempoLinea: anterior?.tiempoLinea || '',
          fcGlobal: anterior?.fcGlobal || '',
          indicaciones: anterior?.indicaciones || ''
        };
      });
      return siguientes;
    });
    mostrarAlerta('Totales de KG, cajas y tablas autorrellenados por producto.', 'exito');
  }, [productosEnReporte, registrosPorProducto, mostrarAlerta]);

  const totalesReporteGeneral = useMemo(() => {
    return registrosReporteGeneral.reduce(
      (acc, item) => {
        const cal = obtenerCalidadesEfectivas(item);
        acc.totalRegistros += 1;
        acc.pesoKg += Number(item.peso_neto_kg || 0);
        acc.totalFrutaPz += Number(item.total_fruta_pz || 0);
        acc.pzPrimera += cal.pzPrimera;
        acc.pzSegunda += cal.pzSegunda;
        acc.pzRezaga += cal.pzRezaga;
        acc.cajasPronosticadas += Number(item.cajas_pronosticadas || 0);
        acc.cajasRecibidas += Number(item.cajas_recibidas || 0);
        return acc;
      },
      {
        totalRegistros: 0,
        pesoKg: 0,
        totalFrutaPz: 0,
        pzPrimera: 0,
        pzSegunda: 0,
        pzRezaga: 0,
        cajasPronosticadas: 0,
        cajasRecibidas: 0
      }
    );
  }, [registrosReporteGeneral]);

  const gruposOrganizados = useMemo(() => {
    const mapa: Record<string, { titulo: string; items: Preliminar[]; totalPeso: number; totalPz: number }> = {};

    registrosFiltrados.forEach((r) => {
      let clave = '';
      let titulo = '';
      if (agrupacionVista === 'capturista') {
        clave = String(r.inspector_id || 'sin-id').trim();
        titulo = nombreCapturistaPorId(clave, r.nombre_inspector);
      } else if (agrupacionVista === 'dia') {
        clave = String(r.fecha || '').split('T')[0] || 'Sin fecha';
        titulo = `Día: ${clave}`;
      } else {
        clave = `${r.producto || 'Producto'} — ${r.variedad || 'General'}`;
        titulo = clave;
      }

      if (!mapa[clave]) {
        mapa[clave] = { titulo, items: [], totalPeso: 0, totalPz: 0 };
      }
      mapa[clave].items.push(r);
      mapa[clave].totalPeso += Number(r.peso_neto_kg || 0);
      mapa[clave].totalPz += Number(r.total_fruta_pz || 0);
    });

    return Object.values(mapa);
  }, [registrosFiltrados, agrupacionVista]);

  const resumenGraficas = useMemo(() => {
    return Object.values(
      registrosReporteGeneral.reduce((acc, item) => {
        const prod = item.producto || 'Sin Producto';
        const fecha = String(item.fecha || '').split('T')[0] || '—';
        const key = `${prod} (${fecha})`;
        if (!acc[key]) {
          acc[key] = {
            etiqueta: key,
            producto: prod,
            fecha,
            pronosticadas: 0,
            recibidas: 0,
            pesoKg: 0,
            color: obtenerTemaCultivo(prod).hex
          };
        }
        acc[key].pronosticadas += Number(item.cajas_pronosticadas || 0);
        acc[key].recibidas += Number(item.cajas_recibidas || 0);
        acc[key].pesoKg += Number(item.peso_neto_kg || 0);
        return acc;
      }, {} as Record<string, { etiqueta: string; producto: string; fecha: string; pronosticadas: number; recibidas: number; pesoKg: number; color: string }>)
    );
  }, [registrosReporteGeneral]);

  const maxBarras = Math.max(
    1,
    ...resumenGraficas.flatMap(g => [g.pronosticadas, g.recibidas])
  );

  const segmentosPastel = useMemo(() => {
    const itemsConCumplimiento = resumenGraficas.map(g => {
      const pct = g.pronosticadas > 0
        ? Math.round((g.recibidas / g.pronosticadas) * 100)
        : (g.recibidas > 0 ? 100 : 0);
      return {
        ...g,
        pct
      };
    });

    const totalPeso = itemsConCumplimiento.reduce((acc, item) => acc + Math.max(0, item.pct), 0);
    let cursorAngulo = 0;

    const arcos = itemsConCumplimiento.map(item => {
      const proporcion = totalPeso > 0
        ? Math.max(0, item.pct) / totalPeso
        : 1 / Math.max(1, itemsConCumplimiento.length);
      const startAngle = cursorAngulo;
      const sweep = proporcion * 360;
      const endAngle = cursorAngulo + sweep;
      cursorAngulo = endAngle;

      return {
        ...item,
        startAngle,
        endAngle,
        esCirculoCompleto: sweep >= 359.9
      };
    });

    return { arcos };
  }, [resumenGraficas]);

  const toggleSeleccion = (id: number) => {
    setSeleccionadosIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const abrirCrear = () => {
    setEditandoId(null);
    setNuevoDefectoSegunda('');
    setNuevoDefectoRezaga('');
    const ahora = obtenerFechaHoraActual();
    const base = {
      ...emptyForm(),
      fecha: ahora.fecha,
      hora_acarreo: ahora.hora_acarreo,
      inspector_id: '200',
      nombre_inspector: 'Joel'
    };
    const tamObj: Record<string, number> = {};
    (TAMAÑOS_POR_PRODUCTO[base.producto] || []).forEach(t => { tamObj[t] = 0; });
    base.tamanos_pz = tamObj;
    setFormData(base);
    setModalAbierto(true);
  };

  const abrirEditar = (reg: Preliminar) => {
    setEditandoId(reg.id);
    setNuevoDefectoSegunda('');
    setNuevoDefectoRezaga('');
    const idClean = String(reg.inspector_id || '200').trim();
    const capturistaMatch = CAPTURISTAS_PRELIMINAR.find(c => c.id === idClean);
    const cal = obtenerCalidadesEfectivas(reg);
    setFormData({
      fecha: String(reg.fecha || '').split('T')[0],
      hora_acarreo: reg.hora_acarreo || '',
      inspector_id: idClean,
      nombre_inspector: capturistaMatch?.nombre || reg.nombre_inspector || 'Joel',
      producto: reg.producto || 'Zucchini',
      variedad: reg.variedad || '',
      etapa: reg.etapa || '',
      cuadro: reg.cuadro || '',
      peso_neto_kg: reg.peso_neto_kg ?? '',
      temperatura_c: reg.temperatura_c ?? '',
      total_fruta_pz: reg.total_fruta_pz ?? '',
      pz_primera: cal.pzPrimera,
      pz_segunda: cal.pzSegunda,
      pz_rezaga: cal.pzRezaga,
      cajas_pronosticadas: reg.cajas_pronosticadas ?? '',
      cajas_recibidas: reg.cajas_recibidas ?? '',
      observaciones: reg.observaciones || '',
      manifiesto: reg.manifiesto || '',
      lote: reg.lote || '',
      transporte: reg.transporte || '',
      tamanos_pz: { ...(reg.tamanos_pz || {}) },
      defectos_segunda_pz: { ...(reg.defectos_segunda_pz || {}) },
      defectos_rezaga_pz: { ...(reg.defectos_rezaga_pz || {}) }
    });
    setModalAbierto(true);
  };

  const agregarDefectoSegundaModal = () => {
    const limpio = nuevoDefectoSegunda.trim().toUpperCase();
    if (!limpio) return;
    const nuevoMapa = {
      ...(formData.defectos_segunda_pz || {}),
      [limpio]: formData.defectos_segunda_pz?.[limpio] ?? 0
    };
    actualizarDefectosSegunda(nuevoMapa);
    setNuevoDefectoSegunda('');
    mostrarAlerta(`Defecto de 2ª "${limpio}" agregado al formulario.`, 'exito');
  };

  const agregarDefectoRezagaModal = () => {
    const limpio = nuevoDefectoRezaga.trim().toUpperCase();
    if (!limpio) return;
    const nuevoMapa = {
      ...(formData.defectos_rezaga_pz || {}),
      [limpio]: formData.defectos_rezaga_pz?.[limpio] ?? 0
    };
    actualizarDefectosRezaga(nuevoMapa);
    setNuevoDefectoRezaga('');
    mostrarAlerta(`Defecto de rezaga "${limpio}" agregado al formulario.`, 'exito');
  };

  const handleGuardarModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    try {
      const cal = obtenerCalidadesEfectivas(formData);
      const payload = {
        ...formData,
        pz_primera: cal.pzPrimera,
        pz_segunda: cal.pzSegunda,
        pz_rezaga: cal.pzRezaga
      };

      const url = editandoId ? `/api/preliminares/${editandoId}` : '/api/preliminares';
      const method = editandoId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        mostrarAlerta(
          editandoId ? 'Preliminar actualizado correctamente.' : 'Nuevo preliminar guardado correctamente.',
          'exito'
        );
        setModalAbierto(false);
        cargarRegistros();
      } else {
        mostrarAlerta(data.error || 'Error al guardar el preliminar.', 'error');
      }
    } catch {
      mostrarAlerta('Error de conexión al guardar.', 'error');
    } finally {
      setGuardando(false);
    }
  };

  const solicitarEliminar = (reg: Preliminar) => {
    setRegistroPorEliminar(reg);
  };

  const confirmarEliminar = async () => {
    if (!registroPorEliminar) return;
    const id = registroPorEliminar.id;
    setEliminando(true);
    try {
      const res = await fetch(`/api/preliminares/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        mostrarAlerta('Registro preliminar eliminado.', 'exito');
        if (reporteSeleccionado?.id === id) setReporteSeleccionado(null);
        setSeleccionadosIds(prev => prev.filter(item => item !== id));
        setRegistroPorEliminar(null);
        cargarRegistros();
      } else {
        mostrarAlerta(data.error || 'No se pudo eliminar el registro.', 'error');
      }
    } catch {
      mostrarAlerta('Error de conexión al eliminar.', 'error');
    } finally {
      setEliminando(false);
    }
  };

  const generarAlertaAutomatica = (reg: Preliminar): string => {
    const total = Number(reg.total_fruta_pz || 0);
    if (total <= 0) return reg.observaciones || 'Sin alertas registradas.';

    const alertas: string[] = [];
    const segObj = reg.defectos_segunda_pz || {};
    const rezObj = reg.defectos_rezaga_pz || {};

    Object.entries(segObj).forEach(([def, pz]) => {
      const pct = (Number(pz || 0) / total) * 100;
      if (pct >= 15) alertas.push(`${def} DE 2DA (${pct.toFixed(1)}%)`);
    });

    Object.entries(rezObj).forEach(([def, pz]) => {
      const pct = (Number(pz || 0) / total) * 100;
      if (pct >= 15) alertas.push(`${def} DE REZAGA (${pct.toFixed(1)}%)`);
    });

    const baseTexto = `${(reg.producto || '').toUpperCase()} CUADRO ${reg.cuadro || ''}`;
    if (alertas.length > 0) {
      return `${baseTexto} · Porcentajes altos en ${alertas.join(' y ')}`;
    }
    return reg.observaciones ? `${baseTexto} — ${reg.observaciones}` : `${baseTexto} — Sin porcentajes críticos.`;
  };

  const copiarResumenWhatsApp = async (reg: Preliminar) => {
    const alerta = generarAlertaAutomatica(reg);
    const total = Number(reg.total_fruta_pz || 0);
    const cal = obtenerCalidadesEfectivas(reg);
    const pct1 = calcularPorcentaje(cal.pzPrimera, total);
    const pct2 = calcularPorcentaje(cal.pzSegunda, total);
    const pctRez = calcularPorcentaje(cal.pzRezaga, total);

    const texto = [
      `FECHA: ${String(reg.fecha || '').split('T')[0]} | ${(reg.producto || '').toUpperCase()} (${(reg.etapa || '').toUpperCase()}) | PESO NETO: ${reg.peso_neto_kg} KG`,
      `HORA ACARREO: ${reg.hora_acarreo} | CUADRO: ${reg.cuadro} | TEMP: ${reg.temperatura_c}°C | TOTAL PZ: ${reg.total_fruta_pz}`,
      `1a. CALIDAD: ${cal.pzPrimera} (${pct1}%) | 2a. CALIDAD: ${cal.pzSegunda} (${pct2}%) | REZAGA: ${cal.pzRezaga} (${pctRez}%)`,
      alerta
    ].join('\n');

    try {
      await navigator.clipboard?.writeText(texto);
      mostrarAlerta('Resumen copiado al portapapeles.', 'exito');
    } catch {
      mostrarAlerta('No se pudo copiar automáticamente.', 'error');
    }
  };

  const confModal = CATALOGO_PRODUCTOS[formData.producto] || { variedades: [], etapas: [] };
  const etapaModalObj = confModal.etapas.find(e => e.nombre === formData.etapa) || confModal.etapas[0] || { cuadros: [] };
  const tamanosModal = TAMAÑOS_POR_PRODUCTO[formData.producto] || [];
  const listaDefectosSegundaForm = Array.from(
    new Set([...obtenerDefectosSegundaBase(formData.producto), ...Object.keys(formData.defectos_segunda_pz || {})])
  );
  const listaDefectosRezagaForm = Array.from(
    new Set([...obtenerDefectosRezagaBase(formData.producto), ...Object.keys(formData.defectos_rezaga_pz || {})])
  );

  const calForm = obtenerCalidadesEfectivas(formData);
  const fechaReporteGeneral = filtroFecha || String(registrosReporteGeneral[0]?.fecha || '').split('T')[0] || '—';
  const semanaReporteGeneral = obtenerNumeroSemana(fechaReporteGeneral !== '—' ? fechaReporteGeneral : undefined);

  const renderBloqueEtapaProceso = (
    productoNombre: string,
    etapa: EtapaProcesoData,
    onChangeEtapa: (next: EtapaProcesoData) => void
  ) => {
    const tema = obtenerTemaCultivo(productoNombre);
    const sumaCal1 = etapa.cal1_14x2 + etapa.cal1_8x35 + etapa.cal1_fancy + etapa.cal1_medium + etapa.cal1_large;
    const totalRezProd = etapa.rezagaCajas + etapa.productividadCajas;
    const pctRez = totalRezProd > 0 ? Math.round((etapa.rezagaCajas / totalRezProd) * 100) : 0;
    const pctProd = totalRezProd > 0 ? Math.round((etapa.productividadCajas / totalRezProd) * 100) : 0;
    const sumaTamRes = etapa.tamResumen_xf + etapa.tamResumen_f + etapa.tamResumen_m + etapa.tamResumen_l;

    return (
      <div className="border border-slate-200 rounded-xl overflow-hidden text-[11px] bg-white space-y-2.5 p-3.5 break-inside-avoid">
        <div className={`flex flex-wrap justify-between items-center gap-2 border px-3 py-2 rounded-lg font-bold ${tema.banner}`}>
          <span className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
              style={{ backgroundColor: tema.hex }}
            />
            <span className="font-black text-slate-900">{productoNombre}</span>
            <span className="text-slate-600">·</span>
            <span className="font-semibold text-slate-800">{etapa.etapaLabel}</span>
            <span className="text-slate-500 font-medium">— Cuadros: {etapa.cuadrosTexto || 'Sin cuadros'}</span>
          </span>
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
            F.C.: {etapa.factorConversion}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
          {[
            { label: 'Acarreo', val: etapa.acarreo, key: 'acarreo' as const, highlight: '' },
            { label: 'Inv. Anterior', val: etapa.invAnterior, key: 'invAnterior' as const, highlight: '' },
            { label: 'Procesado', val: etapa.procesado, key: 'procesado' as const, highlight: '' },
            { label: 'Inv. Actual', val: etapa.invActual, key: 'invActual' as const, highlight: '' },
            { label: 'Empacado', val: etapa.empacado, key: 'empacado' as const, highlight: 'bg-emerald-50/70 border-emerald-200' }
          ].map(campo => (
            <div key={campo.label}>
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 block mb-1">{campo.label}</label>
              <input
                type="number"
                min="0"
                step="1"
                value={campo.val}
                onChange={e => onChangeEtapa({ ...etapa, [campo.key]: parseEnteroInput(e.target.value) })}
                className={`w-full border border-slate-200 rounded-lg px-2 py-1.5 font-bold text-slate-900 ${campo.highlight}`}
              />
            </div>
          ))}
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 block mb-1">Factor Conversión</label>
            <input
              type="number"
              step="0.01"
              value={etapa.factorConversion}
              onChange={e => onChangeEtapa({ ...etapa, factorConversion: Number(e.target.value) || 0 })}
              className="w-full border border-slate-200 rounded-lg px-2 py-1.5 font-bold text-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
          <div className="border border-slate-200 rounded-xl p-2.5 bg-slate-50/60 space-y-2">
            <div className="flex justify-between items-center font-bold text-slate-800 text-[10px] uppercase tracking-wide">
              <span>Calidad #1 (Cajas y %)</span>
              <span className="bg-white border border-slate-200 px-2 py-0.5 rounded font-extrabold text-slate-900">
                Total: {sumaCal1}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {[
                { label: '14x2', key: 'cal1_14x2' as const, val: etapa.cal1_14x2 },
                { label: '8x3.5', key: 'cal1_8x35' as const, val: etapa.cal1_8x35 },
                { label: 'Fancy', key: 'cal1_fancy' as const, val: etapa.cal1_fancy },
                { label: 'Medium', key: 'cal1_medium' as const, val: etapa.cal1_medium },
                { label: 'Large', key: 'cal1_large' as const, val: etapa.cal1_large }
              ].map(item => (
                <div key={item.label} className="bg-white border border-slate-200 rounded-lg p-1.5">
                  <span className="text-[10px] font-semibold text-slate-600 block">{item.label}</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={item.val}
                    onChange={e => onChangeEtapa({ ...etapa, [item.key]: parseEnteroInput(e.target.value) })}
                    className="w-full border border-slate-200 rounded text-center font-bold text-slate-900 p-0.5 my-1"
                  />
                  <span className="text-[10px] font-bold text-emerald-700 block">
                    {sumaCal1 > 0 ? `${Math.round((item.val / sumaCal1) * 100)}%` : '0%'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-2.5 bg-slate-50/60 space-y-2">
            <div className="flex justify-between items-center font-bold text-slate-800 text-[10px] uppercase tracking-wide">
              <span>Tamaño Resumen (Cajas y %)</span>
              <span className="bg-white border border-slate-200 px-2 py-0.5 rounded font-extrabold text-slate-900">
                Total: {sumaTamRes}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {[
                { label: 'XF', key: 'tamResumen_xf' as const, val: etapa.tamResumen_xf },
                { label: 'F', key: 'tamResumen_f' as const, val: etapa.tamResumen_f },
                { label: 'M', key: 'tamResumen_m' as const, val: etapa.tamResumen_m },
                { label: 'L', key: 'tamResumen_l' as const, val: etapa.tamResumen_l }
              ].map(item => (
                <div key={item.label} className="bg-white border border-slate-200 rounded-lg p-1.5">
                  <span className="text-[10px] font-semibold text-slate-600 block">{item.label}</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={item.val}
                    onChange={e => onChangeEtapa({ ...etapa, [item.key]: parseEnteroInput(e.target.value) })}
                    className="w-full border border-slate-200 rounded text-center font-bold text-slate-900 p-0.5 my-1"
                  />
                  <span className="text-[10px] font-bold text-blue-700 block">
                    {sumaTamRes > 0 ? `${Math.round((item.val / sumaTamRes) * 100)}%` : '0%'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="border border-amber-200 rounded-xl p-2.5 bg-amber-50/50 flex flex-wrap items-center justify-between gap-2">
            <span className="font-extrabold text-amber-900 text-[10px] uppercase tracking-wide">
              Rezaga ({pctRez}%)
            </span>
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-semibold text-slate-600">Cajas:
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={etapa.rezagaCajas}
                  onChange={e => onChangeEtapa({ ...etapa, rezagaCajas: parseEnteroInput(e.target.value) })}
                  className="w-16 ml-1 border border-slate-200 rounded-md p-0.5 bg-white font-bold text-slate-900 text-center"
                />
              </label>
              <label className="text-[10px] font-semibold text-slate-600">KGM:
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={etapa.rezagaKgm}
                  onChange={e => onChangeEtapa({ ...etapa, rezagaKgm: parseEnteroInput(e.target.value) })}
                  className="w-16 ml-1 border border-slate-200 rounded-md p-0.5 bg-white font-bold text-slate-900 text-center"
                />
              </label>
            </div>
          </div>

          <div className="border border-emerald-200 rounded-xl p-2.5 bg-emerald-50/50 flex flex-wrap items-center justify-between gap-2">
            <span className="font-extrabold text-emerald-900 text-[10px] uppercase tracking-wide">
              Productividad ({pctProd}%)
            </span>
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-semibold text-slate-600">Cajas:
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={etapa.productividadCajas}
                  onChange={e => onChangeEtapa({ ...etapa, productividadCajas: parseEnteroInput(e.target.value) })}
                  className="w-16 ml-1 border border-slate-200 rounded-md p-0.5 bg-white font-bold text-slate-900 text-center"
                />
              </label>
              <label className="text-[10px] font-semibold text-slate-600">KGM:
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={etapa.productividadKgm}
                  onChange={e => onChangeEtapa({ ...etapa, productividadKgm: parseEnteroInput(e.target.value) })}
                  className="w-16 ml-1 border border-slate-200 rounded-md p-0.5 bg-white font-bold text-slate-900 text-center"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderGraficaCajasResaltada = () => (
    <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-slate-700" /> Cajas Pronosticadas vs. Cajas Recibidas
          </h3>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-semibold text-slate-600">
          <span className="flex items-center gap-1.5">
            <svg width="10" height="10" viewBox="0 0 10 10" className="shrink-0">
              <rect width="10" height="10" rx="2" fill="#cbd5e1" />
            </svg>
            Pronosticadas
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="10" height="10" viewBox="0 0 10 10" className="shrink-0">
              <rect width="10" height="10" rx="2" fill="#0f172a" />
            </svg>
            Recibidas (color cultivo)
          </span>
        </div>
      </div>

      {resumenGraficas.length === 0 ? (
        <p className="text-xs text-slate-400 py-6 text-center">Sin datos de cajas para graficar.</p>
      ) : (
        <div className="space-y-3">
          {resumenGraficas.map(g => {
            const wPronPct = Math.max(0, Math.min(100, (g.pronosticadas / maxBarras) * 100));
            const wRecPct = Math.max(0, Math.min(100, (g.recibidas / maxBarras) * 100));
            const dif = g.recibidas - g.pronosticadas;
            const tema = obtenerTemaCultivo(g.producto);

            return (
              <div key={g.etiqueta} className="bg-slate-50/70 border border-slate-200/90 rounded-lg p-3 space-y-2 text-xs">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${tema.pill}`}>
                      {g.producto}
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium">{g.fecha}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[11px] font-semibold">
                    <span className="text-slate-600">Pron: <b className="text-slate-900">{g.pronosticadas}</b></span>
                    <span className="text-slate-600">Rec: <b className="text-slate-900">{g.recibidas}</b></span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      dif >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {dif >= 0 ? `+${dif}` : dif} cajas
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <svg viewBox="0 0 400 10" className="w-full h-2.5 block rounded overflow-hidden" preserveAspectRatio="none">
                    <rect x="0" y="0" width="400" height="10" rx="4" fill="#e2e8f0" />
                    <rect x="0" y="0" width={(wPronPct / 100) * 400} height="10" rx="4" fill="#94a3b8" />
                  </svg>
                  <svg viewBox="0 0 400 12" className="w-full h-3 block rounded overflow-hidden" preserveAspectRatio="none">
                    <rect x="0" y="0" width="400" height="12" rx="4" fill="#e2e8f0" />
                    <rect x="0" y="0" width={(wRecPct / 100) * 400} height="12" rx="4" fill={g.color} />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderGraficaPastelCumplimiento = () => (
    <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 break-inside-avoid">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
          <PieChart className="w-4 h-4 text-emerald-700" /> % de Cumplimiento vs. Estimación
        </h3>
        <span className="text-[10px] font-medium text-slate-500">Color por producto</span>
      </div>

      {segmentosPastel.arcos.length === 0 ? (
        <p className="text-xs text-slate-400 py-6 text-center">Sin datos de cumplimiento para mostrar.</p>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <svg viewBox="0 0 120 120" className="w-32 h-32 shrink-0">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="18" />
            {segmentosPastel.arcos.map(seg =>
              seg.esCirculoCompleto ? (
                <circle
                  key={seg.etiqueta}
                  cx="60"
                  cy="60"
                  r="41"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="18"
                />
              ) : (
                <path
                  key={seg.etiqueta}
                  d={describeDonutArc(60, 60, 50, 32, seg.startAngle, seg.endAngle)}
                  fill={seg.color}
                />
              )
            )}
            <text
              x="60"
              y="64"
              textAnchor="middle"
              fontSize="14"
              fontWeight="800"
              fill="#0f172a"
            >
              {segmentosPastel.arcos.length === 1 ? `${segmentosPastel.arcos[0].pct}%` : 'MIX'}
            </text>
          </svg>

          <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {segmentosPastel.arcos.map(seg => {
              const tema = obtenerTemaCultivo(seg.producto);
              return (
                <div key={seg.etiqueta} className="bg-slate-50/80 border border-slate-200 rounded-lg p-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <svg width="12" height="12" viewBox="0 0 12 12" className="shrink-0">
                      <circle cx="6" cy="6" r="5" fill={seg.color} />
                    </svg>
                    <span className={`px-2 py-0.5 rounded border text-[11px] font-bold truncate ${tema.pill}`}>
                      {seg.etiqueta}
                    </span>
                  </div>
                  <span className="font-extrabold text-slate-900 shrink-0">{seg.pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <GuardiaSesion
      rolesPermitidos={['ADMIN', 'SUBADMIN_PRELIMINAR']}
      onAutorizado={(u) => {
        setUsuarioId(u.id);
        setUsuarioNombre(u.nombre);
      }}
    >
      <div className="max-w-7xl mx-auto p-4 md:p-6 bg-slate-100 min-h-screen text-slate-800 space-y-6 print:bg-white print:p-0 print:max-w-none">
        <style jsx global>{`
          @media print {
            @page {
              size: letter portrait;
              margin: 10mm;
            }
            body {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              background: #ffffff !important;
            }
            input, select, textarea {
              border-color: #cbd5e1 !important;
              box-shadow: none !important;
            }
          }
        `}</style>

        {notificacion && (
          <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-60 print:hidden">
            <div className={`flex items-center gap-2.5 px-5 py-3.5 rounded-2xl shadow-2xl border text-xs font-bold backdrop-blur-sm ${
              notificacion.tipo === 'exito'
                ? 'bg-emerald-50/95 border-emerald-300 text-emerald-950'
                : 'bg-red-50/95 border-red-300 text-red-950'
            }`}>
              {notificacion.tipo === 'exito' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{notificacion.mensaje}</span>
            </div>
          </div>
        )}

        {registroPorEliminar && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] z-60 flex items-center justify-center p-4 print:hidden">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">¿Eliminar preliminar?</h3>
                    <p className="text-slate-500 mt-0.5">Esta acción quitará el registro de preliminares.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => !eliminando && setRegistroPorEliminar(null)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-1 text-slate-700">
                <p><span className="font-bold text-slate-900">Cultivo:</span> {registroPorEliminar.producto} ({registroPorEliminar.variedad || '—'})</p>
                <p><span className="font-bold text-slate-900">Etapa / Cuadro:</span> {registroPorEliminar.etapa} · Cuadro {registroPorEliminar.cuadro}</p>
                <p><span className="font-bold text-slate-900">Fecha / Capturista:</span> {String(registroPorEliminar.fecha || '').split('T')[0]} · {nombreCapturistaPorId(registroPorEliminar.inspector_id, registroPorEliminar.nombre_inspector)}</p>
                <p><span className="font-bold text-slate-900">Peso Neto:</span> {registroPorEliminar.peso_neto_kg} KG</p>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={eliminando}
                  onClick={() => setRegistroPorEliminar(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={eliminando}
                  onClick={confirmarEliminar}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ENCABEZADO SUBADMIN PRELIMINAR (JOEL) */}
        <div className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-2xl shadow-sm border print:hidden">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Logo Rico Farms"
              width={110}
              height={44}
              className="h-11 w-auto object-contain rounded-lg"
            />
            <div>
              <h1 className="font-black text-base text-slate-900">Panel Preliminares y Reportes — Rico Farms</h1>
              <p className="text-xs text-slate-500">
                Sub-Administrador: <span className="font-bold text-emerald-700">{usuarioNombre} ({usuarioId})</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setMostrarReporteGeneral(prev => !prev)}
              className="flex items-center gap-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl font-bold shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {mostrarReporteGeneral ? 'Ocultar Reporte General' : 'Reporte General'}
              {seleccionadosIds.length > 0 ? ` (${seleccionadosIds.length} sel.)` : ''}
            </button>
            <button
              onClick={abrirCrear}
              className="flex items-center gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-bold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nuevo Preliminar
            </button>
            <button
              onClick={cargarRegistros}
              className="flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl font-semibold cursor-pointer"
            >
              <RefreshCcw className="w-4 h-4" /> Actualizar
            </button>
            <button
              onClick={() => {
                localStorage.removeItem('usuario_id');
                localStorage.removeItem('usuario_nombre');
                localStorage.removeItem('usuario_rol');
                localStorage.removeItem('inspector_id_activo');
                router.push('/');
              }}
              className="flex items-center gap-1.5 text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded-xl font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>
        </div>

        {/* REPORTE GENERAL */}
        {mostrarReporteGeneral && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-6 print:border-0 print:p-0">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3">
                <Image
                  src="/logo.png"
                  alt="Logo Rico Farms"
                  width={96}
                  height={38}
                  className="h-9 w-auto object-contain"
                />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block">
                    Rico Farms · Control de Calidad y Empaque
                  </span>
                  <h2 className="font-extrabold text-base uppercase tracking-tight text-slate-900">
                    Reporte General de Preliminares ({totalesReporteGeneral.totalRegistros} {totalesReporteGeneral.totalRegistros === 1 ? 'registro' : 'registros'})
                  </h2>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Cultivo(s): <b className="text-slate-900">{productosEnReporte.length > 0 ? productosEnReporte.join(', ') : 'Ninguno'}</b> · Fecha: <b className="text-slate-900">{fechaReporteGeneral}</b> · Semana: <b className="text-slate-900">{semanaReporteGeneral}</b>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <button
                  type="button"
                  onClick={autorrellenarProductosDesdePreliminares}
                  className="text-xs px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold hover:bg-emerald-100 cursor-pointer"
                >
                  Autorrellenar por Producto
                </button>
                {seleccionadosIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSeleccionadosIds([])}
                    className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Limpiar selección
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir Reporte General
                </button>
              </div>
            </div>

            {/* SELECTOR DE FECHA, PRODUCTO, VARIEDAD Y CAPTURISTA ARRIBA DEL REPORTE */}
            <div className="bg-slate-50/80 border border-slate-200 p-3.5 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs print:hidden">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">1. Seleccionar Fecha</label>
                <input
                  type="date"
                  value={filtroFecha}
                  onChange={e => setFiltroFecha(e.target.value)}
                  className="w-full border border-slate-200 p-2 rounded-lg font-semibold bg-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">2. Seleccionar Producto</label>
                <select
                  value={filtroProducto}
                  onChange={e => {
                    setFiltroProducto(e.target.value);
                    setFiltroVariedad('');
                  }}
                  className="w-full border border-slate-200 p-2 rounded-lg font-semibold bg-white"
                >
                  <option value="">Todos los productos</option>
                  {Object.keys(CATALOGO_PRODUCTOS).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">3. Seleccionar Variedad</label>
                <select
                  value={filtroVariedad}
                  onChange={e => setFiltroVariedad(e.target.value)}
                  className="w-full border border-slate-200 p-2 rounded-lg font-semibold bg-white"
                >
                  <option value="">Todas las variedades</option>
                  {variedadesDisponiblesFiltro.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">4. Capturista (005 / 006)</label>
                <select
                  value={filtroInspector}
                  onChange={e => setFiltroInspector(e.target.value)}
                  className="w-full border border-slate-200 p-2 rounded-lg font-semibold bg-white"
                >
                  <option value="">Todos los capturistas</option>
                  <option value="005">Antonio (005)</option>
                  <option value="006">José Juan (006)</option>
                  <option value="200">Joel (200)</option>
                </select>
              </div>
            </div>

            {/* RESUMEN SUPERIOR: 5 TARJETAS EJECUTIVAS */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs break-inside-avoid">
              <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">Peso Neto Total</span>
                <span className="text-base font-extrabold text-slate-900 mt-1 block">{totalesReporteGeneral.pesoKg.toFixed(1)} KG</span>
              </div>
              <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">Total Fruta (PZ)</span>
                <span className="text-base font-extrabold text-slate-900 mt-1 block">{totalesReporteGeneral.totalFrutaPz.toFixed(0)} PZ</span>
              </div>
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5">
                <span className="text-[10px] uppercase tracking-wider text-emerald-800 font-bold block">1ª Calidad Acumulada</span>
                <span className="text-base font-extrabold text-emerald-950 mt-1 block">
                  {totalesReporteGeneral.pzPrimera.toFixed(0)} <span className="text-xs font-bold text-emerald-700">({calcularPorcentaje(totalesReporteGeneral.pzPrimera, totalesReporteGeneral.totalFrutaPz)}%)</span>
                </span>
              </div>
              <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5">
                <span className="text-[10px] uppercase tracking-wider text-amber-800 font-bold block">2ª Calidad Acumulada</span>
                <span className="text-base font-extrabold text-amber-950 mt-1 block">
                  {totalesReporteGeneral.pzSegunda.toFixed(0)} <span className="text-xs font-bold text-amber-700">({calcularPorcentaje(totalesReporteGeneral.pzSegunda, totalesReporteGeneral.totalFrutaPz)}%)</span>
                </span>
              </div>
              <div className="bg-sky-50/60 border border-sky-200 rounded-xl p-3.5">
                <span className="text-[10px] uppercase tracking-wider text-sky-800 font-bold block">Rezaga Acumulada</span>
                <span className="text-base font-extrabold text-sky-950 mt-1 block">
                  {totalesReporteGeneral.pzRezaga.toFixed(0)} <span className="text-xs font-bold text-sky-700">({calcularPorcentaje(totalesReporteGeneral.pzRezaga, totalesReporteGeneral.totalFrutaPz)}%)</span>
                </span>
              </div>
            </div>

            {/* GRÁFICAS GENERALES */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {renderGraficaCajasResaltada()}
              {renderGraficaPastelCumplimiento()}
            </div>

            {/* UNA SECCIÓN DE PROCESO EN LÍNEA / REEMPAQUE SEPARADA POR CADA PRODUCTO */}
            <div className="space-y-4 border-t border-slate-200 pt-5">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-slate-700" /> Proceso en Línea / Preempaque por Producto
              </h3>

              {productosEnReporte.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center border border-slate-200 rounded-xl">
                  Selecciona o filtra preliminares para mostrar las tablas por producto.
                </p>
              ) : (
                productosEnReporte.map(prod => {
                  const proc = procesosEfectivosPorProducto[prod] || crearProcesoDesdeRegistros(prod, registrosPorProducto[prod] || []);
                  const tema = obtenerTemaCultivo(prod);

                  return (
                    <div
                      key={prod}
                      className={`border rounded-xl p-4 space-y-3.5 ${tema.card}`}
                      style={{ borderTopWidth: '4px', borderTopColor: tema.hex }}
                    >
                      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 pb-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`inline-block px-2.5 py-0.5 rounded-md border text-xs font-extrabold uppercase ${tema.pill}`}>
                              {prod}
                            </span>
                            <span className="text-[11px] font-bold text-slate-800 bg-slate-50 px-2.5 py-0.5 rounded-md border border-slate-200">
                              Total KG: {proc.totalKg.toFixed(1)} KG
                            </span>
                            <span className="text-[11px] font-bold text-slate-800 bg-slate-50 px-2.5 py-0.5 rounded-md border border-slate-200">
                              Cajas: {proc.totalCajasPron} pron. / {proc.totalCajasRec} rec.
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600">
                            Variedad(es): <b className="text-slate-900">{proc.variedadesTexto}</b> · Fecha(s): <b className="text-slate-900">{proc.fechaTexto}</b>
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs">
                          <label className="font-semibold text-slate-600 flex items-center gap-1.5">
                            Tiempo en línea:
                            <input
                              type="text"
                              placeholder="Ej. 3 HORAS / 12 MINUTOS"
                              value={proc.tiempoLinea}
                              onChange={e => actualizarProcesoProducto(prod, actual => ({ ...actual, tiempoLinea: e.target.value }))}
                              className="border border-slate-200 rounded-lg px-2.5 py-1 font-bold text-slate-900 bg-white w-44"
                            />
                          </label>
                          <label className="font-semibold text-slate-600 flex items-center gap-1.5">
                            F.C. GLOBAL:
                            <input
                              type="text"
                              placeholder="Ej. 0.99"
                              value={proc.fcGlobal}
                              onChange={e => actualizarProcesoProducto(prod, actual => ({ ...actual, fcGlobal: e.target.value }))}
                              className={`w-20 border rounded-lg px-2 py-1 font-extrabold text-center ${tema.pill}`}
                            />
                          </label>
                        </div>
                      </div>

                      {renderBloqueEtapaProceso(prod, proc.etapa2, (nextEtapa2) =>
                        actualizarProcesoProducto(prod, actual => ({ ...actual, etapa2: nextEtapa2 }))
                      )}

                      {renderBloqueEtapaProceso(prod, proc.etapa3, (nextEtapa3) =>
                        actualizarProcesoProducto(prod, actual => ({ ...actual, etapa3: nextEtapa3 }))
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1 break-inside-avoid">
                        <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3 space-y-1">
                          <label className="font-bold text-slate-700 block uppercase tracking-wider text-[10px]">
                            Indicaciones ({prod})
                          </label>
                          <input
                            type="text"
                            placeholder="Ej. Predominan golpes y lacrado"
                            value={proc.indicaciones}
                            onChange={e => actualizarProcesoProducto(prod, actual => ({ ...actual, indicaciones: e.target.value }))}
                            className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold bg-white text-slate-900"
                          />
                        </div>
                        <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3 space-y-1">
                          <label className="font-bold text-slate-700 block uppercase tracking-wider text-[10px]">
                            Notas ({prod})
                          </label>
                          <input
                            type="text"
                            placeholder="Ej. 5% XS, 12% S"
                            value={proc.notas}
                            onChange={e => actualizarProcesoProducto(prod, actual => ({ ...actual, notas: e.target.value }))}
                            className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold bg-white text-slate-900"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {registrosReporteGeneral.some(r => r.manifiesto || r.lote || r.transporte) && (
              <div className="overflow-x-auto border border-slate-200 rounded-xl break-inside-avoid">
                <table className="w-full text-[11px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 uppercase text-[10px]">
                      <th className="p-2.5">Fecha</th>
                      <th className="p-2.5">Producto / Cuadro</th>
                      <th className="p-2.5">Manifiesto</th>
                      <th className="p-2.5">Lote</th>
                      <th className="p-2.5">Transporte</th>
                      <th className="p-2.5">Peso KG</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrosReporteGeneral.filter(r => r.manifiesto || r.lote || r.transporte).map(r => (
                      <tr key={r.id} className="border-b border-slate-100 last:border-b-0">
                        <td className="p-2.5 font-bold">{String(r.fecha || '').split('T')[0]}</td>
                        <td className="p-2.5 font-semibold">{r.producto} · {r.cuadro}</td>
                        <td className="p-2.5">{r.manifiesto || '—'}</td>
                        <td className="p-2.5">{r.lote || '—'}</td>
                        <td className="p-2.5">{r.transporte || '—'}</td>
                        <td className="p-2.5 font-bold">{r.peso_neto_kg} KG</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* FILTROS */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs print:hidden">
          <div>
            <label className="text-slate-500 font-bold block mb-1">Fecha</label>
            <input type="date" value={filtroFecha} onChange={e => setFiltroFecha(e.target.value)} className="w-full border p-2 rounded-xl font-bold" />
          </div>
          <div>
            <label className="text-slate-500 font-bold block mb-1">Producto</label>
            <select
              value={filtroProducto}
              onChange={e => {
                setFiltroProducto(e.target.value);
                setFiltroVariedad('');
              }}
              className="w-full border p-2 rounded-xl font-bold bg-white"
            >
              <option value="">Todos los productos</option>
              {Object.keys(CATALOGO_PRODUCTOS).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="text-slate-500 font-bold block mb-1">Variedad</label>
            <select value={filtroVariedad} onChange={e => setFiltroVariedad(e.target.value)} className="w-full border p-2 rounded-xl font-bold bg-white">
              <option value="">Todas las variedades</option>
              {variedadesDisponiblesFiltro.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="text-slate-500 font-bold block mb-1">Capturista</label>
            <select value={filtroInspector} onChange={e => setFiltroInspector(e.target.value)} className="w-full border p-2 rounded-xl font-bold bg-white">
              <option value="">Todos (Antonio, José Juan, Joel)</option>
              <option value="005">Antonio (005)</option>
              <option value="006">José Juan (006)</option>
              <option value="200">Joel (200)</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setFiltroFecha('');
                setFiltroProducto('');
                setFiltroVariedad('');
                setFiltroInspector('');
              }}
              className="w-full border border-slate-300 hover:bg-slate-50 p-2 rounded-xl font-bold text-slate-600 cursor-pointer"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>

        {/* GRÁFICAS GENERALES EN VISTA NORMAL */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 print:hidden">
          {renderGraficaCajasResaltada()}
          {renderGraficaPastelCumplimiento()}
        </div>

        {/* CONTENEDOR PRINCIPAL ORGANIZADO POR CAPTURISTA, DÍA O VARIEDAD */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border space-y-4 print:hidden">
          <div className="flex flex-wrap justify-between items-center gap-3 border-b pb-3">
            <h2 className="font-black text-sm uppercase text-slate-900">
              PRELIMINARES GUARDADOS ({registrosFiltrados.length})
            </h2>

            <div className="flex flex-wrap gap-1.5 text-xs">
              <button
                onClick={() => setAgrupacionVista('capturista')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                  agrupacionVista === 'capturista' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" /> Por Capturista
              </button>
              <button
                onClick={() => setAgrupacionVista('dia')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                  agrupacionVista === 'dia' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" /> Por Día
              </button>
              <button
                onClick={() => setAgrupacionVista('variedad')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                  agrupacionVista === 'variedad' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Sprout className="w-3.5 h-3.5" /> Por Variedad
              </button>
            </div>
          </div>

          {loading ? (
            <p className="text-xs text-slate-500">Cargando preliminares...</p>
          ) : gruposOrganizados.length === 0 ? (
            <p className="text-xs text-slate-500">No hay registros preliminares con los filtros actuales.</p>
          ) : (
            <div className="space-y-5">
              {gruposOrganizados.map((grupo) => (
                <div key={grupo.titulo} className="border rounded-2xl overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2.5 border-b flex flex-wrap justify-between items-center gap-2 text-xs">
                    <span className="font-black text-slate-900 uppercase">{grupo.titulo}</span>
                    <span className="text-slate-600 font-semibold">
                      {grupo.items.length} registro(s) · {grupo.totalPeso.toFixed(1)} KG · {grupo.totalPz.toFixed(0)} PZ
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b bg-white text-slate-500">
                          <th className="p-2.5 w-8">Sel.</th>
                          <th className="p-2.5">Fecha / Hora</th>
                          <th className="p-2.5">Capturista</th>
                          <th className="p-2.5">Producto / Variedad</th>
                          <th className="p-2.5">Etapa / Cuadro</th>
                          <th className="p-2.5">Peso Neto</th>
                          <th className="p-2.5">Temp</th>
                          <th className="p-2.5">1ª / 2ª / Rez</th>
                          <th className="p-2.5 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {grupo.items.map(r => {
                          const total = Number(r.total_fruta_pz || 0);
                          const cal = obtenerCalidadesEfectivas(r);
                          const pct1 = calcularPorcentaje(cal.pzPrimera, total);
                          const pct2 = calcularPorcentaje(cal.pzSegunda, total);
                          const pctRez = calcularPorcentaje(cal.pzRezaga, total);
                          const tema = obtenerTemaCultivo(r.producto);

                          return (
                            <tr key={r.id} className="border-b last:border-b-0 hover:bg-slate-50">
                              <td className="p-2.5">
                                <input
                                  type="checkbox"
                                  checked={seleccionadosIds.includes(r.id)}
                                  onChange={() => toggleSeleccion(r.id)}
                                  className="rounded cursor-pointer"
                                />
                              </td>
                              <td className="p-2.5 font-bold whitespace-nowrap">
                                {String(r.fecha || '').split('T')[0]} · {r.hora_acarreo}
                              </td>
                              <td className="p-2.5 font-semibold">
                                {nombreCapturistaPorId(r.inspector_id, r.nombre_inspector)}
                              </td>
                              <td className="p-2.5 font-bold text-slate-900">
                                <span className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-black ${tema.pill}`}>
                                  {r.producto}
                                </span>{' '}
                                <span className="text-slate-500 font-normal">({r.variedad || '—'})</span>
                              </td>
                              <td className="p-2.5 font-bold">
                                {r.etapa} · <span className="text-emerald-700">Cuadro {r.cuadro}</span>
                              </td>
                              <td className="p-2.5">{r.peso_neto_kg} KG</td>
                              <td className="p-2.5">{r.temperatura_c}°C</td>
                              <td className="p-2.5 text-[11px]">
                                1ª: <b>{pct1}%</b> · 2ª: <b>{pct2}%</b> · Rez: <b>{pctRez}%</b>
                              </td>
                              <td className="p-2.5 text-right whitespace-nowrap">
                                <div className="inline-flex gap-1.5">
                                  <button
                                    onClick={() => setReporteSeleccionado(r)}
                                    title="Ver / Imprimir Reporte Estilo Excel"
                                    className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => abrirEditar(r)}
                                    title="Editar"
                                    className="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => solicitarEliminar(r)}
                                    title="Eliminar"
                                    className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MODAL CREAR / EDITAR PRELIMINAR */}
        {modalAbierto && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto print:hidden">
            <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="font-black text-sm uppercase text-slate-900">
                  {editandoId ? `Editar Preliminar #${editandoId}` : 'Crear Nuevo Preliminar'}
                </h3>
                <button onClick={() => setModalAbierto(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleGuardarModal} className="space-y-4 text-xs">
                <div className="bg-emerald-50/70 border border-emerald-200 p-3 rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Asignar Preliminar a:</label>
                    <select
                      value={formData.inspector_id}
                      onChange={e => {
                        const chosenId = e.target.value;
                        const match = CAPTURISTAS_PRELIMINAR.find(c => c.id === chosenId);
                        setFormData({
                          ...formData,
                          inspector_id: chosenId,
                          nombre_inspector: match?.nombre || 'Joel'
                        });
                      }}
                      className="w-full border p-2 rounded-xl font-bold bg-white"
                    >
                      {CAPTURISTAS_PRELIMINAR.map(c => (
                        <option key={c.id} value={c.id}>{c.nombre} ({c.id})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Fecha</label>
                    <input type="date" value={formData.fecha} onChange={e => setFormData({ ...formData, fecha: e.target.value })} required className="w-full border p-2 rounded-xl font-bold bg-white" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Hora acarreo</label>
                    <input type="text" value={formData.hora_acarreo} onChange={e => setFormData({ ...formData, hora_acarreo: e.target.value })} className="w-full border p-2 rounded-xl font-bold bg-white" />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Producto</label>
                    <select
                      value={formData.producto}
                      onChange={e => {
                        const prod = e.target.value;
                        const conf = CATALOGO_PRODUCTOS[prod];
                        const tamObj: Record<string, number> = {};
                        (TAMAÑOS_POR_PRODUCTO[prod] || []).forEach(t => { tamObj[t] = 0; });
                        setFormData({
                          ...formData,
                          producto: prod,
                          variedad: conf?.variedades[0] || '',
                          etapa: conf?.etapas[0]?.nombre || '',
                          cuadro: conf?.etapas[0]?.cuadros[0] || '',
                          tamanos_pz: tamObj
                        });
                      }}
                      className="w-full border p-2 rounded-xl font-bold bg-white"
                    >
                      {Object.keys(CATALOGO_PRODUCTOS).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Variedad</label>
                    <select value={formData.variedad} onChange={e => setFormData({ ...formData, variedad: e.target.value })} className="w-full border p-2 rounded-xl font-bold bg-white">
                      {confModal.variedades.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Etapa</label>
                    <select
                      value={formData.etapa}
                      onChange={e => {
                        const etNom = e.target.value;
                        const etObj = confModal.etapas.find(x => x.nombre === etNom);
                        setFormData({ ...formData, etapa: etNom, cuadro: etObj?.cuadros[0] || '' });
                      }}
                      className="w-full border p-2 rounded-xl font-bold bg-white"
                    >
                      {confModal.etapas.map(et => <option key={et.nombre} value={et.nombre}>{et.nombre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Cuadro</label>
                    <select value={formData.cuadro} onChange={e => setFormData({ ...formData, cuadro: e.target.value })} className="w-full border p-2 rounded-xl font-bold bg-white">
                      {etapaModalObj.cuadros.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Peso Neto (KG)</label>
                    <input type="number" step="0.001" value={formData.peso_neto_kg} onChange={e => setFormData({ ...formData, peso_neto_kg: e.target.value })} className="w-full border p-2 rounded-xl font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Temp (°C)</label>
                    <input type="number" step="0.1" value={formData.temperatura_c} onChange={e => setFormData({ ...formData, temperatura_c: e.target.value })} className="w-full border p-2 rounded-xl font-bold" />
                  </div>
                </div>

                {tamanosModal.length > 0 && (
                  <div className="bg-slate-50 p-3 rounded-xl border space-y-2">
                    <p className="font-bold text-slate-700">Tamaños (PZ y % sobre Total Fruta)</p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {tamanosModal.map(tam => {
                        const pzVal = formData.tamanos_pz?.[tam] ?? 0;
                        return (
                          <div key={tam} className="bg-white p-2 rounded-lg border text-center space-y-1">
                            <label className="text-[10px] font-bold text-slate-600 block">{tam}</label>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={pzVal}
                              onChange={e => setFormData({
                                ...formData,
                                tamanos_pz: { ...(formData.tamanos_pz || {}), [tam]: parseEnteroInput(e.target.value) }
                              })}
                              className="w-full border rounded p-1 text-center font-bold"
                            />
                            <span className="text-[10px] font-bold text-emerald-700 block">
                              {calcularPorcentaje(pzVal, formData.total_fruta_pz)}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Total Fruta (PZ)</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formData.total_fruta_pz}
                      onChange={e => {
                        const nTotal = parseEnteroInput(e.target.value);
                        const sumaSeg = sumarMapa(formData.defectos_segunda_pz);
                        const sumaRez = sumarMapa(formData.defectos_rezaga_pz);
                        const segActual = sumaSeg > 0 ? sumaSeg : Number(formData.pz_segunda || 0);
                        const rezActual = sumaRez > 0 ? sumaRez : Number(formData.pz_rezaga || 0);
                        const primCalc = nTotal > 0 ? Math.max(0, nTotal - segActual - rezActual) : formData.pz_primera;
                        setFormData({
                          ...formData,
                          total_fruta_pz: nTotal,
                          pz_primera: primCalc
                        });
                      }}
                      className="w-full border p-2 rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">
                      1ª Calidad ({calcularPorcentaje(calForm.pzPrimera, formData.total_fruta_pz)}%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={calForm.pzPrimera}
                      onChange={e => setFormData({ ...formData, pz_primera: parseEnteroInput(e.target.value) })}
                      className="w-full border p-2 rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">
                      2ª Calidad ({calcularPorcentaje(calForm.pzSegunda, formData.total_fruta_pz)}%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={calForm.pzSegunda}
                      onChange={e => setFormData({ ...formData, pz_segunda: parseEnteroInput(e.target.value) })}
                      className="w-full border p-2 rounded-xl font-bold bg-amber-50/50"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">
                      Rezaga ({calcularPorcentaje(calForm.pzRezaga, formData.total_fruta_pz)}%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={calForm.pzRezaga}
                      onChange={e => setFormData({ ...formData, pz_rezaga: parseEnteroInput(e.target.value) })}
                      className="w-full border p-2 rounded-xl font-bold bg-sky-50/50"
                    />
                  </div>
                </div>

                <div className="bg-amber-50/60 border border-amber-200 p-3 rounded-xl space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="font-bold text-slate-800">
                      Defectos de 2ª Calidad (Total: {calForm.sumaDefSegunda.toFixed(0)} PZ)
                    </span>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Nuevo defecto 2ª..."
                        value={nuevoDefectoSegunda}
                        onChange={e => setNuevoDefectoSegunda(e.target.value)}
                        className="border rounded-lg px-2 py-1 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={agregarDefectoSegundaModal}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer"
                      >
                        + Agregar
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {listaDefectosSegundaForm.map(def => {
                      const pzVal = formData.defectos_segunda_pz?.[def] ?? 0;
                      return (
                        <div key={def} className="bg-white border rounded-lg p-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold truncate" title={def}>{def}</span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={pzVal}
                              onChange={e => {
                                const nuevoMapa = {
                                  ...(formData.defectos_segunda_pz || {}),
                                  [def]: parseEnteroInput(e.target.value)
                                };
                                actualizarDefectosSegunda(nuevoMapa);
                              }}
                              className="w-16 border rounded p-1 text-right font-bold"
                            />
                            <span className="text-[10px] font-bold text-amber-800 w-10 text-right">
                              {calcularPorcentaje(pzVal, formData.total_fruta_pz)}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-sky-50/60 border border-sky-200 p-3 rounded-xl space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="font-bold text-slate-800">
                      Defectos de Rezaga (Total: {calForm.sumaDefRezaga.toFixed(0)} PZ)
                    </span>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Nuevo defecto rezaga..."
                        value={nuevoDefectoRezaga}
                        onChange={e => setNuevoDefectoRezaga(e.target.value)}
                        className="border rounded-lg px-2 py-1 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={agregarDefectoRezagaModal}
                        className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer"
                      >
                        + Agregar
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {listaDefectosRezagaForm.map(def => {
                      const pzVal = formData.defectos_rezaga_pz?.[def] ?? 0;
                      return (
                        <div key={def} className="bg-white border rounded-lg p-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold truncate" title={def}>{def}</span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={pzVal}
                              onChange={e => {
                                const nuevoMapa = {
                                  ...(formData.defectos_rezaga_pz || {}),
                                  [def]: parseEnteroInput(e.target.value)
                                };
                                actualizarDefectosRezaga(nuevoMapa);
                              }}
                              className="w-16 border rounded p-1 text-right font-bold"
                            />
                            <span className="text-[10px] font-bold text-sky-800 w-10 text-right">
                              {calcularPorcentaje(pzVal, formData.total_fruta_pz)}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-50 border rounded-xl p-3 space-y-2">
                  <span className="font-bold text-slate-700 flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" /> Datos de Rastreo / Embarque (Opcional para Reporte General)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Manifiesto</label>
                      <input type="text" value={formData.manifiesto} onChange={e => setFormData({ ...formData, manifiesto: e.target.value })} className="w-full border p-2 rounded-xl font-bold bg-white" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Lote</label>
                      <input type="text" value={formData.lote} onChange={e => setFormData({ ...formData, lote: e.target.value })} className="w-full border p-2 rounded-xl font-bold bg-white" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600 block mb-1">Transporte / Truck</label>
                      <input type="text" value={formData.transporte} onChange={e => setFormData({ ...formData, transporte: e.target.value })} className="w-full border p-2 rounded-xl font-bold bg-white" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Cajas Pronosticadas</label>
                    <input type="number" min="0" step="1" value={formData.cajas_pronosticadas} onChange={e => setFormData({ ...formData, cajas_pronosticadas: parseEnteroInput(e.target.value) })} className="w-full border p-2 rounded-xl font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Cajas Recibidas</label>
                    <input type="number" min="0" step="1" value={formData.cajas_recibidas} onChange={e => setFormData({ ...formData, cajas_recibidas: parseEnteroInput(e.target.value) })} className="w-full border p-2 rounded-xl font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">Observaciones</label>
                    <input type="text" value={formData.observaciones} onChange={e => setFormData({ ...formData, observaciones: e.target.value })} className="w-full border p-2 rounded-xl font-bold" />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => setModalAbierto(false)}
                    className="px-4 py-2 rounded-xl border font-bold text-slate-600 cursor-pointer disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer disabled:opacity-50"
                  >
                    {guardando ? 'Guardando...' : (editandoId ? 'Guardar Cambios' : 'Crear Registro')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL HOJA DE REPORTE PRELIMINAR (ESTILO EXCEL IMPRIMIBLE) */}
        {reporteSeleccionado && (() => {
          const totalFruta = Number(reporteSeleccionado.total_fruta_pz || 0);
          const defsSegundaKeys = Array.from(
            new Set([...obtenerDefectosSegundaBase(reporteSeleccionado.producto), ...Object.keys(reporteSeleccionado.defectos_segunda_pz || {})])
          );
          const defsRezagaKeys = Array.from(
            new Set([...obtenerDefectosRezagaBase(reporteSeleccionado.producto), ...Object.keys(reporteSeleccionado.defectos_rezaga_pz || {})])
          );
          const totalPzRezagaDefectos = defsRezagaKeys.reduce(
            (sum, def) => sum + Number(reporteSeleccionado.defectos_rezaga_pz?.[def] || 0),
            0
          );
          const totalPctRezagaDefectos = totalFruta > 0
            ? ((totalPzRezagaDefectos / totalFruta) * 100).toFixed(1)
            : '0.0';

          const cal = obtenerCalidadesEfectivas(reporteSeleccionado);
          const pct1 = calcularPorcentaje(cal.pzPrimera, totalFruta);
          const pct2 = calcularPorcentaje(cal.pzSegunda, totalFruta);
          const pctRez = calcularPorcentaje(cal.pzRezaga, totalFruta);
          const tema = obtenerTemaCultivo(reporteSeleccionado.producto);

          return (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0">
              <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:rounded-none">
                <div className="flex justify-between items-center border-b pb-3 print:hidden">
                  <div>
                    <h3 className="font-black text-sm uppercase text-slate-900">Reporte Preliminar de Campo</h3>
                    <p className="text-[11px] text-slate-500">
                      Capturista: {nombreCapturistaPorId(reporteSeleccionado.inspector_id, reporteSeleccionado.nombre_inspector)} · Variedad: {reporteSeleccionado.variedad || '—'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => copiarResumenWhatsApp(reporteSeleccionado)}
                      className="flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-1.5 rounded-xl font-bold cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copiar Resumen
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-1 text-xs bg-slate-800 text-white hover:bg-slate-900 px-3 py-1.5 rounded-xl font-bold cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Imprimir
                    </button>
                    <button onClick={() => setReporteSeleccionado(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="border-2 border-slate-800 text-xs">
                  <div className={`grid grid-cols-3 border-b-2 border-slate-800 font-black ${tema.banner}`}>
                    <div className="p-2 border-r border-slate-800">FECHA: {String(reporteSeleccionado.fecha || '').split('T')[0]}</div>
                    <div className="p-2 border-r border-slate-800 text-center uppercase flex items-center justify-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] ${tema.pill}`}>
                        {reporteSeleccionado.producto}
                      </span>
                      <span>{reporteSeleccionado.etapa}</span>
                    </div>
                    <div className="p-2 text-right">PESO NETO: {reporteSeleccionado.peso_neto_kg} KG</div>
                  </div>

                  <div className="grid grid-cols-2 border-b border-slate-800">
                    <div className="border-r border-slate-800">
                      <div className="grid grid-cols-2 border-b border-slate-400">
                        <div className="p-1.5 font-bold bg-slate-50 border-r border-slate-400">Hora de acarreo:</div>
                        <div className="p-1.5 text-center font-bold">{reporteSeleccionado.hora_acarreo}</div>
                      </div>
                      <div className="grid grid-cols-2">
                        <div className="p-1.5 font-bold bg-slate-50 border-r border-slate-400">Total de fruta (PZ):</div>
                        <div className="p-1.5 text-center font-black">{reporteSeleccionado.total_fruta_pz}</div>
                      </div>
                    </div>
                    <div>
                      <div className="grid grid-cols-2 border-b border-slate-400">
                        <div className="p-1.5 font-bold bg-slate-50 border-r border-slate-400 text-center">Cuadro:</div>
                        <div className="p-1.5 text-center font-black">{reporteSeleccionado.cuadro}</div>
                      </div>
                      <div className="grid grid-cols-2">
                        <div className="p-1.5 font-bold bg-emerald-100 border-r border-slate-400 text-center">TEMP °C</div>
                        <div className="p-1.5 text-center font-black">{reporteSeleccionado.temperatura_c}</div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 border-b border-slate-800">
                    <div className="border-r border-slate-800">
                      <div className="bg-amber-300 font-black text-center p-1.5 border-b border-slate-800">
                        DEFECTOS DE #2 CALIDAD
                      </div>
                      <div className="grid grid-cols-3 font-bold bg-slate-100 border-b border-slate-400 p-1">
                        <div>Tipo de Daño</div>
                        <div className="text-center">PZ</div>
                        <div className="text-center">%</div>
                      </div>
                      {defsSegundaKeys.map(def => {
                        const pz = Number(reporteSeleccionado.defectos_segunda_pz?.[def] || 0);
                        const pct = calcularPorcentaje(pz, totalFruta);
                        return (
                          <div key={def} className="grid grid-cols-3 border-b border-slate-200 p-1">
                            <div className="font-semibold">{def}</div>
                            <div className="text-center">{pz > 0 ? pz.toFixed(0) : ''}</div>
                            <div className="text-center">{pct}%</div>
                          </div>
                        );
                      })}
                    </div>

                    <div>
                      <div className="bg-emerald-200 font-black text-center p-1.5 border-b border-slate-800">
                        TAMAÑOS
                      </div>
                      <div className="grid grid-cols-3 font-bold bg-slate-100 border-b border-slate-400 p-1">
                        <div>Tamaños</div>
                        <div className="text-center">PZ</div>
                        <div className="text-center">%</div>
                      </div>
                      {Object.entries(reporteSeleccionado.tamanos_pz || {}).map(([tam, pz]) => {
                        const nPz = Number(pz || 0);
                        const pct = calcularPorcentaje(nPz, totalFruta);
                        return (
                          <div key={tam} className="grid grid-cols-3 border-b border-slate-200 p-1">
                            <div className="font-semibold">{tam}</div>
                            <div className="text-center">{nPz > 0 ? nPz.toFixed(0) : ''}</div>
                            <div className="text-center">{pct}%</div>
                          </div>
                        );
                      })}

                      <div className="bg-sky-200 font-black text-center p-1.5 border-y border-slate-800">
                        DEFECTOS DE REZAGA
                      </div>
                      {defsRezagaKeys.map(def => {
                        const pz = Number(reporteSeleccionado.defectos_rezaga_pz?.[def] || 0);
                        const pct = calcularPorcentaje(pz, totalFruta);
                        return (
                          <div key={def} className="grid grid-cols-3 border-b border-slate-200 p-1">
                            <div className="font-semibold">{def}</div>
                            <div className="text-center">{pz > 0 ? pz.toFixed(0) : ''}</div>
                            <div className="text-center">{pct}%</div>
                          </div>
                        );
                      })}
                      <div className="grid grid-cols-3 bg-sky-100 border-t border-slate-800 p-1.5 font-black">
                        <div>TOTAL DEFECTOS REZAGA</div>
                        <div className="text-center">{totalPzRezagaDefectos.toFixed(0)}</div>
                        <div className="text-center">{totalPctRezagaDefectos}%</div>
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-400 font-black">
                    <div className="grid grid-cols-3 bg-blue-100 p-1.5">
                      <div>1a. CALIDAD</div>
                      <div className="text-center">{cal.pzPrimera.toFixed(0)}</div>
                      <div className="text-center bg-cyan-300">{pct1}%</div>
                    </div>
                    <div className="grid grid-cols-3 bg-orange-100 p-1.5">
                      <div>2a. CALIDAD</div>
                      <div className="text-center">{cal.pzSegunda.toFixed(0)}</div>
                      <div className="text-center bg-amber-300">{pct2}%</div>
                    </div>
                    <div className="grid grid-cols-3 bg-emerald-700 text-white p-1.5">
                      <div>REZAGA</div>
                      <div className="text-center bg-amber-200 text-slate-900">{cal.pzRezaga.toFixed(0)}</div>
                      <div className="text-center bg-amber-400 text-slate-900">{pctRez}%</div>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs font-bold text-slate-800">
                  {generarAlertaAutomatica(reporteSeleccionado)}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </GuardiaSesion>
  );
}