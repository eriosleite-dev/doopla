import type { Metadata } from 'next';

import { EyeLogo } from '@/app/_home/EyeLogo';
import '@/app/_home/site-chrome.css';

import { AcessoForm } from './acesso-form';

export const metadata: Metadata = {
  title: 'Acesso antecipado | Doopla',
  robots: { index: false, follow: false },
};

// Gate de acesso antecipado (pedido da fundadora, 10/12) — pré-
// lançamento, pra mostrar o site só pra pessoas específicas antes do
// público em geral. Mesma identidade visual do /login (card dark/
// vermelho, EyeLogo on-dark): é um gate de acesso, não uma página de
// marketing, então segue aquela referência — nunca o tema bege legado
// da home. `/acesso` é rota normal (mesmo raciocínio do /login,
// registrado lá): proxy.ts redireciona pra aqui com `?next=...`,
// nunca intercepting route.
export default async function AcessoPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="pro-shell pro-glow-bg flex min-h-screen items-center justify-center px-4 py-10 font-pro-body">
      <div className="relative w-full max-w-[440px] rounded-[24px] border border-[rgba(226,41,28,.3)] bg-[var(--pro-panel-solid)] p-8 shadow-[0_0_70px_rgba(226,41,28,.18)] sm:p-10">
        <div id="site-chrome">
          <EyeLogo onDark className="text-[22px] text-[var(--pro-off)]" />
        </div>

        <div className="mt-7 flex flex-col gap-2">
          <span className="font-doopla-mono text-[11px] font-semibold uppercase tracking-[.16em] text-[var(--pro-red)]">
            Acesso antecipado
          </span>
          <h1 className="font-pro-display text-[28px] uppercase leading-[1.05] text-[var(--pro-off)] sm:text-[32px]">
            A Doopla ainda não está no ar pra todo mundo.
          </h1>
          <p className="text-[13.5px] leading-relaxed text-[var(--pro-tx-50)]">
            Se você recebeu uma senha de acesso, digite ela abaixo pra entrar antes do lançamento.
          </p>
        </div>

        <div className="mt-6">
          <AcessoForm next={params.next ?? '/'} />
        </div>
      </div>
    </main>
  );
}
