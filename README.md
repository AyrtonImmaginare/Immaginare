# Sistema de Control de Asistencia

Sistema integral para el registro y control de asistencia de personal, con módulos independientes para diferentes roles y funcionalidades específicas.

## 🎯 Objetivo

Desarrollar tres aplicaciones independientes que funcionen en conjunto para gestionar el control de asistencia de empleados, con roles específicos y funcionalidades dedicadas.

## 🏗️ Estructura del Proyecto y Módulos

### 1. Lector QR (Público / Terminal)
- **Ruta:** `/terminal/[companyId]`
- **Modo de Despliegue:** `APP_MODE=terminal`
- **Función:** Registro de entrada/salida mediante códigos QR.
- **Características:**
  - 📷 Escaneo QR con cámara frontal.
  - 📹 Grabación de video de 3 segundos como evidencia (o foto si no es soportado).
  - 📡 **Soporte Offline Completo:** Los registros y videos se guardan localmente (IndexedDB) si no hay conexión y se sincronizan automáticamente al recuperar la red.
  - ⚡ Optimizado para móviles y tablets.

### 2. Panel de Administración
- **Ruta:** `/app/[companyId]`
- **Modo de Despliegue:** `APP_MODE=admin`
- **Acceso:** Requiere autenticación (Super Admin / Líder).
- **Funcionalidades:**
  - 👥 Gestión de empleados y turnos.
  - 📊 Control de asistencia con **Visor de Evidencia** (Video/Foto en modal).
  - 📈 Reportes y nóminas.
  - 🔒 Rutas protegidas por autenticación.

### 3. Portal del Trabajador
- **Ruta:** `/worker/[companyId]`
- **Modo de Despliegue:** `APP_MODE=worker`
- **Acceso:** Requiere autenticación.
- **Funcionalidades:**
  - 📅 Historial de asistencias (Solo lectura).
  - 💰 Visualización de nóminas y descuentos.
  - 📝 **Solicitudes de Permisos:** Módulo para solicitar vacaciones/permisos con historial de estado.
  - 🚫 No muestra evidencias (privacidad).

## 🚀 Guía de Despliegue (Production Ready)

El proyecto está diseñado para ser desplegado como **3 frontends independientes** utilizando el mismo repositorio, controlando el comportamiento mediante la variable de entorno `APP_MODE`.

### Variables de Entorno
Crea un archivo `.env.local` o configura en tu proveedor de hosting (Vercel/Netlify):

```env
# Configuración de Supabase (Obligatorio)
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key

# Modo de Aplicación (Selecciona uno por despliegue)
# Opciones: terminal, admin, worker
APP_MODE=terminal
```

### Estrategia de Deploy

1. **Deploy 1: Lector QR**
   - Configura `APP_MODE=terminal`
   - Este despliegue solo permitirá acceso a las rutas de escaneo.
   - Ideal para tablets/kioskos en la entrada.

2. **Deploy 2: Panel Admin**
   - Configura `APP_MODE=admin`
   - Este despliegue solo permitirá acceso al panel de gestión.
   - Accesible solo para administradores.

3. **Deploy 3: Portal Empleado**
   - Configura `APP_MODE=worker`
   - Este despliegue solo permitirá acceso al perfil del trabajador.
   - Los empleados pueden acceder desde sus móviles.

## 🛠️ Tecnologías y Características Técnicas

- **Framework:** Next.js 14 (App Router)
- **Base de Datos:** Supabase (PostgreSQL + Auth + Storage)
- **Offline Storage:** IndexedDB (para videos y logs en terminal)
- **Seguridad:**
  - Row Level Security (RLS) en base de datos.
  - Middleware de protección de rutas según `APP_MODE`.
  - Guards en cliente (`AdminGuard`, `WorkerGuard`).

## 📋 Estado de Funcionalidades

- [x] **Lector QR:** Video 3s, Upload, Fallback Offline.
- [x] **Panel Admin:** Listados, Filtros, Visor de Evidencia.
- [x] **Portal Empleado:** Nómina, Historial, Solicitudes.
- [x] **Backend:** Tablas `requests`, `attendance`, `payroll` configuradas.
