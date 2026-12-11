import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const globalForBoot = globalThis as unknown as {
  __quizrushServerBootId?: string;
};

// Dihasilkan sekali setiap kali server Next.js (localhost) dijalankan ulang.
// Bertahan selama server aktif (termasuk HMR), dan otomatis reset saat localhost di-restart.
if (!globalForBoot.__quizrushServerBootId) {
  globalForBoot.__quizrushServerBootId = crypto.randomUUID();
}

const SERVER_BOOT_ID = globalForBoot.__quizrushServerBootId;
const SESSION_COOKIE_NAME = 'quizrush_session';
const BOOT_COOKIE_NAME = 'quizrush_boot';

function isPublicAuthPath(pathname: string): boolean {
  const lower = pathname.toLowerCase();
  return (
    lower === '/login' ||
    lower.startsWith('/login/')
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionValue = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const hasValidSession = Boolean(
    sessionValue && sessionValue === SERVER_BOOT_ID
  );

  // Halaman root (/) selalu diarahkan ke /Login
  if (pathname === '/') {
    const response = NextResponse.redirect(new URL('/Login', request.url));
    if (!hasValidSession && sessionValue) {
      response.cookies.delete(SESSION_COOKIE_NAME);
    }
    response.cookies.set(BOOT_COOKIE_NAME, SERVER_BOOT_ID, {
      path: '/',
      sameSite: 'lax',
      httpOnly: false,
    });
    return response;
  }

  // Halaman Login / ForgotPassword / ResetPassword selalu boleh diakses
  if (isPublicAuthPath(pathname)) {
    const response = NextResponse.next();
    if (!hasValidSession && sessionValue) {
      response.cookies.delete(SESSION_COOKIE_NAME);
    }
    response.cookies.set(BOOT_COOKIE_NAME, SERVER_BOOT_ID, {
      path: '/',
      sameSite: 'lax',
      httpOnly: false,
    });
    return response;
  }

  // Seluruh halaman lain (/Dashboard, /Class, /Shop, /Play, /Progress, /Achievement, /Account, /Createquiz, dll.)
  // WAJIB login terlebih dahulu pada sesi server & browser saat ini.
  if (!hasValidSession) {
    const loginUrl = new URL('/Login', request.url);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(SESSION_COOKIE_NAME);
    response.cookies.set(BOOT_COOKIE_NAME, SERVER_BOOT_ID, {
      path: '/',
      sameSite: 'lax',
      httpOnly: false,
    });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icons/|avatars/|sounds/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?|mp3|wav|ogg|m4a)$).*)',
  ],
};
