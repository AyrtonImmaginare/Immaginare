import { NextRequest, NextResponse } from 'next/server';
import { Alojamiento, Habitacion, Asignacion } from '@/lib/types';

// Simulación de datos - en producción esto vendría de una base de datos
let alojamientosData: Alojamiento[] = [
  { 
    id: "aloj-1", 
    nombre: "Residencia Central Varsovia", 
    direccion: "Ulica Marszałkowska 123", 
    capacidadTotal: 200, 
    camasDisponibles: 45, 
    camasOcupadas: 155, 
    habitacionesTotales: 80, 
    habitacionesDisponibles: 25 
  },
  { 
    id: "aloj-2", 
    nombre: "Complejo Norte Gdansk", 
    direccion: "Aleja Grunwaldzka 45", 
    capacidadTotal: 150, 
    camasDisponibles: 12, 
    camasOcupadas: 138, 
    habitacionesTotales: 60, 
    habitacionesDisponibles: 5 
  },
  { 
    id: "aloj-3", 
    nombre: "Residencia Sur Cracovia", 
    direccion: "Ulica Florianska 7", 
    capacidadTotal: 120, 
    camasDisponibles: 38, 
    camasOcupadas: 82, 
    habitacionesTotales: 45, 
    habitacionesDisponibles: 18 
  },
  { 
    id: "aloj-4", 
    nombre: "Complejo Industrial Lodz", 
    direccion: "Ulica Piotrkowska 88", 
    capacidadTotal: 300, 
    camasDisponibles: 8, 
    camasOcupadas: 292, 
    habitacionesTotales: 120, 
    habitacionesDisponibles: 2 
  },
];

let habitacionesData: Habitacion[] = [
  { id: "hab-1", numero: "101", tipo: "doble", capacidad: 2, camasDisponibles: 1, camasOcupadas: 1, alojamientoId: "aloj-1" },
  { id: "hab-2", numero: "102", tipo: "individual", capacidad: 1, camasDisponibles: 1, camasOcupadas: 0, alojamientoId: "aloj-1" },
  { id: "hab-3", numero: "201", tipo: "multiple", capacidad: 4, camasDisponibles: 0, camasOcupadas: 4, alojamientoId: "aloj-1" },
  { id: "hab-4", numero: "301", tipo: "doble", capacidad: 2, camasDisponibles: 2, camasOcupadas: 0, alojamientoId: "aloj-1" },
  { id: "hab-5", numero: "101", tipo: "doble", capacidad: 2, camasDisponibles: 0, camasOcupadas: 2, alojamientoId: "aloj-2" },
  { id: "hab-6", numero: "102", tipo: "individual", capacidad: 1, camasDisponibles: 0, camasOcupadas: 1, alojamientoId: "aloj-2" },
  { id: "hab-7", numero: "201", tipo: "multiple", capacidad: 4, camasDisponibles: 1, camasOcupadas: 3, alojamientoId: "aloj-2" },
  { id: "hab-8", numero: "101", tipo: "doble", capacidad: 2, camasDisponibles: 1, camasOcupadas: 1, alojamientoId: "aloj-3" },
  { id: "hab-9", numero: "102", tipo: "individual", capacidad: 1, camasDisponibles: 1, camasOcupadas: 0, alojamientoId: "aloj-3" },
  { id: "hab-10", numero: "201", tipo: "multiple", capacidad: 4, camasDisponibles: 2, camasOcupadas: 2, alojamientoId: "aloj-3" },
  { id: "hab-11", numero: "101", tipo: "doble", capacidad: 2, camasDisponibles: 0, camasOcupadas: 2, alojamientoId: "aloj-4" },
  { id: "hab-12", numero: "102", tipo: "individual", capacidad: 1, camasDisponibles: 0, camasOcupadas: 1, alojamientoId: "aloj-4" },
  { id: "hab-13", numero: "201", tipo: "multiple", capacidad: 4, camasDisponibles: 0, camasOcupadas: 4, alojamientoId: "aloj-4" },
];

