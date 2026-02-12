'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

interface Book {
  book_id: number;
  titulo: string;
  autor: string;
  categoria: string;
  total_prestamos: number;
  ranking: number;
  porcentaje_del_total: number;
}

export default function MostBorrowedPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchBooks();
  }, [currentPage, search]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/reports/most-borrowed?search=${search}&page=${currentPage}`);
      const data = await response.json();
      setBooks(data.data);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const topBook = books.length > 0 ? books[0] : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
            ← Volver al Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">📚 Libros Más Prestados</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {topBook && (
          <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-lg shadow-lg p-6 mb-8 text-white">
            <h2 className="text-2xl font-bold mb-2">🏆 Libro Más Popular</h2>
            <p className="text-3xl font-bold">{topBook.titulo}</p>
            <p className="text-xl opacity-90">{topBook.autor}</p>
            <p className="text-lg mt-2">{topBook.total_prestamos} préstamos</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <form onSubmit={handleSearch}>
            <div className="flex gap-4">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por título o autor..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
              />
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Buscar
              </button>
            </div>
          </form>
        </div>

        {loading ? (
          <div className="text-center py-12">Cargando...</div>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ranking</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Autor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoría</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Préstamos</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {books.map((book) => (
                    <tr key={book.book_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <span className="text-2xl font-bold text-blue-600">#{book.ranking}</span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{book.titulo}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{book.autor}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {book.categoria}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-900">{book.total_prestamos}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="mt-6 flex justify-center gap-2">
                {currentPage > 1 && (
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Anterior
                  </button>
                )}
                <span className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                  Página {currentPage} de {totalPages}
                </span>
                {currentPage < totalPages && (
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Siguiente
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}