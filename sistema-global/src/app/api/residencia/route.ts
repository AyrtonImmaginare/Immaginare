import { NextRequest, NextResponse } from 'next/server';
import { DocumentoResidencia, ProcesoTramite } from '@/lib/types';

// Simulación de datos - en producción esto vendría de una base de datos
let documentosData: DocumentoResidencia[] = [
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
];

let procesosData: ProcesoTramite[] = [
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
];

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    
    // Determinar qué recurso obtener según la ruta
    if (pathname.endsWith('/documentos')) {
      // Obtener documentos con posibilidad de filtrar
      const searchParams = request.nextUrl.searchParams;
      const estado = searchParams.get('estado');
      const tipo = searchParams.get('tipo');
      const empresaId = searchParams.get('empresaId');
      const empleadoId = searchParams.get('empleadoId');
      
      let filteredDocumentos = documentosData;
      
      if (estado && estado !== 'todos') {
        filteredDocumentos = filteredDocumentos.filter(doc => doc.estado === estado);
      }
      
      if (tipo && tipo !== 'todos') {
        filteredDocumentos = filteredDocumentos.filter(doc => doc.tipoDocumento === tipo);
      }
      
      if (empresaId) {
        filteredDocumentos = filteredDocumentos.filter(doc => doc.empresaId === empresaId);
      }
      
      if (empleadoId) {
        filteredDocumentos = filteredDocumentos.filter(doc => doc.empleadoId === empleadoId);
      }
      
      return NextResponse.json({
        success: true,
        data: filteredDocumentos,
        total: filteredDocumentos.length
      });
    } else if (pathname.endsWith('/procesos')) {
      // Obtener procesos
      const searchParams = request.nextUrl.searchParams;
      const estado = searchParams.get('estado');
      const tipo = searchParams.get('tipo');
      const empresaId = searchParams.get('empresaId');
      const empleadoId = searchParams.get('empleadoId');
      
      let filteredProcesos = procesosData;
      
      if (estado && estado !== 'todos') {
        filteredProcesos = filteredProcesos.filter(proc => proc.estado === estado);
      }
      
      if (tipo && tipo !== 'todos') {
        filteredProcesos = filteredProcesos.filter(proc => proc.tipoProceso === tipo);
      }
      
      if (empresaId) {
        filteredProcesos = filteredProcesos.filter(proc => proc.empresaId === empresaId);
      }
      
      if (empleadoId) {
        filteredProcesos = filteredProcesos.filter(proc => proc.empleadoId === empleadoId);
      }
      
      return NextResponse.json({
        success: true,
        data: filteredProcesos,
        total: filteredProcesos.length
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error obteniendo datos de residencia:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error obteniendo datos de residencia' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    
    const body = await request.json();
    
    if (pathname.endsWith('/documentos')) {
      // Validación básica para documento
      if (!body.empleadoId || !body.tipoDocumento || !body.numeroDocumento || !body.fechaVencimiento) {
        return NextResponse.json({ 
          success: false, 
          error: 'Empleado, tipo, número y fecha de vencimiento son campos requeridos' 
        }, { status: 400 });
      }

      // Crear nuevo documento
      const nuevoDocumento: DocumentoResidencia = {
        id: `doc-${Date.now()}`,
        empleadoId: body.empleadoId,
        empleadoNombre: body.empleadoNombre || 'Empleado sin nombre',
        tipoDocumento: body.tipoDocumento,
        numeroDocumento: body.numeroDocumento,
        fechaEmision: body.fechaEmision || new Date().toISOString().split('T')[0],
        fechaVencimiento: body.fechaVencimiento,
        estado: calcularEstadoDocumento(body.fechaVencimiento),
        paisEmision: body.paisEmision || 'PL',
        comentarios: body.comentarios,
        empresaId: body.empresaId,
        empresaNombre: body.empresaNombre || 'Empresa desconocida'
      };

      documentosData.push(nuevoDocumento);

      return NextResponse.json({ 
        success: true, 
        data: nuevoDocumento 
      });
    } else if (pathname.endsWith('/procesos')) {
      // Validación básica para proceso
      if (!body.empleadoId || !body.tipoProceso || !body.organismoEncargado) {
        return NextResponse.json({ 
          success: false, 
          error: 'Empleado, tipo de proceso y organismo encargado son campos requeridos' 
        }, { status: 400 });
      }

      // Crear nuevo proceso
      const nuevoProceso: ProcesoTramite = {
        id: `proc-${Date.now()}`,
        empleadoId: body.empleadoId,
        empleadoNombre: body.empleadoNombre || 'Empleado sin nombre',
        tipoProceso: body.tipoProceso,
        estado: 'iniciado',
        fechaInicio: body.fechaInicio || new Date().toISOString().split('T')[0],
        fechaEstimadaFin: body.fechaEstimadaFin,
        organismoEncargado: body.organismoEncargado,
        comentarios: body.comentarios,
        empresaId: body.empresaId,
        empresaNombre: body.empresaNombre || 'Empresa desconocida'
      };

      procesosData.push(nuevoProceso);

      return NextResponse.json({ 
        success: true, 
        data: nuevoProceso 
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error creando datos de residencia:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error creando datos de residencia' 
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const id = url.pathname.split('/').pop(); // Extraer ID de la URL
    
    if (!id) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID es requerido' 
      }, { status: 400 });
    }

    const body = await request.json();
    
    if (pathname.includes('/documentos/')) {
      // Actualizar documento
      const index = documentosData.findIndex(doc => doc.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Documento no encontrado' 
        }, { status: 404 });
      }

      documentosData[index] = {
        ...documentosData[index],
        ...body,
        id, // Asegurar que el ID no cambie
        estado: calcularEstadoDocumento(body.fechaVencimiento || documentosData[index].fechaVencimiento)
      };

      return NextResponse.json({ 
        success: true, 
        data: documentosData[index] 
      });
    } else if (pathname.includes('/procesos/')) {
      // Actualizar proceso
      const index = procesosData.findIndex(proc => proc.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Proceso no encontrado' 
        }, { status: 404 });
      }

      procesosData[index] = {
        ...procesosData[index],
        ...body,
        id // Asegurar que el ID no cambie
      };

      return NextResponse.json({ 
        success: true, 
        data: procesosData[index] 
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error actualizando datos de residencia:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error actualizando datos de residencia' 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const id = url.pathname.split('/').pop(); // Extraer ID de la URL
    
    if (!id) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID es requerido' 
      }, { status: 400 });
    }

    if (pathname.includes('/documentos/')) {
      // Eliminar documento
      const index = documentosData.findIndex(doc => doc.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Documento no encontrado' 
        }, { status: 404 });
      }

      const documentoEliminado = documentosData.splice(index, 1)[0];

      return NextResponse.json({ 
        success: true, 
        data: documentoEliminado,
        message: 'Documento eliminado exitosamente'
      });
    } else if (pathname.includes('/procesos/')) {
      // Eliminar proceso
      const index = procesosData.findIndex(proc => proc.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Proceso no encontrado' 
        }, { status: 404 });
      }

      const procesoEliminado = procesosData.splice(index, 1)[0];

      return NextResponse.json({ 
        success: true, 
        data: procesoEliminado,
        message: 'Proceso eliminado exitosamente'
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error eliminando datos de residencia:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error eliminando datos de residencia' 
    }, { status: 500 });
  }
}

// Función auxiliar para calcular el estado de un documento según la fecha de vencimiento
function calcularEstadoDocumento(fechaVencimiento: string): 'activo' | 'por_vencer' | 'vencido' {
  const fechaVenc = new Date(fechaVencimiento);
  const hoy = new Date();
  const diasRestantes = Math.ceil((fechaVenc.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diasRestantes < 0) {
    return 'vencido';
  } else if (diasRestantes <= 30) {
    return 'por_vencer';
  } else {
    return 'activo';
  }
}