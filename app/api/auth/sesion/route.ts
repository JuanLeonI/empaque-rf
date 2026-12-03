import { NextResponse } from 'next/server';
import { obtenerSesionActual } from '@/lib/auth-sesion';

export async function GET() {
  const sesion = await obtenerSesionActual();

  if (!sesion) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: sesion.id,
      nombre: sesion.nombre,
      rol: sesion.rol
    }
  });
}