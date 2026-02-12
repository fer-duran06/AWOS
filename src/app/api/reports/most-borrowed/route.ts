import { query } from '@/src/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 10;
    const offset = (page - 1) * limit;

    let sql = 'SELECT * FROM vw_most_borrowed_books WHERE 1=1';
    const params: any[] = [];

    if (search) {
      sql += ' AND (titulo ILIKE $1 OR autor ILIKE $1)';
      params.push(`%${search}%`);
    }

    sql += ` ORDER BY ranking LIMIT ${limit} OFFSET ${offset}`;

    const result = await query(sql, params);
    
    const countSql = search 
      ? 'SELECT COUNT(*) FROM vw_most_borrowed_books WHERE (titulo ILIKE $1 OR autor ILIKE $1)'
      : 'SELECT COUNT(*) FROM vw_most_borrowed_books';
    const countParams = search ? [`%${search}%`] : [];
    const countResult = await query(countSql, countParams);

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