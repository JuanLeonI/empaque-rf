"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import GuardiaSesion from '@/components/GuardiaSesion';
import { LogOut, RefreshCcw, Thermometer, Layers, Maximize2, Plus, Trash2, Scale, Clock } from 'lucide-react';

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
  peso_neto_kg: number;
  temperatura_c: number;
  total_fruta_pz: number;
  pz_primera: number;
  pct_primera: number;
  pz_segunda: number;
  pct_segunda: number;
  pz_rezaga: number;
  pct_rezaga: number;
  tamanos_pz?: Record<string, number> | null;
  defectos_segunda_pz?: Record<string, number> | null;
  defectos_rezaga_pz?: Record<string, number> | null;
  cajas_pronosticadas?: number;
  cajas_recibidas?: number;
  observaciones?: string;
}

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

const DEFECTOS_PRELIMINAR: Record<string, string[]> = {
  "Segunda": [
    "LACRADO",
    "COLOR BAJO CACHETEADO",
    "DEFORME",
    "DAÑO X PROTUBERANCIA",
    "GOLPE #2",
    "DAÑO X HOJA",
    "PITTING #2",
    "BAJO DIAMETRO",
    "BAJO COLOR",
    "FLOR EN FRUTA",
    "OTRO"
  ],
  "Rezaga": [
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
    "BAJO DIAMETRO",
    "OTRO"
  ]
};

const parseEntero = (raw: string): number => {
  const limpio = raw.replace(/^0+(?=\d)/, '');
  const n = parseInt(limpio, 10);
  return Number.isNaN(n) || n < 0 ? 0 : n;
};

const calcularPct = (pz: number | string, total: number | string): string => {
  const nPz = Number(pz || 0);
  const nTotal = Number(total || 0);
  if (nTotal <= 0) return '0.0';
  return ((nPz / nTotal) * 100).toFixed(1);
};

