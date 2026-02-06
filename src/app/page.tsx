import Link from 'next/link';

export default function Home() {
  const reportes = [
    {
      id: 'most-borrowed',
      titulo: 'Libros Más Prestados',
      descripcion: 'Ranking de libros más solicitados con búsqueda',
      icono: '📚',
      color: 'from-blue-500 to-blue-700'
    },
    {
      id: 'overdue-loans',
      titulo: 'Préstamos Vencidos',
      descripcion: 'Préstamos atrasados con cálculo de multas',
      icono: '⚠️',
      color: 'from-red-500 to-red-700'
    },
    {
      id: 'fines-summary',
      titulo: 'Resumen de Multas',
      descripcion: 'Estadísticas mensuales de multas pagadas y pendientes',
      icono: '💰',
      color: 'from-green-500 to-green-700'
    },
    {
      id: 'member-activity',
      titulo: 'Actividad de Socios',
      descripcion: 'Usuarios más activos y comportamiento de devoluciones',
      icono: '👥',
      color: 'from-purple-500 to-purple-700'
    },
    {
      id: 'inventory-health',
      titulo: 'Salud del Inventario',
      descripcion: 'Estado del inventario por categoría',
      icono: '📦',
      color: 'from-orange-500 to-orange-700'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Sistema de Reportes - Biblioteca
          </h1>
          <p className="text-gray-600 mt-2">
            Dashboard de análisis y estadísticas
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reportes.map((reporte) => (
            <Link
              key={reporte.id}
              href={`/reports/${reporte.id}`}
              className="group"
            >
              <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden">
                <div className={`h-32 bg-gradient-to-r ${reporte.color} flex items-center justify-center`}>
                  <span className="text-6xl">{reporte.icono}</span>
                </div>
                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {reporte.titulo}
                  </h2>
                  <p className="text-gray-600 text-sm">
                    {reporte.descripcion}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}