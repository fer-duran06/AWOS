import Link from 'next/link';
import { query } from '@/lib/db';

interface MemberActivity {
  member_id: number;
  nombre_socio: string;
  email_socio: string;
  tipo_socio: string;
  fecha_registro: string;
  total_prestamos: number;
  prestamos_vencidos: number;
  prestamos_atrasados: number;
  tasa_atraso: number;
  multas_pendientes: number;
  clasificacion: string;
}

export default async function MemberActivityPage() {
  const result = await query('SELECT * FROM vw_member_activity ORDER BY tasa_atraso DESC, total_prestamos DESC');
  const members: MemberActivity[] = result.rows;

  const totalMembers = members.length;
  const excelentes = members.filter(m => m.clasificacion === 'Excelente').length;
  const altoRiesgo = members.filter(m => m.clasificacion === 'Alto Riesgo').length;
  const totalMultasPendientes = members.reduce((sum, m) => sum + parseFloat(m.multas_pendientes.toString()), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
            ← Volver al Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            👥 Actividad de Socios
          </h1>
          <p className="text-gray-600 mt-2">
            Usuarios más activos y comportamiento de devoluciones
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-purple-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Total Socios</h3>
            <p className="text-4xl font-bold">{totalMembers}</p>
          </div>
          <div className="bg-green-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Excelentes</h3>
            <p className="text-4xl font-bold">{excelentes}</p>
          </div>
          <div className="bg-red-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Alto Riesgo</h3>
            <p className="text-4xl font-bold">{altoRiesgo}</p>
          </div>
          <div className="bg-orange-500 rounded-lg shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Multas Pendientes</h3>
            <p className="text-4xl font-bold">${totalMultasPendientes.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Socio</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Préstamos</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vencidos</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tasa Atraso</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Multas</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Clasificación</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {members.map((member) => (
                <tr key={member.member_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{member.nombre_socio}</div>
                    <div className="text-sm text-gray-500">{member.email_socio}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      member.tipo_socio === 'profesor' ? 'bg-blue-100 text-blue-800' :
                      member.tipo_socio === 'estudiante' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {member.tipo_socio}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-lg font-bold text-gray-900">{member.total_prestamos}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-lg font-bold text-red-600">{member.prestamos_vencidos}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-20 bg-gray-200 rounded-full h-2.5 mr-2">
                        <div 
                          className={`h-2.5 rounded-full ${
                            member.tasa_atraso === 0 ? 'bg-green-600' :
                            member.tasa_atraso < 20 ? 'bg-yellow-500' :
                            member.tasa_atraso < 50 ? 'bg-orange-500' :
                            'bg-red-600'
                          }`}
                          style={{ width: `${Math.min(member.tasa_atraso, 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">
                        {parseFloat(member.tasa_atraso.toString()).toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-lg font-bold text-orange-600">
                      ${parseFloat(member.multas_pendientes.toString()).toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      member.clasificacion === 'Excelente' ? 'bg-green-100 text-green-800' :
                      member.clasificacion === 'Bueno' ? 'bg-blue-100 text-blue-800' :
                      member.clasificacion === 'Regular' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {member.clasificacion}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}