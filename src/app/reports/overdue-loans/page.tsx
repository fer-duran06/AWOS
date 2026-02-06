import Link from 'next/link';
import { query } from '@/lib/db';

interface OverdueLoan {
  loan_id: number;
  nombre_socio: string;
  email_socio: string;
  tipo_socio: string;
  titulo_libro: string;
  autor_libro: string;
  codigo_ejemplar: string;
  fecha_prestamo: string;
  fecha_vencimiento: string;
  dias_atraso: number;
  monto_multa_sugerido: number;
  nivel_severidad: string;
}

export default async function OverdueLoansPage({
  searchParams,
}: {
  searchParams: { min_days?: string; page?: string };
}) {
  const minDays = parseInt(searchParams.min_days || '0');
  const currentPage = parseInt(searchParams.page || '1');
  const itemsPerPage = 10;
  const offset = (currentPage - 1) * itemsPerPage;

  let sql = 'SELECT * FROM vw_overdue_loans WHERE dias_atraso >= $1';
  const params = [minDays];

  sql += ` ORDER BY dias_atraso DESC LIMIT ${itemsPerPage} OFFSET ${offset}`;

  const result = await query(sql, params);
  const loans: OverdueLoan[] = result.rows;

  const countResult = await query(
    'SELECT COUNT(*) FROM vw_overdue_loans WHERE dias_atraso >= $1',
    [minDays]
  );
  const totalLoans = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalLoans / itemsPerPage);

  const totalMultas = loans.reduce((sum, loan) => sum + parseFloat(loan.monto_multa_sugerido.toString()), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
            ← Volver al Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            ⚠️ Préstamos Vencidos
          </h1>
          <p className="text-gray-600 mt-2">
            Préstamos atrasados con cálculo automático de multas
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-red-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Total Vencidos</h3>
            <p className="text-4xl font-bold">{totalLoans}</p>
          </div>
          <div className="bg-orange-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Multas Sugeridas</h3>
            <p className="text-4xl font-bold">${totalMultas.toFixed(2)}</p>
          </div>
          <div className="bg-yellow-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Promedio Atraso</h3>
            <p className="text-4xl font-bold">
              {loans.length > 0 
                ? Math.round(loans.reduce((sum, l) => sum + l.dias_atraso, 0) / loans.length)
                : 0} días
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <form method="GET" action="/reports/overdue-loans">
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Días de atraso mínimo
                </label>
                <input
                  type="number"
                  name="min_days"
                  min="0"
                  defaultValue={minDays}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Filtrar
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Socio</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Libro</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Días Atraso</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Multa</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severidad</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loans.map((loan) => (
                <tr key={loan.loan_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{loan.nombre_socio}</div>
                    <div className="text-sm text-gray-500">{loan.tipo_socio}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{loan.titulo_libro}</div>
                    <div className="text-sm text-gray-500">{loan.autor_libro}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-2xl font-bold text-red-600">{loan.dias_atraso}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-lg font-bold text-green-600">
                      ${parseFloat(loan.monto_multa_sugerido.toString()).toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      loan.nivel_severidad === 'Crítico' ? 'bg-red-100 text-red-800' :
                      loan.nivel_severidad === 'Grave' ? 'bg-orange-100 text-orange-800' :
                      loan.nivel_severidad === 'Moderado' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {loan.nivel_severidad}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            {currentPage > 1 && (
              <Link
                href={`/reports/overdue-loans?page=${currentPage - 1}&min_days=${minDays}`}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Anterior
              </Link>
            )}
            <span className="px-4 py-2 bg-red-600 text-white rounded-lg">
              Página {currentPage} de {totalPages}
            </span>
            {currentPage < totalPages && (
              <Link
                href={`/reports/overdue-loans?page=${currentPage + 1}&min_days=${minDays}`}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Siguiente
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  );
}