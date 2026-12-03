"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export interface UsuarioSesion {
  id: string;
  nombre: string;
  rol: string;
}

interface GuardiaSesionProps {
  children: React.ReactNode;
  rolesPermitidos: string[];
  onAutorizado?: (user: UsuarioSesion) => void;
}

function rutaPorRol(rol: string): string {
  switch (rol.toUpperCase().trim()) {
    case 'ADMIN':
      return '/admin';
    case 'SUBADMIN_PRELIMINAR':
      return '/preliminar-admin';
    case 'INSPECTOR_PRELIMINAR':
      return '/preliminar';
    case 'INSPECTOR_GENERAL':
      return '/inspector';
    case 'INSPECTOR_TEMP':
      return '/temperatura';
    default:
      return '/';
  }
}

export function GuardiaSesion({
  children,
  rolesPermitidos,
  onAutorizado
}: GuardiaSesionProps) {
  const router = useRouter();
  const [autorizado, setAutorizado] = useState(false);

  useEffect(() => {
    let activo = true;

    fetch('/api/auth/sesion', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Sin sesión');
        return res.json();
      })
      .then((data) => {
        if (!activo) return;
        const user = data?.user as UsuarioSesion | undefined;
        if (!data?.authenticated || !user) {
          router.replace('/');
          return;
        }

        const rolActual = String(user.rol || '').toUpperCase().trim();
        const permitidosUpper = rolesPermitidos.map((r) => r.toUpperCase().trim());

        if (!permitidosUpper.includes(rolActual)) {
          router.replace(rutaPorRol(rolActual));
          return;
        }

        onAutorizado?.(user);
        setAutorizado(true);
      })
      .catch(() => {
        if (activo) router.replace('/');
      });

    return () => {
      activo = false;
    };
  }, [router, rolesPermitidos, onAutorizado]);

  if (!autorizado) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-xs font-bold text-slate-600">
        Verificando sesión y permisos...
      </div>
    );
  }

  return <>{children}</>;
}