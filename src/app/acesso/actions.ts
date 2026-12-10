'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { timingSafeEqual } from '@/lib/timing-safe-equal';

export interface GateFormState {
  error?: string;
}

const COOKIE_NAME = 'doopla_site_access';

// Só aceita caminho relativo começando em "/" — nunca "//host/..." nem
// "scheme://...", pra não virar um open redirect a partir do "next".
function safeNext(value: FormDataEntryValue | null): string {
  const next = String(value ?? '/');
  if (!next.startsWith('/') || next.startsWith('//') || next.includes('://')) return '/';
  return next;
}

export async function unlockSiteAction(
  _prevState: GateFormState,
  formData: FormData
): Promise<GateFormState> {
  const password = process.env.SITE_ACCESS_PASSWORD;
  const typed = String(formData.get('password') ?? '');
  const next = safeNext(formData.get('next'));

  if (!password || !timingSafeEqual(typed, password)) {
    return { error: 'Senha incorreta.' };
  }

  // Cookie guarda a própria senha (comparada pelo proxy.ts) — gate de
  // visibilidade pré-lançamento, não um mecanismo de autenticação de
  // usuário; a senha de verdade só existe como env var no servidor.
  (await cookies()).set(COOKIE_NAME, password, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  redirect(next);
}
