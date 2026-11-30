// Beta "Busca, perfis e booking" — leitura demonstrativa de data/local
// a partir do texto livre do pedido, só pra exibição ("mostre a data
// por extenso, a cidade") e pra decidir a pergunta curta quando falta
// um dado. Nunca entra na busca em si (isso é profissão/estilo, feito
// no banco por search_booking_preview) — puramente de apresentação,
// por isso é pequeno o bastante pra duplicar no Mobile (sem pacote
// compartilhado entre src/ e mobile/, ver PROGRESS.md #118) em vez de
// forçar uma dependência cruzada só por isto.

const WEEKDAYS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];

function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function nextWeekday(targetIndex: number): Date {
  const today = new Date();
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = (targetIndex - base.getDay() + 7) % 7;
  base.setDate(base.getDate() + diff);
  return base;
}

export function parseEventDate(text: string): Date | null {
  const normalized = stripAccents(text.toLowerCase());

  if (/\bhoje\b/.test(normalized)) return new Date();
  if (/\bamanha\b/.test(normalized)) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d;
  }

  const explicit = normalized.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if (explicit) {
    const day = Number(explicit[1]);
    const month = Number(explicit[2]) - 1;
    const now = new Date();
    const year = explicit[3] ? (explicit[3].length === 2 ? 2000 + Number(explicit[3]) : Number(explicit[3])) : now.getFullYear();
    const candidate = new Date(year, month, day);
    if (!explicit[3] && candidate < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
      candidate.setFullYear(year + 1);
    }
    return candidate;
  }

  for (let i = 0; i < WEEKDAYS.length; i += 1) {
    if (new RegExp(`\\b${WEEKDAYS[i]}`).test(normalized)) {
      return nextWeekday(i);
    }
  }

  return null;
}

export function formatEventDate(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

export function parseLocation(text: string): string | null {
  const match = text.match(/\bem\s+([A-ZÀ-ÚÇ][\wÀ-ÿ'-]*(?:\s+[A-ZÀ-ÚÇ][\wÀ-ÿ'-]*)*)/);
  if (!match) return null;
  return match[1].trim().replace(/[.,;]+$/, '');
}

export function missingFieldPrompt(text: string): string | null {
  const hasDate = parseEventDate(text) !== null;
  const hasLocation = parseLocation(text) !== null;
  if (hasDate && hasLocation) return null;
  if (!hasDate && !hasLocation) return 'Pra quando e em qual cidade você precisa?';
  if (!hasDate) return 'Para quando você precisa?';
  return 'Em qual cidade?';
}
