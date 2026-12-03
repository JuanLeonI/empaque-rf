import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { query } from '@/lib/db';

const SESSION_SECRET = process.env.SESSION_SECRET || 'rico-farms-sesion-secreta-2026';

function crearFirma(payloadBase64: string): string {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadBase64)
    .digest('hex');
}

function crearTokenSesion(usuario: { id: string | number; nombre: string; rol: string }): string {
  const payload = Buffer.from(
    JSON.stringify({
      id: String(usuario.id).trim(),
      nombre: String(usuario.nombre).trim(),
      rol: String(usuario.rol).trim().toUpperCase(),
      exp: Date.now() + 1000 * 60 * 60 * 12 // 12 horas
    })
  ).toString('base64url');

  const firma = crearFirma(payload);
  return `${payload}.${firma}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const id = String(body.id || '').trim();
    const password = String(body.password || '').trim();

    const result = await query(
      'SELECT id, nombre, rol FROM usuarios WHERE TRIM(id) = $1 AND TRIM(password_hash) = $2',
      [id, password]
    );

    if (result.rows.length > 0) {
      const user = {
        id: String(result.rows[0].id).trim(),
        nombre: String(result.rows[0].nombre).trim(),
        rol: String(result.rows[0].rol).trim().toUpperCase()
      };

      const token = crearTokenSesion(user);
      const response = NextResponse.json({ success: true, user });

      response.cookies.set('rf_session', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 12 // 12 horas
      });

      return response;
    }

    return NextResponse.json(
      { success: false, message: 'ID o contraseña incorrectos' },
      { status: 401 }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error de conexión a la base de datos';
    console.error('Error en API Auth:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}