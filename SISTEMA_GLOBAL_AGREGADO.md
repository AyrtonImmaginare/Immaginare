# Sistema Global de Gestión para la Agencia Temporal

## Visión General
Sistema de control global que se encuentra un nivel por encima de las empresas individuales, proporcionando una vista consolidada y herramientas de gestión para toda la agencia.

## Módulos Principales

### 1. Dashboard Global
- Visión consolidada de todas las empresas
- Métricas clave: empleados totales, asistencia general, nóminas acumuladas
- Alertas y notificaciones globales
- Indicadores de rendimiento por empresa

### 2. Gestión de Alojamientos
- Control de capacidad total de alojamientos
- Distribución de empleados por habitaciones
- Disponibilidad de camas
- Asignación y reasignación de alojamientos
- Reportes de ocupación

### 3. Gestión de Procesos de Residencia
- Seguimiento de documentos de residencia
- Fechas de vencimiento
- Estados de procesos
- Alertas de renovación
- Historial de trámites

### 4. Gestión de Salarios y Nóminas
- Consolidación de nóminas por empresa
- Comparativas entre empresas
- Históricos de salarios
- Proyecciones financieras
- Control de costos

## Estructura del Proyecto
```
sistema-global/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx (dashboard principal)
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   └── ui.tsx
│   │   ├── alojamientos/
│   │   │   ├── page.tsx
│   │   │   ├── habitaciones/
│   │   │   │   ├── page.tsx
│   │   │   └── asignaciones/
│   │   │       └── page.tsx
│   │   ├── residencia/
│   │   │   ├── page.tsx
│   │   │   └── procesos/
│   │   │       └── page.tsx
│   │   ├── nomina/
│   │   │   ├── page.tsx
│   │   │   └── consolidado/
│   │   │       └── page.tsx
│   │   └── empresas/
│   │       ├── page.tsx
│   │       └── [companyId]/
│   │           └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── charts/
│   │   ├── dashboard/
│   │   └── global/
│   ├── lib/
│   │   ├── data.ts
│   │   ├── types.ts
│   │   ├── utils.ts
│   │   ├── validation.ts
│   │   ├── logger.ts
│   │   └── security.ts
│   ├── hooks/
│   └── styles/
├── public/
├── package.json
└── README.md
```

## Tecnologías a Utilizar
- Next.js 14 con App Router
- TypeScript
- Tailwind CSS
- Supabase para base de datos
- Chart.js o Recharts para gráficos
- shadcn/ui para componentes

## Características Clave
- Autenticación de administrador global
- Vista consolidada de todas las empresas
- Roles y permisos jerárquicos
- Sincronización con sistemas locales
- Reportes exportables
- Notificaciones inteligentes
- Dashboard responsive

## Integración con Sistema Existente
- Conexión con múltiples instancias de "mi vida"
- API para sincronización de datos
- Consistencia de datos entre sistemas
- Seguridad en la comunicación inter-sistemas