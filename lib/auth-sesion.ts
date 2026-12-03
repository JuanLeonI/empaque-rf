import crypto from 'crypto';
import { cookies } from 'next/headers';

const SESSION_SECRET = process.env.SESSION_SECRET || 'rico-farms-sesion-secreta-2026';

export interface DatosSesion {
  id: string;
  nombre: string;
  rol: string;
  exp: number;
}

export function verificarTokenSesion(token?: string | null): DatosSesion | null {
  if (!token) return null;
  const partes = token.split('.');
  if (partes.length !== 2) return null;

  const [payloadBase64, firmaRecibida] = partes;
  const firmaEsperada = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadBase64)
    .digest('hex');

  const bufA = Buffer.from(firmaRecibida, 'utf8');
  const bufB = Buffer.from(firmaEsperada, 'utf8');
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadBase64, 'base64url').toString('utf8')) as DatosSesion;
    if (!decoded.exp || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function obtenerSesionActual(): Promise<DatosSesion | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('rf_session')?.value;
  return verificarTokenSesion(token);
}