'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

interface FineSummary {
  anio: number;
  mes: number;
  periodo: string;
  periodo_texto: string;
  total_multas: number;
  monto_total: number;
  monto_pagado: number;
  monto_pendiente: number;
  porcentaje_pagado: number;
}

export default function FinesSummaryPage() {
  const [fines, setFines] = useState<FineSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFines();
  }, []);

  const fetchFines = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/reports/fines-summary');
      const data = await response.json();
      setFines(data.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalMultas = fines.reduce((sum, f) => sum + f.total_multas, 0);
  const totalMonto = fines.reduce((sum, f) => sum + parseFloat(f.monto_total.toString()), 0);
  const totalPagado = fines.reduce((sum, f) => sum + parseFloat(f.monto_pagado.toString()), 0);
  const totalPendiente = fines.reduce((sum, f) => sum + parseFloat(f.monto_pendiente.toString()), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
            ← Volver al Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">💰 Resumen de Multas</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-blue-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Total Multas</h3>
            <p className="text-4xl font-bold">{totalMultas}</p>
          </div>
          <div className="bg-green-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Monto Total</h3>
            <p className="text-4xl font-bold">${totalMonto.toFixed(2)}</p>
          </div>
          <div className="bg-emerald-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Pagado</h3>
            <p className="text-4xl font-bold">${totalPagado.toFixed(2)}</p>
          </div>
          <div className="bg-orange-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Pendiente</h3>
            <p className="text-4xl font-bold">${totalPendiente.toFixed(2)}</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">Cargando...</div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Período</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Multas</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pagado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pendiente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">% Pagado</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {fines.map((fine) => (
                  <tr key={fine.periodo} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{fine.periodo_texto}</td>
                    <td className="px-6 py-4 text-lg font-bold text-gray-900">{fine.total_multas}</td>
                    <td className="px-6 py-4 text-lg font-bold text-gray-900">
                      ${parseFloat(fine.monto_total.toString()).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-lg font-bold text-green-600">
                      ${parseFloat(fine.monto_pagado.toString()).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-lg font-bold text-orange-600">
                      ${parseFloat(fine.monto_pendiente.toString()).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-green-600 h-2.5 rounded-full" 
                            style={{ width: `${fine.porcentaje_pagado}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">
                          {parseFloat(fine.porcentaje_pagado.toString()).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}