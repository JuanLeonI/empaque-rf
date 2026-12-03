import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const REGLAS_POR_RUTA: { prefix: string; rolesPermitidos: string[] }[] = [
  { prefix: '/admin', rolesPermitidos: ['ADMIN'] },
  { prefix: '/preliminar-admin', rolesPermitidos: ['ADMIN', 'SUBADMIN_PRELIMINAR'] },
  { prefix: '/preliminar', rolesPermitidos: ['ADMIN', 'SUBADMIN_PRELIMINAR', 'INSPECTOR_PRELIMINAR'] },
  { prefix: '/inspector', rolesPermitidos: ['ADMIN', 'INSPECTOR_GENERAL'] },
  { prefix: '/temperatura', rolesPermitidos: ['ADMIN', 'INSPECTOR_TEMP'] }
];

function obtenerRolDesdeToken(token?: string): string | null {
  if (!token || !token.includes('.')) return null;
  try {
    const payloadB64 = token.split('.')[0];
    const base64 = payloadB64.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
    const jsonStr = atob(base64 + pad);
    const data = JSON.parse(jsonStr) as { rol?: string; exp?: number };
    if (!data.exp || Date.now() > data.exp) return null;
    return String(data.rol || '').toUpperCase().trim() || null;
  } catch {
    return null;
  }
}

function rutaInicioPorRol(rol: string | null): string {
  switch (rol) {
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

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const regla = REGLAS_POR_RUTA.find(
    (r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`)
  );

  if (!regla) {
    return NextResponse.next();
  }

  const token = request.cookies.get('rf_session')?.value;
  const rol = obtenerRolDesdeToken(token);

  // 1. Sin sesión válida -> al login
  if (!rol) {
    const loginUrl = new URL('/', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Con sesión pero sin permiso para esa ruta -> lo regresa a su propio panel
  if (!regla.rolesPermitidos.includes(rol)) {
    return NextResponse.redirect(new URL(rutaInicioPorRol(rol), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/preliminar-admin/:path*',
    '/preliminar/:path*',
    '/inspector/:path*',
    '/temperatura/:path*'
  ]
};