import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

function calcularPorcentaje(piezas: number, total: number): number {
  if (!total || total <= 0) return 0;
  return Number(((piezas / total) * 100).toFixed(1));
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const inspectorId = searchParams.get('inspector_id');
    const fecha = searchParams.get('fecha');

    const condiciones: string[] = [];
    const valores: unknown[] = [];

    if (inspectorId) {
      valores.push(inspectorId.trim());
      condiciones.push(`TRIM(p.inspector_id) = $${valores.length}`);
    }

    if (fecha) {
      valores.push(fecha);
      condiciones.push(`p.fecha = $${valores.length}`);
    }

    const whereClause = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const result = await query(
      `
      SELECT p.*, COALESCE(u.nombre, p.nombre_inspector) AS nombre_inspector
      FROM preliminares p
      LEFT JOIN usuarios u ON TRIM(p.inspector_id) = TRIM(u.id)
      ${whereClause}
      ORDER BY p.id DESC
      `,
      valores
    );

    return NextResponse.json(result.rows);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error al consultar preliminares';
    console.error('Error GET /api/preliminares:', errorMessage);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      fecha,
      hora_acarreo,
      inspector_id,
      nombre_inspector,
      producto,
      variedad,
      etapa,
      cuadro,
      peso_neto_kg,
      temperatura_c,
      total_fruta_pz,
      pz_primera,
      pz_segunda,
      pz_rezaga,
      tamanos_pz,
      defectos_segunda_pz,
      defectos_rezaga_pz,
      cajas_pronosticadas,
      cajas_recibidas,
      observaciones
    } = body;

    const totalFruta = Number(total_fruta_pz || 0);
    const pz1 = Number(pz_primera || 0);
    const pz2 = Number(pz_segunda || 0);
    const pzRez = Number(pz_rezaga || 0);

    const baseCalculo = totalFruta > 0 ? totalFruta : pz1 + pz2 + pzRez;

    const pct1 = calcularPorcentaje(pz1, baseCalculo);
    const pct2 = calcularPorcentaje(pz2, baseCalculo);
    const pctRez = calcularPorcentaje(pzRez, baseCalculo);

    const sql = `
      INSERT INTO preliminares (
        fecha, hora_acarreo, inspector_id, nombre_inspector,
        producto, variedad, etapa, cuadro,
        peso_neto_kg, temperatura_c, total_fruta_pz,
        pz_primera, pct_primera, pz_segunda, pct_segunda, pz_rezaga, pct_rezaga,
        tamanos_pz, defectos_segunda_pz, defectos_rezaga_pz,
        cajas_pronosticadas, cajas_recibidas, observaciones
      )
      VALUES (
        $1, $2, $3, $4,
        $5, $6, $7, $8,
        $9, $10, $11,
        $12, $13, $14, $15, $16, $17,
        $18::jsonb, $19::jsonb, $20::jsonb,
        $21, $22, $23
      )
      RETURNING *;
    `;

    const values = [
      fecha || new Date().toISOString().split('T')[0],
      hora_acarreo || '08:00 AM',
      inspector_id || '005',
      nombre_inspector || null,
      producto || 'Zucchini',
      variedad || '',
      etapa || 'Etapa - 1',
      cuadro || '1',
      Number(peso_neto_kg || 0),
      Number(temperatura_c || 0),
      baseCalculo,
      pz1,
      pct1,
      pz2,
      pct2,
      pzRez,
      pctRez,
      JSON.stringify(tamanos_pz || {}),
      JSON.stringify(defectos_segunda_pz || {}),
      JSON.stringify(defectos_rezaga_pz || {}),
      Number(cajas_pronosticadas || 0),
      Number(cajas_recibidas || 0),
      observaciones || ''
    ];

    const result = await query(sql, values);
    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error al guardar preliminar';
    console.error('Error POST /api/preliminares:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}