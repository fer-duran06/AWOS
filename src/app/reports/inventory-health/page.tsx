'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

interface InventoryHealth {
  categoria: string;
  total_libros: number;
  total_ejemplares: number;
  disponibles: number;
  prestados: number;
  perdidos: number;
  en_mantenimiento: number;
  porcentaje_disponible: number;
  porcentaje_prestado: number;
  estado_salud: string;
}

export default function InventoryHealthPage() {
  const [inventory, setInventory] = useState<InventoryHealth[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/reports/inventory-health');
      const data = await response.json();
      setInventory(data.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalEjemplares = inventory.reduce((sum, i) => sum + i.total_ejemplares, 0);
  const totalDisponibles = inventory.reduce((sum, i) => sum + i.disponibles, 0);
  const totalPrestados = inventory.reduce((sum, i) => sum + i.prestados, 0);
  const totalPerdidos = inventory.reduce((sum, i) => sum + i.perdidos, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
            ← Volver al Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">📦 Salud del Inventario</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-orange-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Total Ejemplares</h3>
            <p className="text-4xl font-bold">{totalEjemplares}</p>
          </div>
          <div className="bg-green-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Disponibles</h3>
            <p className="text-4xl font-bold">{totalDisponibles}</p>
          </div>
          <div className="bg-blue-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Prestados</h3>
            <p className="text-4xl font-bold">{totalPrestados}</p>
          </div>
          <div className="bg-red-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Perdidos</h3>
            <p className="text-4xl font-bold">{totalPerdidos}</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">Cargando...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {inventory.map((item) => (
              <div key={item.categoria} className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className={`px-6 py-4 ${
                  item.estado_salud === 'Saludable' ? 'bg-green-500' :
                  item.estado_salud === 'Moderado' ? 'bg-yellow-500' : 'bg-red-500'
                }`}>
                  <h3 className="text-2xl font-bold text-white">{item.categoria}</h3>
                  <p className="text-white opacity-90">{item.total_libros} libros</p>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Total Ejemplares</p>
                      <p className="text-2xl font-bold text-gray-900">{item.total_ejemplares}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Estado</p>
                      <p className={`text-2xl font-bold ${
                        item.estado_salud === 'Saludable' ? 'text-green-600' :
                        item.estado_salud === 'Moderado' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {item.estado_salud}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Disponibles</span>
                        <span className="font-semibold text-green-600">
                          {item.disponibles} ({item.porcentaje_disponible.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${item.porcentaje_disponible}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Prestados</span>
                        <span className="font-semibold text-blue-600">
                          {item.prestados} ({item.porcentaje_prestado.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${item.porcentaje_prestado}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex justify-between pt-2 border-t">
                      <div className="text-center">
                        <p className="text-xs text-gray-500">Perdidos</p>
                        <p className="text-lg font-bold text-red-600">{item.perdidos}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500">Mantenimiento</p>
                        <p className="text-lg font-bold text-orange-600">{item.en_mantenimiento}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}