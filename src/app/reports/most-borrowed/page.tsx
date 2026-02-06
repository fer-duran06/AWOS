import Link from 'next/link';
import { query } from '@/lib/db';
interface Book {
  book_id: number;
  titulo: string;
  autor: string;
  categoria: string;
  total_prestamos: number;
  ranking: number;
  porcentaje_del_total: number;
}

export default async function MostBorrowedPage({
  searchParams,
}: {
  searchParams: { search?: string; page?: string };
}) {
  const searchTerm = searchParams.search || '';
  const currentPage = parseInt(searchParams.page || '1');
  const itemsPerPage = 10;
  const offset = (currentPage - 1) * itemsPerPage;

  let sql = 'SELECT * FROM vw_most_borrowed_books WHERE 1=1';
  const params: any[] = [];

  if (searchTerm) {
    sql += ' AND (titulo ILIKE $1 OR autor ILIKE $1)';
    params.push(`%${searchTerm}%`);
  }

  sql += ` ORDER BY ranking LIMIT ${itemsPerPage} OFFSET ${offset}`;

  const result = await query(sql, params);
  const books: Book[] = result.rows;

  const countResult = await query(
    'SELECT COUNT(*) FROM vw_most_borrowed_books'
  );
  const totalBooks = parseInt(countResult.rows[0].count);
  const totalPages = Math.ceil(totalBooks / itemsPerPage);

  const topBook = books.length > 0 ? books[0] : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
            ← Volver al Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            📚 Libros Más Prestados
          </h1>
          <p className="text-gray-600 mt-2">
            Ranking de libros más solicitados en la biblioteca
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {topBook && (
          <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-lg shadow-lg p-6 mb-8 text-white">
            <h2 className="text-2xl font-bold mb-2">🏆 Libro Más Popular</h2>
            <p className="text-3xl font-bold">{topBook.titulo}</p>
            <p className="text-xl opacity-90">{topBook.autor}</p>
            <p className="text-lg mt-2">
              {topBook.total_prestamos} préstamos ({topBook.porcentaje_del_total}% del total)
            </p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <form method="GET" action="/reports/most-borrowed">
            <div className="flex gap-4">
              <input
                type="text"
                name="search"
                placeholder="Buscar por título o autor..."
                defaultValue={searchTerm}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Buscar
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ranking
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Título
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Autor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoría
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Préstamos
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  % Total
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {books.map((book) => (
                <tr key={book.book_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-2xl font-bold text-blue-600">
                      #{book.ranking}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {book.titulo}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-500">{book.autor}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {book.categoria}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">
                      {book.total_prestamos}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {book.porcentaje_del_total}%
                    </div>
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
                href={`/reports/most-borrowed?page=${currentPage - 1}${searchTerm ? `&search=${searchTerm}` : ''}`}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Anterior
              </Link>
            )}
            <span className="px-4 py-2 bg-blue-600 text-white rounded-lg">
              Página {currentPage} de {totalPages}
            </span>
            {currentPage < totalPages && (
              <Link
                href={`/reports/most-borrowed?page=${currentPage + 1}${searchTerm ? `&search=${searchTerm}` : ''}`}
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