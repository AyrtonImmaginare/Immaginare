"use client";

import { useState, useEffect } from "react";

// Tipos para procesos de residencia
interface DocumentoResidencia {
  id: string;
  empleadoId: string;
  empleadoNombre: string;
  tipoDocumento: 'tarjeta' | 'permiso' | 'visado' | 'otro';
  numeroDocumento: string;
  fechaEmision: string;
  fechaVencimiento: string;
  estado: 'activo' | 'por_vencer' | 'vencido' | 'en_proceso';
  paisEmision: string;
  comentarios?: string;
  empresaId: string;
  empresaNombre: string;
}

interface ProcesoTramite {
  id: string;
  empleadoId: string;
  empleadoNombre: string;
  tipoProceso: 'residencia' | 'trabajo' | 'reunificacion' | 'otros';
  estado: 'iniciado' | 'en_revision' | 'aprobado' | 'denegado' | 'completado';
  fechaInicio: string;
  fechaEstimadaFin: string;
  organismoEncargado: string;
  comentarios?: string;
  empresaId: string;
  empresaNombre: string;
}

export default function ResidenciaPage() {
  const [documentos, setDocumentos] = useState<DocumentoResidencia[]>([]);
  const [procesos, setProcesos] = useState<ProcesoTramite[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');
  const [filtroEmpresa, setFiltroEmpresa] = useState<string>('todos');
  const [loading, setLoading] = useState(true);

  // Simular carga de datos
  useEffect(() => {
    // En una implementación real, aquí se llamaría a una API
    setTimeout(() => {
      setDocumentos([
        { 
          id: "doc-1", 
          empleadoId: "emp-123", 
          empleadoNombre: "Juan Pérez", 
          tipoDocumento: "tarjeta", 
          numeroDocumento: "TC-2023-001234", 
          fechaEmision: "2023-01-15", 
          fechaVencimiento: "2024-01-15", 
          estado: "por_vencer", 
          paisEmision: "ES", 
          empresaId: "comp-1", 
          empresaNombre: "Agencia Central"
        },
        { 
          id: "doc-2", 
          empleadoId: "emp-456", 
          empleadoNombre: "María García", 
          tipoDocumento: "permiso", 
          numeroDocumento: "WP-2023-56789", 
          fechaEmision: "2023-03-20", 
          fechaVencimiento: "2024-03-20", 
          estado: "activo", 
          paisEmision: "ES", 
          empresaId: "comp-2", 
          empresaNombre: "Sub-agencia Norte"
        },
        { 
          id: "doc-3", 
          empleadoId: "emp-789", 
          empleadoNombre: "Carlos López", 
          tipoDocumento: "visado", 
          numeroDocumento: "V-2023-POL-98765", 
          fechaEmision: "2023-02-10", 
          fechaVencimiento: "2023-08-10", 
          estado: "vencido", 
          paisEmision: "ES", 
          empresaId: "comp-1", 
          empresaNombre: "Agencia Central"
        },
        { 
          id: "doc-4", 
          empleadoId: "emp-101", 
          empleadoNombre: "Ana Rodríguez", 
          tipoDocumento: "tarjeta", 
          numeroDocumento: "TC-2023-005678", 
          fechaEmision: "2023-05-01", 
          fechaVencimiento: "2024-05-01", 
          estado: "activo", 
          paisEmision: "UA", 
          empresaId: "comp-3", 
          empresaNombre: "Sub-agencia Sur"
        },
      ]);

      setProcesos([
        { 
          id: "proc-1", 
          empleadoId: "emp-112", 
          empleadoNombre: "Luis Fernández", 
          tipoProceso: "residencia", 
          estado: "en_revision", 
          fechaInicio: "2023-06-01", 
          fechaEstimadaFin: "2023-08-01", 
          organismoEncargado: "Oficina de Extranjería", 
          empresaId: "comp-4", 
          empresaNombre: "Agencia Industrial"
        },
        { 
          id: "proc-2", 
          empleadoId: "emp-223", 
          empleadoNombre: "Elena Kowalski", 
          tipoProceso: "trabajo", 
          estado: "aprobado", 
          fechaInicio: "2023-04-15", 
          fechaEstimadaFin: "2023-06-15", 
          organismoEncargado: "Ministerio del Trabajo", 
          empresaId: "comp-1", 
          empresaNombre: "Agencia Central"
        },
        { 
          id: "proc-3", 
          empleadoId: "emp-334", 
          empleadoNombre: "Paweł Nowak", 
          tipoProceso: "reunificacion", 
          estado: "iniciado", 
          fechaInicio: "2023-06-10", 
          fechaEstimadaFin: "2023-10-10", 
          organismoEncargado: "Consulado", 
          empresaId: "comp-2", 
          empresaNombre: "Sub-agencia Norte"
        },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  // Calcular métricas
  const documentosPorVencer = documentos.filter(doc => doc.estado === 'por_vencer').length;
  const documentosVencidos = documentos.filter(doc => doc.estado === 'vencido').length;
  const procesosPendientes = procesos.filter(proc => proc.estado === 'iniciado' || proc.estado === 'en_revision').length;
  const procesosAprobados = procesos.filter(proc => proc.estado === 'aprobado' || proc.estado === 'completado').length;

  // Filtrar documentos
  const documentosFiltrados = documentos.filter(doc => {
    const estadoMatch = filtroEstado === 'todos' || doc.estado === filtroEstado;
    const tipoMatch = filtroTipo === 'todos' || doc.tipoDocumento === filtroTipo;
    const empresaMatch = filtroEmpresa === 'todos' || doc.empresaId === filtroEmpresa;
    return estadoMatch && tipoMatch && empresaMatch;
  });

  // Filtrar procesos
  const procesosFiltrados = procesos.filter(proc => {
    const estadoMatch = filtroEstado === 'todos' || proc.estado === filtroEstado.replace('por_vencer', 'en_revision').replace('vencido', 'denegado');
    const empresaMatch = filtroEmpresa === 'todos' || proc.empresaId === filtroEmpresa;
    return estadoMatch && empresaMatch;
  });

  // Obtener empresas únicas para el filtro
  const empresas = Array.from(new Set([...documentos.map(d => d.empresaId), ...procesos.map(p => p.empresaId)]));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando gestión de procesos de residencia...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Procesos de Residencia</h1>
          <p className="text-gray-600 mt-2">
            Seguimiento de documentos de residencia y trámites legales
          </p>
        </header>

        {/* Métricas principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Documentos por Vencer</p>
            <p className="text-2xl font-bold mt-1 text-yellow-600">{documentosPorVencer}</p>
            <p className="text-xs text-gray-500 mt-1">Requieren renovación próximamente</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Documentos Vencidos</p>
            <p className="text-2xl font-bold mt-1 text-red-600">{documentosVencidos}</p>
            <p className="text-xs text-gray-500 mt-1">Requieren atención inmediata</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Procesos Pendientes</p>
            <p className="text-2xl font-bold mt-1 text-blue-600">{procesosPendientes}</p>
            <p className="text-xs text-gray-500 mt-1">En revisión o iniciados</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Procesos Aprobados</p>
            <p className="text-2xl font-bold mt-1 text-green-600">{procesosAprobados}</p>
            <p className="text-xs text-gray-500 mt-1">Completados exitosamente</p>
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
              <option value="activo">Activo</option>
              <option value="por_vencer">Por vencer</option>
              <option value="vencido">Vencido</option>
              <option value="iniciado">Iniciado</option>
              <option value="en_revision">En revisión</option>
              <option value="aprobado">Aprobado</option>
              <option value="denegado">Denegado</option>
              <option value="completado">Completado</option>
            </select>
          </div>

          <div>
            <label htmlFor="filtro-tipo" className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Documento
            </label>
            <select
              id="filtro-tipo"
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              <option value="todos">Todos los tipos</option>
              <option value="tarjeta">Tarjeta de residencia</option>
              <option value="permiso">Permiso de trabajo</option>
              <option value="visado">Visado</option>
              <option value="otro">Otro</option>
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
              {empresas.map(empresaId => {
                const empresaDoc = documentos.find(d => d.empresaId === empresaId);
                const empresaProc = procesos.find(p => p.empresaId === empresaId);
                const nombreEmpresa = empresaDoc?.empresaNombre || empresaProc?.empresaNombre || empresaId;
                return (
                  <option key={empresaId} value={empresaId}>{nombreEmpresa}</option>
                );
              })}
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

        {/* Documentos de residencia */}
        <div className="bg-white rounded-xl shadow p-6 border border-gray-200 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Documentos de Residencia</h3>
            <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Nuevo Documento
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empleado</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vencimiento</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empresa</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {documentosFiltrados.map((documento) => (
                  <tr key={documento.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{documento.empleadoNombre}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 capitalize">
                        {documento.tipoDocumento === 'tarjeta' && 'Tarjeta de Residencia'}
                        {documento.tipoDocumento === 'permiso' && 'Permiso de Trabajo'}
                        {documento.tipoDocumento === 'visado' && 'Visado'}
                        {documento.tipoDocumento === 'otro' && 'Otro'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{documento.numeroDocumento}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(documento.fechaVencimiento).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        {Math.ceil((new Date(documento.fechaVencimiento).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} días
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        documento.estado === 'activo' ? 'bg-green-100 text-green-800' :
                        documento.estado === 'por_vencer' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {documento.estado === 'activo' && 'Activo'}
                        {documento.estado === 'por_vencer' && 'Por vencer'}
                        {documento.estado === 'vencido' && 'Vencido'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {documento.empresaNombre}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900 mr-3">Editar</button>
                      <button className="text-indigo-600 hover:text-indigo-900">Renovar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Procesos de trámite */}
        <div className="bg-white rounded-xl shadow p-6 border border-gray-200 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Procesos de Trámite</h3>
            <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Nuevo Trámite
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empleado</th>
                  <th scope="col" tipo="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inicio</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fin Estimado</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organismo</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empresa</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {procesosFiltrados.map((proceso) => (
                  <tr key={proceso.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{proceso.empleadoNombre}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 capitalize">
                        {proceso.tipoProceso === 'residencia' && 'Residencia'}
                        {proceso.tipoProceso === 'trabajo' && 'Trabajo'}
                        {proceso.tipoProceso === 'reunificacion' && 'Reunificación'}
                        {proceso.tipoProceso === 'otros' && 'Otros'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        proceso.estado === 'iniciado' ? 'bg-blue-100 text-blue-800' :
                        proceso.estado === 'en_revision' ? 'bg-yellow-100 text-yellow-800' :
                        proceso.estado === 'aprobado' ? 'bg-green-100 text-green-800' :
                        proceso.estado === 'completado' ? 'bg-indigo-100 text-indigo-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {proceso.estado === 'iniciado' && 'Iniciado'}
                        {proceso.estado === 'en_revision' && 'En revisión'}
                        {proceso.estado === 'aprobado' && 'Aprobado'}
                        {proceso.estado === 'denegado' && 'Denegado'}
                        {proceso.estado === 'completado' && 'Completado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(proceso.fechaInicio).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(proceso.fechaEstimadaFin).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {proceso.organismoEncargado}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {proceso.empresaNombre}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900 mr-3">Seguimiento</button>
                      <button className="text-gray-600 hover:text-gray-900">Detalles</button>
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
            Alertas de Vencimiento
          </button>
          
          <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
            </svg>
            Documentos por Vencer
          </button>
          
          <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 0a3 3 0 110-6 3 3 0 010 6zM12 15a3 3 0 110-6 3 3 0 010 6z" />
            </svg>
            Reporte Legal
          </button>
        </div>
      </div>
    </div>
  );
}