"use client";
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, LogOut } from 'lucide-react';

export interface UsuarioSesion {
  id: string;
  nombre: string;
  rol: string;
}

interface GuardiaSesionProps {
  children: React.ReactNode;
  rolesPermitidos?: string[];
  onAutorizado?: (usuario: UsuarioSesion) => void;
}

function resolverSesionLocal(rolesKey: string): {
  estado: 'cargando' | 'autorizado' | 'denegado' | 'sin_sesion';
  usuario: UsuarioSesion | null;
} {
  if (typeof window === 'undefined') {
    return { estado: 'cargando', usuario: null };
  }

  const idGuardado =
    localStorage.getItem('usuario_id') ||
    localStorage.getItem('inspector_id_activo') ||
    '';
  const nombreGuardado = localStorage.getItem('usuario_nombre') || '';
  const rolGuardado = (localStorage.getItem('usuario_rol') || '').toUpperCase();

  if (!idGuardado && !rolGuardado) {
    return { estado: 'sin_sesion', usuario: null };
  }

  let rolEfectivo = rolGuardado;
  if (!rolEfectivo) {
    if (idGuardado === '200') {
      rolEfectivo = 'SUBADMIN_PRELIMINAR';
    } else if (idGuardado === '005' || idGuardado === '006') {
      rolEfectivo = 'INSPECTOR_PRELIMINAR';
    } else if (idGuardado === '004') {
      rolEfectivo = 'INSPECTOR_TEMP';
    } else if (['001', '002', '003'].includes(idGuardado)) {
      rolEfectivo = 'INSPECTOR_GENERAL';
    } else {
      rolEfectivo = 'ADMIN';
    }
  }

  const nombreEfectivo =
    nombreGuardado ||
    (idGuardado === '200'
      ? 'Joel'
      : idGuardado === '005'
      ? 'Antonio'
      : idGuardado === '006'
      ? 'José Juan'
      : idGuardado === '001'
      ? 'Rubí'
      : idGuardado === '002'
      ? 'Martha'
      : idGuardado === '003'
      ? 'Mónica'
      : `Usuario (${idGuardado || rolEfectivo})`);

  const usuarioObj: UsuarioSesion = {
    id: idGuardado || 'ADMIN',
    nombre: nombreEfectivo,
    rol: rolEfectivo,
  };

  const permitidosNormalizados = rolesKey ? rolesKey.split('|') : [];
  if (
    permitidosNormalizados.includes('INSPECTOR_TEMP') &&
    !permitidosNormalizados.includes('INSPECTOR_TEMPERATURA')
  ) {
    permitidosNormalizados.push('INSPECTOR_TEMPERATURA');
  }
  if (
    permitidosNormalizados.includes('INSPECTOR_TEMPERATURA') &&
    !permitidosNormalizados.includes('INSPECTOR_TEMP')
  ) {
    permitidosNormalizados.push('INSPECTOR_TEMP');
  }

  if (
    permitidosNormalizados.length > 0 &&
    !permitidosNormalizados.includes(rolEfectivo)
  ) {
    return { estado: 'denegado', usuario: usuarioObj };
  }

  return { estado: 'autorizado', usuario: usuarioObj };
}

export default function GuardiaSesion({
  children,
  rolesPermitidos = [],
  onAutorizado,
}: GuardiaSesionProps) {
  const router = useRouter();
  const rolesKey = rolesPermitidos.map((r) => r.toUpperCase()).join('|');

  const [sesion, setSesion] = useState<{
    estado: 'cargando' | 'autorizado' | 'denegado' | 'sin_sesion';
    usuario: UsuarioSesion | null;
  }>({ estado: 'cargando', usuario: null });

  const onAutorizadoRef = useRef(onAutorizado);

  useEffect(() => {
    onAutorizadoRef.current = onAutorizado;
  }, [onAutorizado]);

  useEffect(() => {
    const idTimer = window.setTimeout(() => {
      const resultado = resolverSesionLocal(rolesKey);
      setSesion(resultado);

      if (resultado.estado === 'sin_sesion') {
        router.replace('/');
        return;
      }

      if (resultado.estado === 'autorizado' && resultado.usuario && onAutorizadoRef.current) {
        onAutorizadoRef.current(resultado.usuario);
      }
    }, 0);

    return () => window.clearTimeout(idTimer);
  }, [router, rolesKey]);

  if (sesion.estado === 'cargando' || sesion.estado === 'sin_sesion') {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white px-6 py-4 rounded-2xl shadow-sm border text-xs font-bold text-slate-600">
          Verificando sesión y permisos...
        </div>
      </div>
    );
  }

  if (sesion.estado === 'denegado') {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white p-6 rounded-2xl shadow-sm border border-red-200 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-black text-base text-slate-900">Acceso restringido</h2>
            <p className="text-xs text-slate-600">
              Tu sesión actual ({sesion.usuario?.nombre} · {sesion.usuario?.rol}) no tiene permisos para ver esta sección.
            </p>
          </div>
          <div className="flex justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2 rounded-xl border text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Volver
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('usuario_id');
                localStorage.removeItem('usuario_nombre');
                localStorage.removeItem('usuario_rol');
                localStorage.removeItem('inspector_id_activo');
                router.push('/');
              }}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}