import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { updateSession } from '@/lib/supabase/proxy';
import { timingSafeEqual } from '@/lib/timing-safe-equal';

// Gate de acesso antecipado, pré-lançamento (pedido da fundadora,
// 10/12) — mantém o site fora do alcance de visitantes aleatórios até
// o lançamento público, mas permite mostrar pra pessoas específicas
// com uma senha compartilhada por fora. Ativado só quando
// SITE_ACCESS_PASSWORD existir como env var na Vercel — sem ela, o
// proxy se comporta exatamente como antes (só updateSession, preexistente).
// Pra desligar no lançamento: remover a env var e fazer redeploy,
// nunca precisa tocar neste arquivo de novo.
//
// Roda ANTES do updateSession (refresh de sessão do Supabase, já
// existente nesta branch) e nunca se aplica a /api nem à própria
// /acesso — os cron jobs do vercel.json, o webhook real de WhatsApp
// (src/app/api/whatsapp/webhook) e o refresh de sessão em rotas de
// API continuam exatamente como eram antes desta mudança.
const COOKIE_NAME = 'doopla_site_access';
const GATE_PATH = '/acesso';

export function proxy(request: NextRequest) {
  const password = process.env.SITE_ACCESS_PASSWORD;
  const { pathname } = request.nextUrl;
  const exemptFromGate = !password || pathname.startsWith('/api') || pathname === GATE_PATH;

  if (!exemptFromGate) {
    const cookie = request.cookies.get(COOKIE_NAME)?.value;
    const unlocked = !!cookie && timingSafeEqual(cookie, password);
    if (!unlocked) {
      const url = request.nextUrl.clone();
      url.pathname = GATE_PATH;
      url.search = '';
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
  }

  return updateSession(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
