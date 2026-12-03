import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

function calcularPorcentaje(piezas: number, total: number): number {
  if (!total || total <= 0) return 0;
  return Number(((piezas / total) * 100).toFixed(1));
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const {
      fecha,
      hora_acarreo,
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
      UPDATE preliminares
      SET
        fecha = $1,
        hora_acarreo = $2,
        producto = $3,
        variedad = $4,
        etapa = $5,
        cuadro = $6,
        peso_neto_kg = $7,
        temperatura_c = $8,
        total_fruta_pz = $9,
        pz_primera = $10,
        pct_primera = $11,
        pz_segunda = $12,
        pct_segunda = $13,
        pz_rezaga = $14,
        pct_rezaga = $15,
        tamanos_pz = $16::jsonb,
        defectos_segunda_pz = $17::jsonb,
        defectos_rezaga_pz = $18::jsonb,
        cajas_pronosticadas = $19,
        cajas_recibidas = $20,
        observaciones = $21
      WHERE id = $22
      RETURNING *;
    `;

    const values = [
      fecha,
      hora_acarreo,
      producto,
      variedad || '',
      etapa || '',
      cuadro || '',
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
      observaciones || '',
      Number(id)
    ];

    const result = await query(sql, values);

    if (result.rowCount === 0) {
      return NextResponse.json({ success: false, error: 'Registro no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error al actualizar preliminar';
    console.error('Error PUT /api/preliminares/[id]:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const result = await query('DELETE FROM preliminares WHERE id = $1 RETURNING id;', [Number(id)]);

    if (result.rowCount === 0) {
      return NextResponse.json({ success: false, error: 'Registro no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error al eliminar preliminar';
    console.error('Error DELETE /api/preliminares/[id]:', errorMessage);
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}