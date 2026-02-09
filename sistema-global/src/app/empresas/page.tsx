"use client";

import { useState, useEffect } from "react";

// Tipos para empresas
interface Empresa {
  id: string;
  nombre: string;
  ciudad: string;
  direccion: string;
  directorNombre: string;
  directorTelefono: string;
  emailContacto: string;
  moneda: string;
  totalEmpleados: number;
  asistenciaHoy: number;
  ultimaActualizacion: string;
  estado: 'activa' | 'inactiva' | 'suspendida';
}

interface MetricasEmpresa {
  id: string;
  empleadosActivos: number;
  asistenciaHoy: number;
  horasTrabajadas: number;
  nominaMensual: number;
  camasDisponibles: number;
  procesosPendientes: number;
}

export default function EmpresasPage() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [metricas, setMetricas] = useState<MetricasEmpresa[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroCiudad, setFiltroCiudad] = useState<string>('todas');
  const [busqueda, setBusqueda] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Simular carga de datos
  useEffect(() => {
    // En una implementación real, aquí se llamaría a una API
    setTimeout(() => {
      setEmpresas([
        { 
          id: "comp-1", 
          nombre: "Agencia Central", 
          ciudad: "Varsovia", 
          direccion: "Ulica Przykład 123", 
          directorNombre: "Jan Kowalski", 
          directorTelefono: "+48 123 456 789", 
          emailContacto: "contacto@central.pl", 
          moneda: "PLN", 
          totalEmpleados: 89, 
          asistenciaHoy: 92.1, 
          ultimaActualizacion: "2023-06-15T10:30:00Z", 
          estado: "activa" 
        },
        { 
          id: "comp-2", 
          nombre: "Sub-agencia Norte", 
          ciudad: "Gdansk", 
          direccion: "Aleja Morska 45", 
          directorNombre: "Anna Nowak", 
          directorTelefono: "+48 987 654 321", 
          emailContacto: "contacto@norte.pl", 
          moneda: "PLN", 
          totalEmpleados: 67, 
          asistenciaHoy: 87.5, 
          ultimaActualizacion: "2023-06-15T09:15:00Z", 
          estado: "activa" 
        },
        { 
          id: "comp-3", 
          nombre: "Sub-agencia Sur", 
          ciudad: "Cracovia", 
          direccion: "Plac Wolności 7", 
          directorNombre: "Piotr Wiśniewski", 
          directorTelefono: "+48 555 123 456", 
          emailContacto: "contacto@sur.pl", 
          moneda: "PLN", 
          totalEmpleados: 54, 
          asistenciaHoy: 94.2, 
          ultimaActualizacion: "2023-06-15T11:45:00Z", 
          estado: "activa" 
        },
        { 
          id: "comp-4", 
          nombre: "Agencia Industrial", 
          ciudad: "Lodz", 
          direccion: "Ulica Fabryczna 88", 
          directorNombre: "Marek Lewandowski", 
          directorTelefono: "+48 777 888 999", 
          emailContacto: "contacto@industrial.pl", 
          moneda: "PLN", 
          totalEmpleados: 132, 
          asistenciaHoy: 96.8, 
          ultimaActualizacion: "2023-06-15T08:30:00Z", 
          estado: "activa" 
        },
        { 
          id: "comp-5", 
          nombre: "Sub-agencia Este", 
          ciudad: "Bialystok", 
          direccion: "Aleja Niepodległości 15", 
          directorNombre: "Katarzyna Jankowska", 
          directorTelefono: "+48 222 333 444", 
          emailContacto: "contacto@este.pl", 
          moneda: "PLN", 
          totalEmpleados: 42, 
          asistenciaHoy: 89.7, 
          ultimaActualizacion: "2023-06-14T16:20:00Z", 
          estado: "suspendida" 
        },
      ]);

      setMetricas([
        { id: "comp-1", empleadosActivos: 87, asistenciaHoy: 92.1, horasTrabajadas: 1248, nominaMensual: 125600, camasDisponibles: 23, procesosPendientes: 3 },
        { id: "comp-2", empleadosActivos: 65, asistenciaHoy: 87.5, horasTrabajadas: 987, nominaMensual: 98400, camasDisponibles: 12, procesosPendientes: 5 },
        { id: "comp-3", empleadosActivos: 53, asistenciaHoy: 94.2, horasTrabajadas: 876, nominaMensual: 87200, camasDisponibles: 35, procesosPendientes: 2 },
        { id: "comp-4", empleadosActivos: 130, asistenciaHoy: 96.8, horasTrabajadas: 1987, nominaMensual: 189500, camasDisponibles: 8, procesosPendientes: 7 },
        { id: "comp-5", empleadosActivos: 40, asistenciaHoy: 89.7, horasTrabajadas: 567, nominaMensual: 52300, camasDisponibles: 18, procesosPendientes: 1 },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  // Calcular métricas globales
  const totalEmpresas = empresas.length;
  const totalEmpleados = empresas.reduce((sum, emp) => sum + emp.totalEmpleados, 0);
  const promedioAsistencia = empresas.length > 0 
    ? (empresas.reduce((sum, emp) => sum + emp.asistenciaHoy, 0) / empresas.length).toFixed(1) 
    : "0.0";
  const empresasActivas = empresas.filter(emp => emp.estado === 'activa').length;

  // Filtrar empresas
  const empresasFiltradas = empresas.filter(emp => {
    const estadoMatch = filtroEstado === 'todos' || emp.estado === filtroEstado;
    const ciudadMatch = filtroCiudad === 'todas' || emp.ciudad === filtroCiudad;
    const busquedaMatch = !busqueda || 
      emp.nombre.toLowerCase().includes(busqueda.toLowerCase()) || 
      emp.directorNombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      emp.ciudad.toLowerCase().includes(busqueda.toLowerCase());
    return estadoMatch && ciudadMatch && busquedaMatch;
  });

  // Obtener ciudades únicas para el filtro
  const ciudades = Array.from(new Set(empresas.map(emp => emp.ciudad)));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando gestión de empresas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Empresas</h1>
          <p className="text-gray-600 mt-2">
            Administración de todas las empresas bajo la agencia
          </p>
        </header>

        {/* Métricas principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Total Empresas</p>
            <p className="text-2xl font-bold mt-1">{totalEmpresas}</p>
            <p className="text-xs text-gray-500 mt-1">Registradas en la agencia</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Total Empleados</p>
            <p className="text-2xl font-bold mt-1">{totalEmpleados}</p>
            <p className="text-xs text-gray-500 mt-1">En todas las empresas</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Asistencia Promedio</p>
            <p className="text-2xl font-bold mt-1">{promedioAsistencia}%</p>
            <p className="text-xs text-gray-500 mt-1">De todas las empresas</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Empresas Activas</p>
            <p className="text-2xl font-bold mt-1 text-green-600">{empresasActivas}</p>
            <p className="text-xs text-gray-500 mt-1">Operando actualmente</p>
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
              <option value="activa">Activa</option>
              <option value="inactiva">Inactiva</option>
              <option value="suspendida">Suspendida</option>
            </select>
          </div>

          <div>
            <label htmlFor="filtro-ciudad" className="block text-sm font-medium text-gray-700 mb-1">
              Ciudad
            </label>
            <select
              id="filtro-ciudad"
              value={filtroCiudad}
              onChange={(e) => setFiltroCiudad(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              <option value="todas">Todas las ciudades</option>
              {ciudades.map(ciudad => (
                <option key={ciudad} value={ciudad}>{ciudad}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="busqueda" className="block text-sm font-medium text-gray-700 mb-1">
              Buscar
            </label>
            <input
              type="text"
              id="busqueda"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Nombre, director, ciudad..."
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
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

        {/* Lista de empresas */}
        <div className="bg-white rounded-xl shadow p-6 border border-gray-200 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Empresas Registradas</h3>
            <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Nueva Empresa
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empresa</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ciudad</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Director</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empleados</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asistencia</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Actualización</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {empresasFiltradas.map((empresa) => {
                  const metrica = metricas.find(m => m.id === empresa.id);
                  return (
                    <tr key={empresa.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{empresa.nombre}</div>
                        <div className="text-sm text-gray-500">{empresa.direccion}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{empresa.ciudad}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{empresa.directorNombre}</div>
                        <div className="text-sm text-gray-500">{empresa.directorTelefono}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{empresa.totalEmpleados}</div>
                        {metrica && (
                          <div className="text-xs text-gray-500">{metrica.empleadosActivos} activos</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium">{empresa.asistenciaHoy}%</div>
                        {metrica && (
                          <div className="text-xs text-gray-500">{metrica.horasTrabajadas} hrs</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          empresa.estado === 'activa' ? 'bg-green-100 text-green-800' :
                          empresa.estado === 'inactiva' ? 'bg-gray-100 text-gray-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {empresa.estado === 'activa' && 'Activa'}
                          {empresa.estado === 'inactiva' && 'Inactiva'}
                          {empresa.estado === 'suspendida' && 'Suspendida'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(empresa.ultimaActualizacion).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          className="text-blue-600 hover:text-blue-900 mr-3"
                          onClick={() => {/* Ir a detalles de empresa */}}
                        >
                          Detalles
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">Editar</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Métricas detalladas por empresa */}
        <div className="bg-white rounded-xl shadow p-6 border border-gray-200 mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Métricas Detalladas</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {empresasFiltradas.map(empresa => {
              const metrica = metricas.find(m => m.id === empresa.id);
              if (!metrica) return null;
              
              return (
                <div key={empresa.id} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">{empresa.nombre}</h4>
                      <p className="text-sm text-gray-500">{empresa.ciudad}</p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      empresa.estado === 'activa' ? 'bg-green-100 text-green-800' :
                      empresa.estado === 'inactiva' ? 'bg-gray-100 text-gray-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {empresa.estado === 'activa' && 'Activa'}
                      {empresa.estado === 'inactiva' && 'Inactiva'}
                      {empresa.estado === 'suspendida' && 'Suspendida'}
                    </span>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                    <div>
                      <p className="text-xs text-gray-500">Empleados Activos</p>
                      <p className="font-medium text-lg">{metrica.empleadosActivos}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Asistencia Hoy</p>
                      <p className="font-medium text-lg">{metrica.asistenciaHoy}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Horas Trabajadas</p>
                      <p className="font-medium">{metrica.horasTrabajadas}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Nómina Mensual</p>
                      <p className="font-medium">€{metrica.nominaMensual.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Camas Disponibles</p>
                      <p className="font-medium">{metrica.camasDisponibles}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Procesos Pendientes</p>
                      <p className="font-medium">{metrica.procesosPendientes}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex gap-2">
                    <button className="text-sm text-blue-600 hover:text-blue-800">Ver dashboard</button>
                    <button className="text-sm text-green-600 hover:text-green-800">Gestionar</button>
                    <button className="text-sm text-gray-600 hover:text-gray-800">Reporte</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-wrap gap-4">
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
            </svg>
            Comparar Empresas
          </button>
          
          <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
            </svg>
            Exportar Datos
          </button>
          
          <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
            </svg>
            Generar Reporte
          </button>
        </div>
      </div>
    </div>
  );
}