import { query } from '@/src/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const result = await query('SELECT * FROM vw_member_activity ORDER BY tasa_atraso DESC, total_prestamos DESC');

    return NextResponse.json({
      data: result.rows
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}