// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const loginRoute = "/";

export async function middleware(request: NextRequest) {
  const bearerToken = request.cookies.get("access_token");
  const authToken = request.cookies.get("authjs.session-token");
  const cookies = request.cookies;
  console.log("Cookies:", cookies);
  let Token = null;
  if (bearerToken) {
    Token = bearerToken;
  } else if (authToken) {
    Token = authToken;
  }
  
  if (!Token) {
    return NextResponse.redirect(new URL(loginRoute, request.url));
  }

  try {
    console.log("Validating token via cookie...");
    console.log("Token:", Token);
    const response = await fetch(`${process.env.MW_URL}`, {
      method: "GET",
      headers: {
        // Enviar el token como una cookie en el encabezado 'Cookie'
        'Cookie': `${Token.name}=${Token.value}`,
      },
    });

    
    if (response.ok) {
      // Tomar la cookie de la respuesta del backend
      const newCookie = response.headers.get('Set-Cookie');

      // // La solicitud a la página protegida puede continuar.
      const res = NextResponse.next();

      
      if (newCookie) {
        res.headers.set('Set-Cookie', newCookie);
      }

      return res;
    }

    
    else {
      // Redirigir al login y borrar la cookie inválida
      const res = NextResponse.redirect(new URL(loginRoute, request.url));
      res.cookies.delete("access_token");
      return res;
    }
  } catch (error) {
    console.error("Error en el middleware de autenticación:", error);
    // En caso de error de red, redirigir al login por seguridad (además de borrar la cookie)
    const res = NextResponse.redirect(new URL(loginRoute, request.url));
    res.cookies.delete("access_token");
    return res;
  }
}

// Configuración para el middleware.
export const config = {
  
  matcher: [
    "/dashboard/:path*",
    "/projects/:path*",
    "/main/:path*",
    "/settings/:path*",
  ],
};