export default function PreliminarPage() {
  const router = useRouter();
  const [usuarioId, setUsuarioId] = useState('005');
  const [usuarioNombre, setUsuarioNombre] = useState('Antonio');
  const [registros, setRegistros] = useState<Preliminar[]>([]);
  const [loading, setLoading] = useState(true);
  const [notificacion, setNotificacion] = useState<{ tipo: 'exito' | 'error'; mensaje: string } | null>(null);

  const [form, setForm] = useState({
    fecha: '',
    hora_acarreo: '',
    producto: '',
    variedad: '',
    etapa: '',
    cuadro: '',
    peso_neto_kg: '' as string | number,
    temperatura_c: '' as string | number,
    total_fruta_pz: '' as string | number,
    pz_primera: '' as string | number,
    pz_segunda: '' as string | number,
    pz_rezaga: '' as string | number,
    cajas_pronosticadas: '' as string | number,
    cajas_recibidas: '' as string | number,
    observaciones: ''
  });

  const [tamanosPz, setTamanosPz] = useState<Record<string, number>>({});
  const [defectosSeg, setDefectosSeg] = useState<Array<{ tipo: string; piezas: number }>>([]);
  const [defectosRez, setDefectosRez] = useState<Array<{ tipo: string; piezas: number }>>([]);

  const [nuevoDef, setNuevoDef] = useState({
    clasificacion: 'Segunda' as 'Segunda' | 'Rezaga',
    tipo: DEFECTOS_PRELIMINAR['Segunda'][0],
    personalizado: '',
    piezas: 1
  });

  const mostrarAlerta = useCallback((mensaje: string, tipo: 'exito' | 'error' = 'exito') => {
    setNotificacion({ mensaje, tipo });
    setTimeout(() => setNotificacion(null), 3000);
  }, []);

  const cargarRegistros = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/preliminares');
      const data = await res.json();
      if (Array.isArray(data)) setRegistros(data);
    } catch (err) {
      console.error('Error cargando preliminares:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    if (idParam) {
      setUsuarioId(idParam);
      if (idParam === '005') setUsuarioNombre('Antonio');
      else if (idParam === '006') setUsuarioNombre('José Juan');
      else setUsuarioNombre(`Inspector (${idParam})`);
    }

    const hoy = new Date();
    setForm(prev => ({
      ...prev,
      fecha: prev.fecha || hoy.toISOString().split('T')[0],
      hora_acarreo: prev.hora_acarreo || hoy.toTimeString().split(' ')[0].substring(0, 5)
    }));

    cargarRegistros();
  }, [cargarRegistros]);

  const sincronizarCalidades = (
    listaSeg: Array<{ tipo: string; piezas: number }>,
    listaRez: Array<{ tipo: string; piezas: number }>,
    totalPzActual: number
  ) => {
    const sumaSeg = listaSeg.reduce((acc, item) => acc + Number(item.piezas || 0), 0);
    const sumaRez = listaRez.reduce((acc, item) => acc + Number(item.piezas || 0), 0);
    setForm(prev => ({
      ...prev,
      pz_segunda: sumaSeg > 0 ? sumaSeg : prev.pz_segunda,
      pz_rezaga: sumaRez > 0 ? sumaRez : prev.pz_rezaga,
      pz_primera: totalPzActual > 0 ? Math.max(0, totalPzActual - sumaSeg - sumaRez) : prev.pz_primera
    }));
  };

  const handleProductoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const prod = e.target.value;
    if (!prod) {
      setForm(prev => ({ ...prev, producto: '', variedad: '', etapa: '', cuadro: '' }));
      setTamanosPz({});
      return;
    }
    const conf = CATALOGO_PRODUCTOS[prod] || CATALOGO_PRODUCTOS['Zucchini'];
    const primeraEtapa = conf.etapas[0];
    const listaTam = TAMAÑOS_POR_PRODUCTO[prod] || ['FANCY', 'MEDIUM'];
    const objTam: Record<string, number> = {};
    listaTam.forEach(t => { objTam[t] = 0; });

    setTamanosPz(objTam);
    setDefectosSeg([]);
    setDefectosRez([]);
    setForm(prev => ({
      ...prev,
      producto: prod,
      variedad: conf.variedades[0] || '',
      etapa: primeraEtapa.nombre,
      cuadro: primeraEtapa.cuadros[0] || ''
    }));
  };

  const handleEtapaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const etNom = e.target.value;
    const conf = CATALOGO_PRODUCTOS[form.producto];
    const etObj = conf?.etapas.find(x => x.nombre === etNom);
    setForm(prev => ({
      ...prev,
      etapa: etNom,
      cuadro: etObj?.cuadros[0] || ''
    }));
  };

  const handleTamanoChange = (tam: string, val: number) => {
    const updated = { ...tamanosPz, [tam]: Math.max(0, val) };
    setTamanosPz(updated);
    const suma = Object.values(updated).reduce((a, b) => a + b, 0);
    if (suma > 0) {
      setForm(prev => ({ ...prev, total_fruta_pz: suma }));
    }
  };

  const agregarDefecto = () => {
    const tipoFinal = (nuevoDef.tipo === 'OTRO' ? nuevoDef.personalizado : nuevoDef.tipo).trim().toUpperCase();
    if (!tipoFinal || nuevoDef.piezas <= 0) return;

    const totalActual = Number(form.total_fruta_pz || 0);
    if (nuevoDef.clasificacion === 'Segunda') {
      const nextSeg = [...defectosSeg, { tipo: tipoFinal, piezas: Number(nuevoDef.piezas) }];
      setDefectosSeg(nextSeg);
      sincronizarCalidades(nextSeg, defectosRez, totalActual);
    } else {
      const nextRez = [...defectosRez, { tipo: tipoFinal, piezas: Number(nuevoDef.piezas) }];
      setDefectosRez(nextRez);
      sincronizarCalidades(defectosSeg, nextRez, totalActual);
    }

    setNuevoDef(prev => ({ ...prev, personalizado: '', piezas: 1 }));
  };

  const eliminarDefectoSegunda = (idx: number) => {
    const nextSeg = defectosSeg.filter((_, i) => i !== idx);
    setDefectosSeg(nextSeg);
    sincronizarCalidades(nextSeg, defectosRez, Number(form.total_fruta_pz || 0));
  };

  const eliminarDefectoRezaga = (idx: number) => {
    const nextRez = defectosRez.filter((_, i) => i !== idx);
    setDefectosRez(nextRez);
    sincronizarCalidades(defectosSeg, nextRez, Number(form.total_fruta_pz || 0));
  };

  const limpiarFormulario = () => {
    const hoy = new Date();
    setTamanosPz({});
    setDefectosSeg([]);
    setDefectosRez([]);
    setForm({
      fecha: hoy.toISOString().split('T')[0],
      hora_acarreo: hoy.toTimeString().split(' ')[0].substring(0, 5),
      producto: '',
      variedad: '',
      etapa: '',
      cuadro: '',
      peso_neto_kg: '',
      temperatura_c: '',
      total_fruta_pz: '',
      pz_primera: '',
      pz_segunda: '',
      pz_rezaga: '',
      cajas_pronosticadas: '',
      cajas_recibidas: '',
      observaciones: ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.producto) {
      mostrarAlerta('Selecciona un producto.', 'error');
      return;
    }

    const segMap: Record<string, number> = {};
    defectosSeg.forEach(d => { segMap[d.tipo] = (segMap[d.tipo] || 0) + d.piezas; });

    const rezMap: Record<string, number> = {};
    defectosRez.forEach(d => { rezMap[d.tipo] = (rezMap[d.tipo] || 0) + d.piezas; });

    const totalPz = Number(form.total_fruta_pz) || Object.values(tamanosPz).reduce((a, b) => a + b, 0);

    try {
      const res = await fetch('/api/preliminares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          inspector_id: usuarioId,
          nombre_inspector: usuarioNombre,
          total_fruta_pz: totalPz,
          tamanos_pz: tamanosPz,
          defectos_segunda_pz: segMap,
          defectos_rezaga_pz: rezMap
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        mostrarAlerta('¡Registro preliminar guardado con éxito!', 'exito');
        limpiarFormulario();
        cargarRegistros();
      } else {
        mostrarAlerta(data.error || 'Error al guardar preliminar.', 'error');
      }
    } catch {
      mostrarAlerta('Error de conexión con el servidor.', 'error');
    }
  };

  const confActual = CATALOGO_PRODUCTOS[form.producto] || { variedades: [], etapas: [] };
  const etapaObj = confActual.etapas.find(e => e.nombre === form.etapa) || confActual.etapas[0] || { cuadros: [] };
  const listaTamanos = TAMAÑOS_POR_PRODUCTO[form.producto] || [];
  const misRegistros = registros.filter(r => String(r.inspector_id).trim() === String(usuarioId).trim());

  const basePct = Number(form.total_fruta_pz) || 0;
  const pct1Preview = calcularPct(form.pz_primera, basePct);
  const pct2Preview = calcularPct(form.pz_segunda, basePct);
  const pctRezPreview = calcularPct(form.pz_rezaga, basePct);

  return (
    <GuardiaSesion
      rolesPermitidos={['ADMIN', 'SUBADMIN_PRELIMINAR', 'INSPECTOR_PRELIMINAR']}
      onAutorizado={(u) => {
        const params = new URLSearchParams(window.location.search);
        const idParam = params.get('id');
        if (idParam && u.rol === 'ADMIN') {
          setUsuarioId(idParam);
          if (idParam === '005') setUsuarioNombre('Antonio');
          else if (idParam === '006') setUsuarioNombre('José Juan');
          else setUsuarioNombre(u.nombre);
        } else {
          setUsuarioId(u.id);
          setUsuarioNombre(u.nombre);
        }
      }}
    >
      <div className="max-w-6xl mx-auto p-4 md:p-6 bg-slate-100 min-h-screen text-slate-800 space-y-6">
        {notificacion && (
          <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50">
            <div className={`px-5 py-3 rounded-xl shadow-2xl border text-xs font-bold ${
              notificacion.tipo === 'exito' ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-red-50 border-red-300 text-red-900'
            }`}>
              {notificacion.mensaje}
            </div>
          </div>
        )}

        {/* CABECERA */}
        <div className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-2xl shadow-sm border">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Logo Rico Farms" className="h-11 w-auto object-contain rounded-lg" />
            <div>
              <h1 className="font-black text-base text-slate-900">Captura Preliminar (Acarreo / Campo) — Rico Farms</h1>
              <p className="text-xs text-slate-500">
                Sesión activa: <span className="font-bold text-emerald-700">{usuarioNombre} ({usuarioId})</span>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={cargarRegistros} className="flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl font-semibold cursor-pointer">
              <RefreshCcw className="w-4 h-4" /> Actualizar
            </button>
            <button
              onClick={() => {
                localStorage.removeItem('usuario_id');
                localStorage.removeItem('inspector_id_activo');
                router.push('/');
              }}
              className="flex items-center gap-1.5 text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded-xl font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>
        </div>

        {/* FORMULARIO DE CAPTURA PRELIMINAR */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border space-y-4">
          <h2 className="font-black text-sm text-slate-900 uppercase border-b pb-3">NUEVO REGISTRO PRELIMINAR</h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border">
              <div>
                <label className="text-slate-600 block mb-1 font-bold">Fecha</label>
                <input type="date" value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} required className="w-full border p-2 rounded-xl bg-white font-bold" />
              </div>
              <div>
                <label className="text-slate-600 block mb-1 font-bold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" /> Hora de acarreo
                </label>
                <input type="text" value={form.hora_acarreo} onChange={e => setForm({ ...form, hora_acarreo: e.target.value })} placeholder="Ej. 2:00 PM" required className="w-full border p-2 rounded-xl bg-white font-bold" />
              </div>
              <div>
                <label className="text-slate-600 block mb-1 font-bold flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-emerald-600" /> Peso Neto (KG)
                </label>
                <input type="number" step="0.01" value={form.peso_neto_kg} onChange={e => setForm({ ...form, peso_neto_kg: e.target.value })} required placeholder="Ej. 14.0" className="w-full border p-2 rounded-xl bg-white font-bold" />
              </div>
              <div>
                <label className="text-slate-600 block mb-1 font-bold text-cyan-800 flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-cyan-600" /> Temp (°C)
                </label>
                <input type="number" step="0.1" value={form.temperatura_c} onChange={e => setForm({ ...form, temperatura_c: e.target.value })} required placeholder="Ej. 31.9" className="w-full border p-2 rounded-xl bg-cyan-50 font-black text-cyan-900" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-slate-600 block mb-1 font-bold">Producto</label>
                <select value={form.producto} onChange={handleProductoChange} required className="w-full border p-2.5 rounded-xl bg-white font-bold">
                  <option value="">-- Selecciona Producto --</option>
                  {Object.keys(CATALOGO_PRODUCTOS).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-600 block mb-1 font-bold">Variedad</label>
                <select value={form.variedad} onChange={e => setForm({ ...form, variedad: e.target.value })} className="w-full border p-2.5 rounded-xl bg-white font-bold">
                  {confActual.variedades.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-600 block mb-1 font-bold">Etapa</label>
                <select value={form.etapa} onChange={handleEtapaChange} className="w-full border p-2.5 rounded-xl bg-white font-bold">
                  {confActual.etapas.map(et => <option key={et.nombre} value={et.nombre}>{et.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-600 block mb-1 font-bold">Cuadro</label>
                <select value={form.cuadro} onChange={e => setForm({ ...form, cuadro: e.target.value })} className="w-full border p-2.5 rounded-xl bg-white font-bold">
                  {etapaObj.cuadros.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {form.producto && (
              <div className="bg-slate-50 p-3 rounded-xl border space-y-2">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-emerald-600" /> Tamaños / Calibres (PZ y %)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {listaTamanos.map(tam => {
                    const pzVal = tamanosPz[tam] || 0;
                    return (
                      <div key={tam} className="bg-white p-2 rounded-lg border text-center space-y-1">
                        <label className="text-[10px] font-bold text-slate-600 block uppercase">{tam}</label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={pzVal}
                          onChange={e => handleTamanoChange(tam, parseEntero(e.target.value))}
                          className="w-full border rounded p-1 text-slate-900 font-black text-center bg-slate-50"
                        />
                        <span className="text-[10px] font-bold text-emerald-700 block">
                          {calcularPct(pzVal, basePct)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TOTALES DE CALIDAD Y FRUTA */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-emerald-50/40 p-3 rounded-xl border border-emerald-200">
              <div>
                <label className="text-slate-700 block mb-1 font-bold">Total de Fruta (PZ)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.total_fruta_pz}
                  onChange={e => setForm({ ...form, total_fruta_pz: parseEntero(e.target.value) })}
                  required
                  placeholder="Ej. 83"
                  className="w-full border p-2 rounded-xl bg-white font-black"
                />
              </div>
              <div>
                <label className="text-slate-700 block mb-1 font-bold">1a. Calidad (PZ) — {pct1Preview}%</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.pz_primera}
                  onChange={e => setForm({ ...form, pz_primera: parseEntero(e.target.value) })}
                  placeholder="0"
                  className="w-full border p-2 rounded-xl bg-white font-bold"
                />
              </div>
              <div>
                <label className="text-slate-700 block mb-1 font-bold">2a. Calidad (PZ) — {pct2Preview}%</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.pz_segunda}
                  onChange={e => setForm({ ...form, pz_segunda: parseEntero(e.target.value) })}
                  placeholder="0"
                  className="w-full border p-2 rounded-xl bg-white font-bold"
                />
              </div>
              <div>
                <label className="text-slate-700 block mb-1 font-bold">Rezaga (PZ) — {pctRezPreview}%</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.pz_rezaga}
                  onChange={e => setForm({ ...form, pz_rezaga: parseEntero(e.target.value) })}
                  placeholder="0"
                  className="w-full border p-2 rounded-xl bg-white font-bold"
                />
              </div>
            </div>

            {/* DEFECTOS DE #2 Y REZAGA */}
            <div className="bg-slate-50 p-4 rounded-xl border space-y-3">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-600" /> Desglose de Defectos (#2 Calidad y Rezaga)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1 font-bold">Grupo</label>
                  <select
                    value={nuevoDef.clasificacion}
                    onChange={e => {
                      const g = e.target.value as 'Segunda' | 'Rezaga';
                      setNuevoDef({ clasificacion: g, tipo: DEFECTOS_PRELIMINAR[g][0], personalizado: '', piezas: 1 });
                    }}
                    className="w-full border p-2 rounded-lg bg-white font-bold"
                  >
                    <option value="Segunda">Defectos de #2 Calidad</option>
                    <option value="Rezaga">Defectos de Rezaga</option>
                  </select>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] text-slate-500 block mb-1 font-bold">Tipo de Daño / Defecto</label>
                  <select
                    value={nuevoDef.tipo}
                    onChange={e => setNuevoDef({ ...nuevoDef, tipo: e.target.value })}
                    className="w-full border p-2 rounded-lg bg-white font-bold"
                  >
                    {DEFECTOS_PRELIMINAR[nuevoDef.clasificacion].map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {nuevoDef.tipo === 'OTRO' && (
                    <input
                      type="text"
                      placeholder="Especifica el defecto..."
                      value={nuevoDef.personalizado}
                      onChange={e => setNuevoDef({ ...nuevoDef, personalizado: e.target.value })}
                      className="w-full border p-2 rounded-lg bg-amber-50 font-bold border-amber-300 mt-1"
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  <div className="w-24">
                    <label className="text-[10px] text-slate-500 block mb-1 font-bold">Piezas</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={nuevoDef.piezas}
                      onChange={e => setNuevoDef({ ...nuevoDef, piezas: Math.max(1, parseEntero(e.target.value)) })}
                      className="w-full border p-2 rounded-lg bg-white font-bold text-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={agregarDefecto}
                    className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Agregar
                  </button>
                </div>
              </div>

              {(defectosSeg.length > 0 || defectosRez.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="bg-white p-3 rounded-xl border space-y-1.5">
                    <p className="font-bold text-amber-800 text-[11px] uppercase">#2 Calidad</p>
                    {defectosSeg.map((d, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs bg-amber-50/60 px-2.5 py-1.5 rounded-lg">
                        <span><b>{d.tipo}</b>: {d.piezas} pz <span className="text-amber-900 font-bold">({calcularPct(d.piezas, basePct)}%)</span></span>
                        <button type="button" onClick={() => eliminarDefectoSegunda(idx)} className="text-red-500 hover:text-red-700 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white p-3 rounded-xl border space-y-1.5">
                    <p className="font-bold text-rose-800 text-[11px] uppercase">Rezaga</p>
                    {defectosRez.map((d, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs bg-rose-50/60 px-2.5 py-1.5 rounded-lg">
                        <span><b>{d.tipo}</b>: {d.piezas} pz <span className="text-rose-900 font-bold">({calcularPct(d.piezas, basePct)}%)</span></span>
                        <button type="button" onClick={() => eliminarDefectoRezaga(idx)} className="text-red-500 hover:text-red-700 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-600 block mb-1 font-bold">Cajas Pronosticadas (opcional)</label>
                <input type="number" min="0" step="1" value={form.cajas_pronosticadas} onChange={e => setForm({ ...form, cajas_pronosticadas: parseEntero(e.target.value) })} placeholder="0" className="w-full border p-2 rounded-xl bg-white font-bold" />
              </div>
              <div>
                <label className="text-slate-600 block mb-1 font-bold">Cajas Recibidas (opcional)</label>
                <input type="number" min="0" step="1" value={form.cajas_recibidas} onChange={e => setForm({ ...form, cajas_recibidas: parseEntero(e.target.value) })} placeholder="0" className="w-full border p-2 rounded-xl bg-white font-bold" />
              </div>
              <div>
                <label className="text-slate-600 block mb-1 font-bold">Observaciones / Alertas de Campo</label>
                <input type="text" value={form.observaciones} onChange={e => setForm({ ...form, observaciones: e.target.value })} placeholder="Ej. Porcentajes altos en lacrado..." className="w-full border p-2 rounded-xl bg-white font-bold" />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={limpiarFormulario} className="px-4 py-2.5 rounded-xl border font-bold text-slate-600 hover:bg-slate-50 cursor-pointer">
                Limpiar
              </button>
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-black shadow-md cursor-pointer">
                Guardar Preliminar
              </button>
            </div>
          </form>
        </div>

        {/* HISTORIAL DEL USUARIO */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border space-y-3">
          <h2 className="font-black text-sm text-slate-900 uppercase">MIS REGISTROS PRELIMINARES ({misRegistros.length})</h2>
          {loading ? (
            <p className="text-xs text-slate-500">Cargando registros...</p>
          ) : misRegistros.length === 0 ? (
            <p className="text-xs text-slate-500">Aún no has capturado registros preliminares.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b bg-slate-50 text-slate-600">
                    <th className="p-2.5">Fecha / Hora</th>
                    <th className="p-2.5">Producto / Etapa</th>
                    <th className="p-2.5">Cuadro</th>
                    <th className="p-2.5">Peso Neto</th>
                    <th className="p-2.5">Total PZ</th>
                    <th className="p-2.5">1a / 2a / Rezaga</th>
                  </tr>
                </thead>
                <tbody>
                  {misRegistros.map(r => (
                    <tr key={r.id} className="border-b hover:bg-slate-50">
                      <td className="p-2.5 font-bold">{String(r.fecha).split('T')[0]} · {r.hora_acarreo}</td>
                      <td className="p-2.5 font-bold text-slate-900">{r.producto} <span className="text-slate-500 font-normal">({r.etapa})</span></td>
                      <td className="p-2.5 font-bold">{r.cuadro}</td>
                      <td className="p-2.5">{r.peso_neto_kg} KG</td>
                      <td className="p-2.5 font-bold">{Number(r.total_fruta_pz || 0).toFixed(0)}</td>
                      <td className="p-2.5 text-[11px]">
                        1ª: <b>{r.pct_primera}%</b> · 2ª: <b>{r.pct_segunda}%</b> · Rez: <b>{r.pct_rezaga}%</b>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </GuardiaSesion>
  );
}