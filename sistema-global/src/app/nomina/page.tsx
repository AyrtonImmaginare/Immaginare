"use client";

import { useState, useEffect } from "react";

// Tipos para nóminas
interface Nomina {
  id: string;
  empleadoId: string;
  empleadoNombre: string;
  empresaId: string;
  empresaNombre: string;
  periodo: string; // YYYY-MM
  horasTrabajadas: number;
  horasExtras: number;
  salarioBase: number;
  salarioExtra: number;
  bonificaciones: number;
  deducciones: number;
  anticipos: number;
  multas: number;
  salarioBruto: number;
  salarioNeto: number;
  fechaPago: string;
  estado: 'pendiente' | 'procesando' | 'pagado' | 'rechazado';
}

interface EmpresaNomina {
  id: string;
  nombre: string;
  ciudad: string;
  totalEmpleados: number;
  nominaMensual: number;
  nominaAcumulada: number;
  ultimaNomina: string;
}

export default function NominaPage() {
  const [nominas, setNominas] = useState<Nomina[]>([]);
  const [empresas, setEmpresas] = useState<EmpresaNomina[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroEmpresa, setFiltroEmpresa] = useState<string>('todos');
  const [filtroPeriodo, setFiltroPeriodo] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Simular carga de datos
  useEffect(() => {
    // En una implementación real, aquí se llamaría a una API
    setTimeout(() => {
      setNominas([
        { 
          id: "nom-1", 
          empleadoId: "emp-123", 
          empleadoNombre: "Juan Pérez", 
          empresaId: "comp-1", 
          empresaNombre: "Agencia Central", 
          periodo: "2023-06", 
          horasTrabajadas: 160, 
          horasExtras: 8, 
          salarioBase: 2700, 
          salarioExtra: 324, 
          bonificaciones: 100, 
          deducciones: 200, 
          anticipos: 0, 
          multas: 0, 
          salarioBruto: 3124, 
          salarioNeto: 2924, 
          fechaPago: "2023-07-05", 
          estado: "pagado" 
        },
        { 
          id: "nom-2", 
          empleadoId: "emp-456", 
          empleadoNombre: "María García", 
          empresaId: "comp-2", 
          empresaNombre: "Sub-agencia Norte", 
          periodo: "2023-06", 
          horasTrabajadas: 152, 
          horasExtras: 12, 
          salarioBase: 2584, 
          salarioExtra: 486, 
          bonificaciones: 150, 
          deducciones: 180, 
          anticipos: 200, 
          multas: 0, 
          salarioBruto: 3220, 
          salarioNeto: 2840, 
          fechaPago: "2023-07-05", 
          estado: "pagado" 
        },
        { 
          id: "nom-3", 
          empleadoId: "emp-789", 
          empleadoNombre: "Carlos López", 
          empresaId: "comp-1", 
          empresaNombre: "Agencia Central", 
          periodo: "2023-06", 
          horasTrabajadas: 145, 
          horasExtras: 0, 
          salarioBase: 2465, 
          salarioExtra: 0, 
          bonificaciones: 0, 
          deducciones: 250, 
          anticipos: 0, 
          multas: 50, 
          salarioBruto: 2465, 
          salarioNeto: 2165, 
          fechaPago: "2023-07-05", 
          estado: "pagado" 
        },
        { 
          id: "nom-4", 
          empleadoId: "emp-101", 
          empleadoNombre: "Ana Rodríguez", 
          empresaId: "comp-3", 
          empresaNombre: "Sub-agencia Sur", 
          periodo: "2023-06", 
          horasTrabajadas: 168, 
          horasExtras: 16, 
          salarioBase: 2856, 
          salarioExtra: 648, 
          bonificaciones: 200, 
          deducciones: 300, 
          anticipos: 100, 
          multas: 0, 
          salarioBruto: 3704, 
          salarioNeto: 3304, 
          fechaPago: "2023-07-05", 
          estado: "pagado" 
        },
        { 
          id: "nom-5", 
          empleadoId: "emp-202", 
          empleadoNombre: "Luis Fernández", 
          empresaId: "comp-4", 
          empresaNombre: "Agencia Industrial", 
          periodo: "2023-07", 
          horasTrabajadas: 120, 
          horasExtras: 20, 
          salarioBase: 2040, 
          salarioExtra: 810, 
          bonificaciones: 100, 
          deducciones: 150, 
          anticipos: 0, 
          multas: 25, 
          salarioBruto: 2950, 
          salarioNeto: 2775, 
          fechaPago: "", 
          estado: "pendiente" 
        },
      ]);

      setEmpresas([
        { 
          id: "comp-1", 
          nombre: "Agencia Central", 
          ciudad: "Varsovia", 
          totalEmpleados: 89, 
          nominaMensual: 125600, 
          nominaAcumulada: 125600, 
          ultimaNomina: "2023-06-30" 
        },
        { 
          id: "comp-2", 
          nombre: "Sub-agencia Norte", 
          ciudad: "Gdansk", 
          totalEmpleados: 67, 
          nominaMensual: 98400, 
          nominaAcumulada: 98400, 
          ultimaNomina: "2023-06-30" 
        },
        { 
          id: "comp-3", 
          nombre: "Sub-agencia Sur", 
          ciudad: "Cracovia", 
          totalEmpleados: 54, 
          nominaMensual: 87200, 
          nominaAcumulada: 87200, 
          ultimaNomina: "2023-06-30" 
        },
        { 
          id: "comp-4", 
          nombre: "Agencia Industrial", 
          ciudad: "Lodz", 
          totalEmpleados: 132, 
          nominaMensual: 189500, 
          nominaAcumulada: 189500, 
          ultimaNomina: "2023-06-30" 
        },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  // Calcular métricas
  const totalNomina = nominas.reduce((sum, nom) => sum + nom.salarioNeto, 0);
  const nominasPendientes = nominas.filter(nom => nom.estado === 'pendiente').length;
  const nominasPagadas = nominas.filter(nom => nom.estado === 'pagado').length;
  const totalAnticipos = nominas.reduce((sum, nom) => sum + nom.anticipos, 0);
  const totalMultas = nominas.reduce((sum, nom) => sum + nom.multas, 0);
  const totalBonificaciones = nominas.reduce((sum, nom) => sum + nom.bonificaciones, 0);

  // Filtrar nóminas
  const nominasFiltradas = nominas.filter(nom => {
    const estadoMatch = filtroEstado === 'todos' || nom.estado === filtroEstado;
    const empresaMatch = filtroEmpresa === 'todos' || nom.empresaId === filtroEmpresa;
    const periodoMatch = !filtroPeriodo || nom.periodo === filtroPeriodo;
    return estadoMatch && empresaMatch && periodoMatch;
  });

  // Obtener periodos únicos
  const periodos = Array.from(new Set(nominas.map(nom => nom.periodo))).sort().reverse();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando gestión de nóminas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Nóminas</h1>
          <p className="text-gray-600 mt-2">
            Consolidación y control de salarios y nóminas de todas las empresas
          </p>
        </header>

        {/* Métricas principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Total Nómina</p>
            <p className="text-2xl font-bold mt-1">€{totalNomina.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Calculado para todas las empresas</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Nóminas Pendientes</p>
            <p className="text-2xl font-bold mt-1 text-yellow-600">{nominasPendientes}</p>
            <p className="text-xs text-gray-500 mt-1">Por procesar o pagar</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Nóminas Pagadas</p>
            <p className="text-2xl font-bold mt-1 text-green-600">{nominasPagadas}</p>
            <p className="text-xs text-gray-500 mt-1">Procesadas exitosamente</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Total Anticipos</p>
            <p className="text-2xl font-bold mt-1">€{totalAnticipos.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Adelantos a empleados</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Total Bonificaciones</p>
            <p className="text-2xl font-bold mt-1">€{totalBonificaciones.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Reconocimientos a empleados</p>
          </div>
        </div>

        {/* Filtros y controles */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label htmlFor="filtro-estado" className="block text-sm font-medium text-gray-700 mb-1">
              Estado
            </label>
            <select
              id="filtro-estado"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              <option value="todos">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="procesando">Procesando</option>
              <option value="pagado">Pagado</option>
              <option value="rechazado">Rechazado</option>
            </select>
          </div>

          <div>
            <label htmlFor="filtro-empresa" className="block text-sm font-medium text-gray-700 mb-1">
              Empresa
            </label>
            <select
              id="filtro-empresa"
              value={filtroEmpresa}
              onChange={(e) => setFiltroEmpresa(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              <option value="todos">Todas las empresas</option>
              {empresas.map(empresa => (
                <option key={empresa.id} value={empresa.id}>{empresa.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtro-periodo" className="block text-sm font-medium text-gray-700 mb-1">
              Periodo
            </label>
            <select
              id="filtro-periodo"
              value={filtroPeriodo}
              onChange={(e) => setFiltroPeriodo(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              <option value="">Todos los periodos</option>
              {periodos.map(periodo => (
                <option key={periodo} value={periodo}>{periodo}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button className="w-full inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filtrar
            </button>
          </div>
        </div>

        {/* Nóminas detalladas */}
        <div className="bg-white rounded-xl shadow p-6 border border-gray-200 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Detalle de Nóminas</h3>
            <div className="flex gap-3">
              <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
                </svg>
                Procesar Nómina
              </button>
              <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
                </svg>
                Exportar
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empleado</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empresa</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Periodo</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horas</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salario Base</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Extras</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bonificaciones</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deducciones</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bruto</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Neto</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {nominasFiltradas.map((nomina) => (
                  <tr key={nomina.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{nomina.empleadoNombre}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{nomina.empresaNombre}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{nomina.periodo}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{nomina.horasTrabajadas + nomina.horasExtras}h</div>
                      <div className="text-xs text-gray-500">{nomina.horasTrabajadas}h base, {nomina.horasExtras}h extra</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">€{nomina.salarioBase.toFixed(2)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">€{nomina.salarioExtra.toFixed(2)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">€{nomina.bonificaciones.toFixed(2)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">€{nomina.deducciones.toFixed(2)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium">€{nomina.salarioBruto.toFixed(2)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold">€{nomina.salarioNeto.toFixed(2)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        nomina.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                        nomina.estado === 'procesando' ? 'bg-blue-100 text-blue-800' :
                        nomina.estado === 'pagado' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {nomina.estado === 'pendiente' && 'Pendiente'}
                        {nomina.estado === 'procesando' && 'Procesando'}
                        {nomina.estado === 'pagado' && 'Pagado'}
                        {nomina.estado === 'rechazado' && 'Rechazado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900 mr-3">Detalles</button>
                      {nomina.estado === 'pendiente' && (
                        <button className="text-green-600 hover:text-green-900">Procesar</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Resumen por empresa */}
        <div className="bg-white rounded-xl shadow p-6 border border-gray-200 mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Resumen por Empresa</h3>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empresa</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ciudad</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empleados</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nómina Mensual</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nómina Acumulada</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Nómina</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {empresas.map((empresa) => (
                  <tr key={empresa.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{empresa.nombre}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{empresa.ciudad}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{empresa.totalEmpleados}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium">€{empresa.nominaMensual.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">€{empresa.nominaAcumulada.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{new Date(empresa.ultimaNomina).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900 mr-3">Ver Nóminas</button>
                      <button className="text-indigo-600 hover:text-indigo-900">Comparar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-wrap gap-4">
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
            </svg>
            Procesar Nómina Masiva
          </button>
          
          <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
            </svg>
            Generar Reporte
          </button>
          
          <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
            </svg>
            Exportar Datos
          </button>
        </div>
      </div>
    </div>
  );
}