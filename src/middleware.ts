import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Middleware para rutas de administrador - permite acceso demo
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  // Permitir acceso a rutas de administrador sin autenticación compleja
  if (path.startsWith('/agency') || path.startsWith('/demo')) {
    return NextResponse.next();
  }
  
  // Para otras rutas, continuar con el flujo normal
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}