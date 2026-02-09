#!/bin/bash

# Script para subir el esquema completo a Supabase
# Autor: Sistema de Gestión de Personal

echo "🚀 Iniciando configuración de Supabase..."
echo "=================================="

# Variables de conexión (usar las que proporcionaste)
SUPABASE_URL="https://kbjhuhvivuxqtxnoxlbh.supabase.co"
SUPABASE_KEY="sb_publishable_ljN5OHV_cFlMecyXZoi6Sw_IyzKGuRh"

# Archivo SQL a ejecutar
SQL_FILE="src/supabase/complete_schema.sql"

echo "📋 Resumen de configuración:"
echo "- URL: $SUPABASE_URL"
echo "- Archivo SQL: $SQL_FILE"
echo "- Tamaño del archivo: $(wc -l < $SQL_FILE) líneas"
echo ""

# Verificar que el archivo existe
if [ ! -f "$SQL_FILE" ]; then
    echo "❌ Error: No se encuentra el archivo $SQL_FILE"
    exit 1
fi

echo "🔍 Verificando estructura del archivo SQL..."

# Contar las principales secciones
echo "📊 Contenido del archivo SQL:"
echo "- Tablas: $(grep -c "CREATE TABLE" $SQL_FILE)"
echo "- Políticas RLS: $(grep -c "CREATE POLICY" $SQL_FILE)"
echo "- Funciones: $(grep -c "CREATE FUNCTION" $SQL_FILE)"
echo "- Triggers: $(grep -c "CREATE TRIGGER" $SQL_FILE)"
echo ""

echo "⚠️  IMPORTANTE: Antes de continuar..."
echo "=================================="
echo "Este script ejecutará el siguiente SQL en tu proyecto de Supabase:"
echo ""
echo "1. Creará todas las tablas necesarias"
echo "2. Configurará políticas de seguridad (RLS)"
echo "3. Insertará datos iniciales de prueba"
echo "4. Configurará triggers y funciones"
echo ""
echo "¿Deseas continuar? (s/n)"
read -r respuesta

if [[ "$respuesta" =~ ^[Ss]$ ]]; then
    echo ""
    echo "📤 Subiendo esquema a Supabase..."
    echo "=================================="
    
    # Usar curl para ejecutar el SQL
    response=$(curl -s -X POST "$SUPABASE_URL/rest/v1/rpc" \
        -H "apikey: $SUPABASE_KEY" \
        -H "Authorization: Bearer $SUPABASE_KEY" \
        -H "Content-Type: application/json" \
        -d @- < "$SQL_FILE" 2>&1)
    
    if [ $? -eq 0 ]; then
        echo "✅ Esquema subido exitosamente!"
        echo ""
        echo "🔍 Verificando instalación..."
        
        # Verificar que las tablas principales se crearon
        echo "Comprobando tablas creadas:"
        curl -s -X GET "$SUPABASE_URL/rest/v1/companies?select=*&limit=1" \
            -H "apikey: $SUPABASE_KEY" \
            -H "Authorization: Bearer $SUPABASE_KEY" | head -c 100
        
        echo ""
        echo "🎉 ¡Configuración completada!"
        echo ""
        echo "📋 Próximos pasos:"
        echo "1. Verifica que el proyecto esté funcionando en: http://localhost:3000"
        echo "2. Inicia sesión con el usuario demo: admin@system.com"
        echo "3. Revisa el dashboard para confirmar que todo funciona"
        echo "4. ¡Listo para la presentación a los jefes!"
        
    else
        echo "❌ Error al subir el esquema:"
        echo "$response"
        echo ""
        echo "💡 Sugerencias:"
        echo "- Verifica que la URL y la clave API sean correctas"
        echo "- Asegúrate de tener permisos de administrador en el proyecto"
        echo "- Revisa que el archivo SQL no tenga errores de sintaxis"
    fi
    
else
    echo "❌ Operación cancelada por el usuario"
fi

echo ""
echo "🏁 Script finalizado"