let asignacionesData: Asignacion[] = [
  { id: "asig-1", empleadoId: "emp-123", empleadoNombre: "Juan Pérez", habitacionId: "hab-1", habitacionNumero: "101", alojamientoId: "aloj-1", alojamientoNombre: "Residencia Central Varsovia", fechaAsignacion: "2023-06-01", estado: "activa" },
  { id: "asig-2", empleadoId: "emp-456", empleadoNombre: "María García", habitacionId: "hab-4", habitacionNumero: "301", alojamientoId: "aloj-1", alojamientoNombre: "Residencia Central Varsovia", fechaAsignacion: "2023-06-05", estado: "activa" },
  { id: "asig-3", empleadoId: "emp-789", empleadoNombre: "Carlos López", habitacionId: "hab-5", habitacionNumero: "101", alojamientoId: "aloj-2", alojamientoNombre: "Complejo Norte Gdansk", fechaAsignacion: "2023-06-03", estado: "activa" },
  { id: "asig-4", empleadoId: "emp-101", empleadoNombre: "Ana Rodríguez", habitacionId: "hab-8", habitacionNumero: "101", alojamientoId: "aloj-3", alojamientoNombre: "Residencia Sur Cracovia", fechaAsignacion: "2023-06-07", estado: "activa" },
];

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    
    // Determinar qué recurso obtener según la ruta
    if (pathname.endsWith('/alojamientos')) {
      // Obtener alojamientos con posibilidad de filtrar
      const searchParams = request.nextUrl.searchParams;
      const ciudad = searchParams.get('ciudad');
      
      let filteredAlojamientos = alojamientosData;
      
      if (ciudad) {
        // Filtrar por ciudad (simulando que la dirección contiene la ciudad)
        filteredAlojamientos = filteredAlojamientos.filter(aloj => 
          aloj.direccion.toLowerCase().includes(ciudad.toLowerCase())
        );
      }
      
      return NextResponse.json({
        success: true,
        data: filteredAlojamientos,
        total: filteredAlojamientos.length
      });
    } else if (pathname.endsWith('/habitaciones')) {
      // Obtener habitaciones
      const searchParams = request.nextUrl.searchParams;
      const alojamientoId = searchParams.get('alojamientoId');
      const tipo = searchParams.get('tipo');
      const disponibles = searchParams.get('disponibles');
      
      let filteredHabitaciones = habitacionesData;
      
      if (alojamientoId) {
        filteredHabitaciones = filteredHabitaciones.filter(hab => hab.alojamientoId === alojamientoId);
      }
      
      if (tipo) {
        filteredHabitaciones = filteredHabitaciones.filter(hab => hab.tipo === tipo);
      }
      
      if (disponibles === 'true') {
        filteredHabitaciones = filteredHabitaciones.filter(hab => hab.camasDisponibles > 0);
      }
      
      // Agregar información del alojamiento a cada habitación
      const habitacionesConAlojamiento = filteredHabitaciones.map(habitacion => {
        const alojamiento = alojamientosData.find(a => a.id === habitacion.alojamientoId);
        return {
          ...habitacion,
          alojamiento: alojamiento || null
        };
      });
      
      return NextResponse.json({
        success: true,
        data: habitacionesConAlojamiento,
        total: filteredHabitaciones.length
      });
    } else if (pathname.endsWith('/asignaciones')) {
      // Obtener asignaciones
      const searchParams = request.nextUrl.searchParams;
      const empleadoId = searchParams.get('empleadoId');
      const habitacionId = searchParams.get('habitacionId');
      const estado = searchParams.get('estado');
      
      let filteredAsignaciones = asignacionesData;
      
      if (empleadoId) {
        filteredAsignaciones = filteredAsignaciones.filter(asig => asig.empleadoId === empleadoId);
      }
      
      if (habitacionId) {
        filteredAsignaciones = filteredAsignaciones.filter(asig => asig.habitacionId === habitacionId);
      }
      
      if (estado) {
        filteredAsignaciones = filteredAsignaciones.filter(asig => asig.estado === estado);
      }
      
      // Agregar información adicional a cada asignación
      const asignacionesConInfo = filteredAsignaciones.map(asignacion => {
        const habitacion = habitacionesData.find(h => h.id === asignacion.habitacionId);
        const alojamiento = alojamientosData.find(a => a.id === asignacion.alojamientoId);
        
        return {
          ...asignacion,
          habitacion: habitacion || null,
          alojamiento: alojamiento || null
        };
      });
      
      return NextResponse.json({
        success: true,
        data: asignacionesConInfo,
        total: filteredAsignaciones.length
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error obteniendo datos de alojamientos:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error obteniendo datos de alojamientos' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const pathname = url.pathname;
    
    const body = await request.json();
    
    if (pathname.endsWith('/alojamientos')) {
      // Validación básica para alojamiento
      if (!body.nombre || !body.direccion) {
        return NextResponse.json({ 
          success: false, 
          error: 'Nombre y dirección son campos requeridos' 
        }, { status: 400 });
      }

      // Crear nuevo alojamiento
      const nuevoAlojamiento: Alojamiento = {
        id: `aloj-${Date.now()}`,
        nombre: body.nombre,
        direccion: body.direccion,
        capacidadTotal: body.capacidadTotal || 0,
        camasDisponibles: body.capacidadTotal || 0, // Inicialmente todas disponibles
        camasOcupadas: 0,
        habitacionesTotales: body.habitacionesTotales || 0,
        habitacionesDisponibles: body.habitacionesTotales || 0
      };

      alojamientosData.push(nuevoAlojamiento);

      return NextResponse.json({ 
        success: true, 
        data: nuevoAlojamiento 
      });
    } else if (pathname.endsWith('/habitaciones')) {
      // Validación básica para habitación
      if (!body.numero || !body.tipo || !body.alojamientoId) {
        return NextResponse.json({ 
          success: false, 
          error: 'Número, tipo y alojamiento son campos requeridos' 
        }, { status: 400 });
      }

      // Verificar que el alojamiento existe
      const alojamiento = alojamientosData.find(a => a.id === body.alojamientoId);
      if (!alojamiento) {
        return NextResponse.json({ 
          success: false, 
          error: 'Alojamiento no encontrado' 
        }, { status: 404 });
      }

      // Crear nueva habitación
      const nuevaHabitacion: Habitacion = {
        id: `hab-${Date.now()}`,
        numero: body.numero,
        tipo: body.tipo,
        capacidad: body.capacidad || 1,
        camasDisponibles: body.capacidad || 1, // Inicialmente todas disponibles
        camasOcupadas: 0,
        alojamientoId: body.alojamientoId
      };

      habitacionesData.push(nuevaHabitacion);

      // Actualizar conteo de habitaciones en el alojamiento
      const alojamientoIndex = alojamientosData.findIndex(a => a.id === body.alojamientoId);
      if (alojamientoIndex !== -1) {
        alojamientosData[alojamientoIndex].habitacionesTotales += 1;
        alojamientosData[alojamientoIndex].habitacionesDisponibles += 1;
      }

      return NextResponse.json({ 
        success: true, 
        data: nuevaHabitacion 
      });
    } else if (pathname.endsWith('/asignaciones')) {
      // Validación básica para asignación
      if (!body.empleadoId || !body.habitacionId) {
        return NextResponse.json({ 
          success: false, 
          error: 'Empleado y habitación son campos requeridos' 
        }, { status: 400 });
      }

      // Verificar que la habitación existe y tiene camas disponibles
      const habitacion = habitacionesData.find(h => h.id === body.habitacionId);
      if (!habitacion || habitacion.camasDisponibles <= 0) {
        return NextResponse.json({ 
          success: false, 
          error: 'No hay camas disponibles en esta habitación' 
        }, { status: 400 });
      }

      // Verificar que el empleado no tenga otra asignación activa
      const asignacionExistente = asignacionesData.find(
        asig => asig.empleadoId === body.empleadoId && asig.estado === 'activa'
      );
      if (asignacionExistente) {
        return NextResponse.json({ 
          success: false, 
          error: 'El empleado ya tiene una asignación activa' 
        }, { status: 400 });
      }

      // Crear nueva asignación
      const nuevaAsignacion: Asignacion = {
        id: `asig-${Date.now()}`,
        empleadoId: body.empleadoId,
        empleadoNombre: body.empleadoNombre || 'Empleado sin nombre',
        habitacionId: body.habitacionId,
        habitacionNumero: habitacion.numero,
        alojamientoId: habitacion.alojamientoId,
        alojamientoNombre: alojamientosData.find(a => a.id === habitacion.alojamientoId)?.nombre || 'Desconocido',
        fechaAsignacion: body.fechaAsignacion || new Date().toISOString(),
        estado: 'activa'
      };

      asignacionesData.push(nuevaAsignacion);

      // Actualizar disponibilidad de camas en la habitación
      const habitacionIndex = habitacionesData.findIndex(h => h.id === body.habitacionId);
      if (habitacionIndex !== -1) {
        habitacionesData[habitacionIndex].camasDisponibles -= 1;
        habitacionesData[habitacionIndex].camasOcupadas += 1;
        
        // Actualizar disponibilidad de habitaciones en el alojamiento
        const alojamientoId = habitacionesData[habitacionIndex].alojamientoId;
        const alojamientoIndex = alojamientosData.findIndex(a => a.id === alojamientoId);
        if (alojamientoIndex !== -1) {
          alojamientosData[alojamientoIndex].camasDisponibles -= 1;
          alojamientosData[alojamientoIndex].camasOcupadas += 1;
          
          // Si no quedan camas disponibles en la habitación, actualizar habitaciones disponibles
          if (habitacionesData[habitacionIndex].camasDisponibles === 0) {
            alojamientosData[alojamientoIndex].habitacionesDisponibles -= 1;
          }
        }
      }

      return NextResponse.json({ 
        success: true, 
        data: nuevaAsignacion 
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error creando datos de alojamientos:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error creando datos de alojamientos' 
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
    
    if (pathname.includes('/alojamientos/')) {
      // Actualizar alojamiento
      const index = alojamientosData.findIndex(aloj => aloj.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Alojamiento no encontrado' 
        }, { status: 404 });
      }

      alojamientosData[index] = {
        ...alojamientosData[index],
        ...body,
        id // Asegurar que el ID no cambie
      };

      return NextResponse.json({ 
        success: true, 
        data: alojamientosData[index] 
      });
    } else if (pathname.includes('/habitaciones/')) {
      // Actualizar habitación
      const index = habitacionesData.findIndex(hab => hab.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Habitación no encontrada' 
        }, { status: 404 });
      }

      // Si se está cambiando la capacidad, actualizar disponibilidad
      const capacidadAnterior = habitacionesData[index].capacidad;
      const camasOcupadas = habitacionesData[index].camasOcupadas;
      
      habitacionesData[index] = {
        ...habitacionesData[index],
        ...body,
        id // Asegurar que el ID no cambie
      };

      // Actualizar disponibilidad si cambió la capacidad
      if (body.capacidad !== undefined && body.capacidad !== capacidadAnterior) {
        const diferencia = body.capacidad - capacidadAnterior;
        habitacionesData[index].camasDisponibles += diferencia;
        
        // Actualizar alojamiento padre
        const alojamientoId = habitacionesData[index].alojamientoId;
        const alojamientoIndex = alojamientosData.findIndex(a => a.id === alojamientoId);
        if (alojamientoIndex !== -1) {
          alojamientosData[alojamientoIndex].capacidadTotal += diferencia;
          alojamientosData[alojamientoIndex].camasDisponibles += diferencia;
          
          // Actualizar habitaciones disponibles si aplica
          if (habitacionesData[index].camasDisponibles > 0 && diferencia > 0) {
            alojamientosData[alojamientoIndex].habitacionesDisponibles += 1;
          } else if (habitacionesData[index].camasDisponibles === 0 && diferencia < 0) {
            alojamientosData[alojamientoIndex].habitacionesDisponibles -= 1;
          }
        }
      }

      return NextResponse.json({ 
        success: true, 
        data: habitacionesData[index] 
      });
    } else if (pathname.includes('/asignaciones/')) {
      // Actualizar asignación
      const index = asignacionesData.findIndex(asig => asig.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Asignación no encontrada' 
        }, { status: 404 });
      }

      // Si se está cambiando el estado a cancelada o finalizada, liberar la cama
      const estadoAnterior = asignacionesData[index].estado;
      const habitacionId = asignacionesData[index].habitacionId;
      
      asignacionesData[index] = {
        ...asignacionesData[index],
        ...body,
        id // Asegurar que el ID no cambie
      };

      // Si la asignación cambió a un estado inactivo, liberar la cama
      if ((body.estado === 'cancelada' || body.estado === 'finalizada') && estadoAnterior === 'activa') {
        // Actualizar disponibilidad de camas en la habitación
        const habitacionIndex = habitacionesData.findIndex(h => h.id === habitacionId);
        if (habitacionIndex !== -1) {
          habitacionesData[habitacionIndex].camasDisponibles += 1;
          habitacionesData[habitacionIndex].camasOcupadas -= 1;
          
          // Actualizar disponibilidad en el alojamiento
          const alojamientoId = habitacionesData[habitacionIndex].alojamientoId;
          const alojamientoIndex = alojamientosData.findIndex(a => a.id === alojamientoId);
          if (alojamientoIndex !== -1) {
            alojamientosData[alojamientoIndex].camasDisponibles += 1;
            alojamientosData[alojamientoIndex].camasOcupadas -= 1;
            
            // Si ahora hay camas disponibles en la habitación, actualizar habitaciones disponibles
            if (habitacionesData[habitacionIndex].camasDisponibles === 1) {
              alojamientosData[alojamientoIndex].habitacionesDisponibles += 1;
            }
          }
        }
      }

      return NextResponse.json({ 
        success: true, 
        data: asignacionesData[index] 
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error actualizando datos de alojamientos:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error actualizando datos de alojamientos' 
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

    if (pathname.includes('/alojamientos/')) {
      // Eliminar alojamiento
      const index = alojamientosData.findIndex(aloj => aloj.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Alojamiento no encontrado' 
        }, { status: 404 });
      }

      // No permitir eliminar si tiene habitaciones
      const habitaciones = habitacionesData.filter(hab => hab.alojamientoId === id);
      if (habitaciones.length > 0) {
        return NextResponse.json({ 
          success: false, 
          error: 'No se puede eliminar un alojamiento que tiene habitaciones' 
        }, { status: 400 });
      }

      const alojamientoEliminado = alojamientosData.splice(index, 1)[0];

      return NextResponse.json({ 
        success: true, 
        data: alojamientoEliminado,
        message: 'Alojamiento eliminado exitosamente'
      });
    } else if (pathname.includes('/habitaciones/')) {
      // Eliminar habitación
      const index = habitacionesData.findIndex(hab => hab.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Habitación no encontrada' 
        }, { status: 404 });
      }

      // No permitir eliminar si tiene asignaciones activas
      const asignaciones = asignacionesData.filter(asig => asig.habitacionId === id && asig.estado === 'activa');
      if (asignaciones.length > 0) {
        return NextResponse.json({ 
          success: false, 
          error: 'No se puede eliminar una habitación con asignaciones activas' 
        }, { status: 400 });
      }

      const habitacionEliminada = habitacionesData.splice(index, 1)[0];

      // Actualizar conteo en el alojamiento
      const alojamientoIndex = alojamientosData.findIndex(a => a.id === habitacionEliminada.alojamientoId);
      if (alojamientoIndex !== -1) {
        alojamientosData[alojamientoIndex].habitacionesTotales -= 1;
        alojamientosData[alojamientoIndex].habitacionesDisponibles -= 1;
        alojamientosData[alojamientoIndex].capacidadTotal -= habitacionEliminada.capacidad;
        alojamientosData[alojamientoIndex].camasDisponibles -= habitacionEliminada.camasDisponibles;
        alojamientosData[alojamientoIndex].camasOcupadas -= habitacionEliminada.camasOcupadas;
      }

      return NextResponse.json({ 
        success: true, 
        data: habitacionEliminada,
        message: 'Habitación eliminada exitosamente'
      });
    } else if (pathname.includes('/asignaciones/')) {
      // Eliminar asignación
      const index = asignacionesData.findIndex(asig => asig.id === id);
      if (index === -1) {
        return NextResponse.json({ 
          success: false, 
          error: 'Asignación no encontrada' 
        }, { status: 404 });
      }

      const asignacionEliminada = asignacionesData.splice(index, 1)[0];

      // Liberar la cama si la asignación estaba activa
      if (asignacionEliminada.estado === 'activa') {
        const habitacionIndex = habitacionesData.findIndex(h => h.id === asignacionEliminada.habitacionId);
        if (habitacionIndex !== -1) {
          habitacionesData[habitacionIndex].camasDisponibles += 1;
          habitacionesData[habitacionIndex].camasOcupadas -= 1;
          
          // Actualizar disponibilidad en el alojamiento
          const alojamientoId = habitacionesData[habitacionIndex].alojamientoId;
          const alojamientoIndex = alojamientosData.findIndex(a => a.id === alojamientoId);
          if (alojamientoIndex !== -1) {
            alojamientosData[alojamientoIndex].camasDisponibles += 1;
            alojamientosData[alojamientoIndex].camasOcupadas -= 1;
            
            // Si ahora hay camas disponibles en la habitación, actualizar habitaciones disponibles
            if (habitacionesData[habitacionIndex].camasDisponibles === 1) {
              alojamientosData[alojamientoIndex].habitacionesDisponibles += 1;
            }
          }
        }
      }

      return NextResponse.json({ 
        success: true, 
        data: asignacionEliminada,
        message: 'Asignación eliminada exitosamente'
      });
    } else {
      // Ruta no reconocida
      return NextResponse.json({ 
        success: false, 
        error: 'Ruta no reconocida' 
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Error eliminando datos de alojamientos:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Error eliminando datos de alojamientos' 
    }, { status: 500 });
  }
}