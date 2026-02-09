"use client";

import { useState, useEffect } from "react";

// Tipos para alojamientos
interface Alojamiento {
  id: string;
  nombre: string;
  direccion: string;
  capacidadTotal: number;
  camasDisponibles: number;
  camasOcupadas: number;
  habitacionesTotales: number;
  habitacionesDisponibles: number;
}

interface Habitacion {
  id: string;
  numero: string;
  tipo: string; // individual, doble, multiple
  capacidad: number;
  camasDisponibles: number;
  camasOcupadas: number;
  alojamientoId: string;
}

interface Asignacion {
  id: string;
  empleadoId: string;
  empleadoNombre: string;
  habitacionId: string;
  habitacionNumero: string;
  alojamientoId: string;
  alojamientoNombre: string;
  fechaAsignacion: string;
  estado: 'activa' | 'cancelada' | 'finalizada';
}

export default function AlojamientosPage() {
  const [alojamientos, setAlojamientos] = useState<Alojamiento[]>([]);
  const [habitaciones, setHabitaciones] = useState<Habitacion[]>([]);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [filtroAlojamiento, setFiltroAlojamiento] = useState<string>('todos');
  const [loading, setLoading] = useState(true);

  // Simular carga de datos
  useEffect(() => {
    // En una implementación real, aquí se llamaría a una API
    setTimeout(() => {
      setAlojamientos([
        { 
          id: "aloj-1", 
          nombre: "Residencia Central Varsovia", 
          direccion: "Ulica Przykład 123, Varsovia", 
          capacidadTotal: 120, 
          camasDisponibles: 23, 
          camasOcupadas: 97,
          habitacionesTotales: 60,
          habitacionesDisponibles: 15
        },
        { 
          id: "aloj-2", 
          nombre: "Complejo Norte Gdansk", 
          direccion: "Aleja Morska 45, Gdansk", 
          capacidadTotal: 80, 
          camasDisponibles: 12, 
          camasOcupadas: 68,
          habitacionesTotales: 40,
          habitacionesDisponibles: 8
        },
        { 
          id: "aloj-3", 
          nombre: "Residencia Sur Cracovia", 
          direccion: "Plac Wolności 7, Cracovia", 
          capacidadTotal: 100, 
          camasDisponibles: 35, 
          camasOcupadas: 65,
          habitacionesTotales: 50,
          habitacionesDisponibles: 20
        },
      ]);

      setHabitaciones([
        { 
          id: "hab-1", 
          numero: "101", 
          tipo: "doble", 
          capacidad: 2, 
          camasDisponibles: 0, 
          camasOcupadas: 2, 
          alojamientoId: "aloj-1" 
        },
        { 
          id: "hab-2", 
          numero: "102", 
          tipo: "individual", 
          capacidad: 1, 
          camasDisponibles: 1, 
          camasOcupadas: 0, 
          alojamientoId: "aloj-1" 
        },
        { 
          id: "hab-3", 
          numero: "201", 
          tipo: "multiple", 
          capacidad: 4, 
          camasDisponibles: 2, 
          camasOcupadas: 2, 
          alojamientoId: "aloj-2" 
        },
      ]);

      setAsignaciones([
        { 
          id: "asig-1", 
          empleadoId: "emp-123", 
          empleadoNombre: "Juan Pérez", 
          habitacionId: "hab-1", 
          habitacionNumero: "101", 
          alojamientoId: "aloj-1", 
          alojamientoNombre: "Residencia Central Varsovia", 
          fechaAsignacion: "2023-06-01", 
          estado: "activa" 
        },
        { 
          id: "asig-2", 
          empleadoId: "emp-456", 
          empleadoNombre: "María García", 
          habitacionId: "hab-2", 
          habitacionNumero: "102", 
          alojamientoId: "aloj-1", 
          alojamientoNombre: "Residencia Central Varsovia", 
          fechaAsignacion: "2023-06-05", 
          estado: "activa" 
        },
        { 
          id: "asig-3", 
          empleadoId: "emp-789", 
          empleadoNombre: "Carlos López", 
          habitacionId: "hab-3", 
          habitacionNumero: "201", 
          alojamientoId: "aloj-2", 
          alojamientoNombre: "Complejo Norte Gdansk", 
          fechaAsignacion: "2023-06-10", 
          estado: "activa" 
        },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  // Calcular totales
  const totalAlojamientos = alojamientos.length;
  const totalCapacidad = alojamientos.reduce((sum, aloj) => sum + aloj.capacidadTotal, 0);
  const totalCamasDisponibles = alojamientos.reduce((sum, aloj) => sum + aloj.camasDisponibles, 0);
  const totalCamasOcupadas = alojamientos.reduce((sum, aloj) => sum + aloj.camasOcupadas, 0);
  const totalHabitaciones = alojamientos.reduce((sum, aloj) => sum + aloj.habitacionesTotales, 0);
  const totalHabitacionesDisponibles = alojamientos.reduce((sum, aloj) => sum + aloj.habitacionesDisponibles, 0);

  // Filtrar alojamientos según selección
  const alojamientosFiltrados = filtroAlojamiento === 'todos' 
    ? alojamientos 
    : alojamientos.filter(aloj => aloj.id === filtroAlojamiento);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando gestión de alojamientos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Alojamientos</h1>
          <p className="text-gray-600 mt-2">
            Control de capacidad, habitaciones y asignaciones de alojamientos
          </p>
        </header>

        {/* Métricas principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Total Alojamientos</p>
            <p className="text-2xl font-bold mt-1">{totalAlojamientos}</p>
            <p className="text-xs text-gray-500 mt-1">Registrados en el sistema</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Capacidad Total</p>
            <p className="text-2xl font-bold mt-1">{totalCapacidad}</p>
            <p className="text-xs text-gray-500 mt-1">Camas disponibles en total</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Camas Disponibles</p>
            <p className="text-2xl font-bold mt-1 text-green-600">{totalCamasDisponibles}</p>
            <p className="text-xs text-gray-500 mt-1">Camas libres actualmente</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Camas Ocupadas</p>
            <p className="text-2xl font-bold mt-1 text-red-600">{totalCamasOcupadas}</p>
            <p className="text-xs text-gray-500 mt-1">Camas asignadas actualmente</p>
          </div>
        </div>

        {/* Filtros y controles */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <label htmlFor="filtro-alojamiento" className="block text-sm font-medium text-gray-700 mb-1">
              Filtrar por alojamiento
            </label>
            <select
              id="filtro-alojamiento"
              value={filtroAlojamiento}
              onChange={(e) => setFiltroAlojamiento(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              <option value="todos">Todos los alojamientos</option>
              {alojamientos.map(aloj => (
                <option key={aloj.id} value={aloj.id}>{aloj.nombre}</option>
              ))}
            </select>
          </div>
          
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Nuevo Alojamiento
          </button>
        </div>

        {/* Detalles de alojamientos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Alojamientos</h3>
            
            <div className="space-y-4">
              {alojamientosFiltrados.map(aloj => (
                <div key={aloj.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">{aloj.nombre}</h4>
                      <p className="text-sm text-gray-500">{aloj.direccion}</p>
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {aloj.camasOcupadas}/{aloj.capacidadTotal} camas
                    </span>
                  </div>
                  
                  <div className="mt-3 grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                    <div>
                      <p className="text-xs text-gray-500">Camas disponibles</p>
                      <p className="font-medium text-green-600">{aloj.camasDisponibles}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Camas ocupadas</p>
                      <p className="font-medium text-red-600">{aloj.camasOcupadas}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Habitaciones</p>
                      <p className="font-medium">{aloj.habitacionesDisponibles}/{aloj.habitacionesTotales}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Ocupación</p>
                      <p className="font-medium">{Math.round((aloj.camasOcupadas / aloj.capacidadTotal) * 100)}%</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex gap-2">
                    <button className="text-sm text-blue-600 hover:text-blue-800">Ver habitaciones</button>
                    <button className="text-sm text-gray-600 hover:text-gray-800">Editar</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Habitaciones y asignaciones */}
          <div>
            <div className="bg-white rounded-xl shadow p-6 border border-gray-200 mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Habitaciones</h3>
              
              <div className="space-y-3">
                {habitaciones
                  .filter(hab => filtroAlojamiento === 'todos' || hab.alojamientoId === filtroAlojamiento)
                  .map(hab => {
                    const alojamiento = alojamientos.find(a => a.id === hab.alojamientoId);
                    return (
                      <div key={hab.id} className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-center">
                          <div>
                            <h4 className="font-medium text-gray-900">Habitación {hab.numero}</h4>
                            <p className="text-sm text-gray-500">{alojamiento?.nombre || 'Alojamiento desconocido'}</p>
                          </div>
                          <div className="text-right">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              {hab.tipo}
                            </span>
                            <p className="text-xs text-gray-500 mt-1">
                              {hab.camasDisponibles} disp. / {hab.capacidad} total
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-2 flex justify-between text-sm">
                          <span className="text-gray-600">Capacidad: {hab.capacidad} camas</span>
                          <span className={`font-medium ${hab.camasDisponibles > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {hab.camasDisponibles > 0 ? 'Disponible' : 'Ocupada'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Asignaciones Activas</h3>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empleado</th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alojamiento</th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Habitación</th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {asignaciones
                      .filter(asig => filtroAlojamiento === 'todos' || asig.alojamientoId === filtroAlojamiento)
                      .map(asig => (
                        <tr key={asig.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{asig.empleadoNombre}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-500">{asig.alojamientoNombre}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-900">Habitación {asig.habitacionNumero}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {new Date(asig.fechaAsignacion).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-wrap gap-4">
          <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
            </svg>
            Nueva Asignación
          </button>
          
          <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Generar Reporte
          </button>
        </div>
      </div>
    </div>
  );
}