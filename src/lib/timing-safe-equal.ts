// Comparação de string em tempo constante — evita que o tempo de
// resposta revele quantos caracteres da senha digitada já bateram com
// a senha real. Usado pelo gate de acesso antecipado (proxy.ts +
// app/acesso/actions.ts).
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
