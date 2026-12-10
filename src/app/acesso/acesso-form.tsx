'use client';

import { useActionState } from 'react';

import { unlockSiteAction, type GateFormState } from './actions';

const initialState: GateFormState = {};

const inputWrapClass =
  'flex items-center gap-2.5 rounded-[12px] border border-[var(--pro-line)] bg-white/[0.03] px-3.5 focus-within:border-[var(--pro-tx-45)]';
const inputClass =
  'w-full bg-transparent py-3 text-[13.5px] text-[var(--pro-off)] outline-none placeholder:text-[var(--pro-tx-30)]';

function LockIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="flex-none text-[var(--pro-tx-30)]"
    >
      <rect x="4" y="11" width="16" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function AcessoForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(unlockSiteAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-[11.5px] font-semibold text-[var(--pro-tx-50)]">
          Senha de acesso
        </label>
        <div className={inputWrapClass}>
          <LockIcon />
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="off"
            placeholder="Digite a senha que você recebeu"
            className={inputClass}
          />
        </div>
      </div>

      {state.error && (
        <p role="alert" className="text-[12.5px] text-[var(--pro-red)]">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="font-pro-sub mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--pro-red)] py-3.5 text-[13.5px] font-bold uppercase tracking-[.04em] text-white shadow-[0_0_22px_rgba(226,41,28,.4)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? 'Entrando…' : 'Entrar'}
        {!pending && <ArrowIcon />}
      </button>
    </form>
  );
}
