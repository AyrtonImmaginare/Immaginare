# Documentación de Arquitectura - Sistema "mi vida"

## Visión General
Sistema de gestión de empleados para agencias de trabajo temporal en Polonia, construido con Next.js 14 y Supabase.

## Estructura de Aplicaciones
- **Modo Admin**: Panel completo de administración
- **Modo Terminal**: Interfaz para registro de asistencia por QR
- **Modo Worker**: Portal para trabajadores

## Características Técnicas
- Soporte multilingüe (ES, PL, EN, UK)
- Arquitectura con aislamiento de datos por empresa
- Seguridad mediante Row Level Security (RLS)
- Soporte offline con sincronización
- Control de asistencia por QR con evidencia

## Componentes Clave
- Base de datos: Supabase con PostgreSQL
- Framework: Next.js 14 con TypeScript
- Estado: React con Context API
- UI: Componentes propios con Tailwind CSS
- Autenticación: Supabase Auth
- Almacenamiento: Supabase DB + localStorage como fallback

## Propuesta de Mejoras Inmediatas
1. Implementar sistema de logging más robusto
2. Añadir validación de datos más estricta
3. Mejorar la gestión de errores
4. Optimizar rendimiento de consultas
5. Añadir más controles de seguridad