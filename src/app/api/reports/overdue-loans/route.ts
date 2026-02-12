import { query } from '@/src/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const minDays = parseInt(searchParams.get('min_days') || '0');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 10;
    const offset = (page - 1) * limit;

    const sql = `SELECT * FROM vw_overdue_loans WHERE dias_atraso >= $1 ORDER BY dias_atraso DESC LIMIT ${limit} OFFSET ${offset}`;
    const result = await query(sql, [minDays]);

    const countResult = await query('SELECT COUNT(*) FROM vw_overdue_loans WHERE dias_atraso >= $1', [minDays]);

    return NextResponse.json({
      data: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].count) / limit)
      }
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}