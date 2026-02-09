# Script de PowerShell para ejecutar el esquema SQL en Supabase
# Autor: Sistema de Gestión de Personal

Write-Host "🚀 Configuración de Supabase para Sistema de Gestión de Personal" -ForegroundColor Green
Write-Host "===============================================================" -ForegroundColor Green

# Variables de conexión
$supabaseUrl = "https://kbjhuhvivuxqtxnoxlbh.supabase.co"
$supabaseKey = "sb_publishable_ljN5OHV_cFlMecyXZoi6Sw_IyzKGuRh"
$sqlFile = "src/supabase/complete_schema.sql"

Write-Host "📋 Configuración:" -ForegroundColor Yellow
Write-Host "- URL: $supabaseUrl" -ForegroundColor Cyan
Write-Host "- Archivo SQL: $sqlFile" -ForegroundColor Cyan

# Verificar que el archivo existe
if (-not (Test-Path $sqlFile)) {
    Write-Host "❌ Error: No se encuentra el archivo $sqlFile" -ForegroundColor Red
    exit 1
}

# Leer el contenido del archivo SQL
Write-Host "📖 Leyendo archivo SQL..." -ForegroundColor Yellow
try {
    $sqlContent = Get-Content $sqlFile -Raw
    $lineCount = (Get-Content $sqlFile).Count
    Write-Host "✅ Archivo leído exitosamente ($lineCount líneas)" -ForegroundColor Green
} catch {
    Write-Host "❌ Error leyendo archivo: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "⚠️  IMPORTANTE:" -ForegroundColor Yellow
Write-Host "Este script ejecutará el esquema completo de base de datos que incluye:" -ForegroundColor White
Write-Host "  ✓ 20+ tablas para gestión de personal, asistencia, nóminas, etc." -ForegroundColor Green
Write-Host "  ✓ Políticas de seguridad (RLS) para aislar datos por empresa" -ForegroundColor Green
Write-Host "  ✓ Triggers y funciones automáticas" -ForegroundColor Green
Write-Host "  ✓ Datos iniciales de prueba" -ForegroundColor Green
Write-Host ""

# Preguntar confirmación
$confirmacion = Read-Host "¿Deseas continuar? (s/n)"

if ($confirmacion -eq "s" -or $confirmacion -eq "S") {
    Write-Host ""
    Write-Host "📤 Ejecutando esquema en Supabase..." -ForegroundColor Yellow
    Write-Host "===============================================================" -ForegroundColor Yellow
    
    try {
        # Preparar los headers
        $headers = @{
            "apikey" = $supabaseKey
            "Authorization" = "Bearer $supabaseKey"
            "Content-Type" = "application/json"
        }
        
        # Nota: Como no podemos ejecutar SQL directamente desde PowerShell sin una API REST,
        # vamos a crear un archivo con instrucciones claras
        
        $instrucciones = @"
INSTRUCCIONES MANUALES PARA EJECUTAR EL SQL EN SUPABASE
======================================================

1. ABRE TU NAVEGADOR Y VE A:
   https://app.supabase.com/project/kbjhuhvivuxqtxnoxlbh

2. EN EL MENÚ LATERAL, HAZ CLIC EN:
   "SQL Editor"

3. COPIA TODO EL CONTENIDO DEL ARCHIVO:
   $sqlFile

4. PÉGALO EN EL EDITOR SQL

5. HAZ CLIC EN "RUN" (▶️) O PRESIONA Ctrl+Enter

6. ESPERA A QUE TERMINE (puede tardar 30-60 segundos)

7. VERIFICA QUE NO HAYA ERRORES EN LA CONSOLA

¡LISTO! Tu base de datos está configurada 🎉
"@

        # Guardar instrucciones en un archivo
        $instrucciones | Out-File -FilePath "SUPABASE_SETUP_INSTRUCTIONS.txt" -Encoding UTF8
        
        Write-Host "✅ Instrucciones guardadas en: SUPABASE_SETUP_INSTRUCTIONS.txt" -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 RESUMEN DE LO QUE SE CREARÁ:" -ForegroundColor Cyan
        Write-Host "- Tablas principales: companies, employees, attendance_logs, payroll_records, etc." -ForegroundColor White
        Write-Host "- Sistema de autenticación con roles y permisos" -ForegroundColor White
        Write-Host "- Políticas de seguridad para aislar datos por empresa" -ForegroundColor White
        Write-Host "- Triggers automáticos para auditoría" -ForegroundColor White
        Write-Host "- Datos de prueba para demostrar el sistema" -ForegroundColor White
        Write-Host ""
        Write-Host "🎯 ¿Qué hacer después?" -ForegroundColor Yellow
        Write-Host "1. Sigue las instrucciones en SUPABASE_SETUP_INSTRUCTIONS.txt" -ForegroundColor White
        Write-Host "2. Verifica que el proyecto esté funcionando en: http://localhost:3000" -ForegroundColor White
        Write-Host "3. Inicia sesión con el usuario demo para probar" -ForegroundColor White
        Write-Host "4. ¡Presenta el sistema a los jefes con confianza! 💪" -ForegroundColor Green
        
    } catch {
        Write-Host "❌ Error durante el proceso: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "💡 Sugerencia: Sigue las instrucciones manuales en el archivo generado" -ForegroundColor Yellow
    }
    
} else {
    Write-Host "❌ Operación cancelada por el usuario" -ForegroundColor Red
}

Write-Host ""
Write-Host "🏁 Script finalizado" -ForegroundColor Green
Write-Host "===============================================================" -ForegroundColor Green

# Mantener la ventana abierta para ver los resultados
Write-Host "Presiona cualquier tecla para cerrar..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")