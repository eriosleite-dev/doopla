'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { siteOrigin } from '@/lib/site-url';
import type { UserRole } from '@/lib/supabase/types';

export interface AuthFormState {
  error?: string;
  // Presente só quando a chamada veio com modalMode=1 (ver
  // createAccountAction) — sinaliza pro componente cliente avançar de
  // etapa, já que nesse modo a Server Action nunca faz redirect().
  success?: boolean;
}

// A "agência" deixou de ser um tipo de conta selecionável no cadastro —
// agora é só um booker que indica isso no perfil. 'agencia' continua
// existindo no enum do banco (dado legado / uso futuro), mas o cadastro
// não aceita mais esse valor.
const ROLES: UserRole[] = ['artista', 'booker'];

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const next = String(formData.get('next') ?? '/dashboard');

  if (!email || !password) {
    return { error: 'Preencha e-mail e senha.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: 'E-mail ou senha inválidos.' };
  }

  // Sem isso, a rota protegida pra onde vamos redirecionar pode
  // reaproveitar cache do Router (Next.js) de antes do login — padrão
  // oficial do Supabase pra Server Actions de auth: revalida antes de
  // redirecionar, nunca depois.
  revalidatePath('/', 'layout');
  redirect(next.startsWith('/') ? next : '/dashboard');
}

// Campos de onboarding por tipo de conta (mesmas perguntas do fluxo
// original do site), enviados como metadata do signUp e gravados pela
// trigger handle_new_user (ver supabase/migrations/0002_onboarding_fields.sql).
const ONBOARDING_FIELDS: Record<UserRole, string[]> = {
  artista: [
    'intencao',
    'pontualDetalhe',
    'stageName',
    'bio',
    'local',
    'temBooker',
    'regions',
    'careerStage',
    'helpAreas',
    'pendingBookerInvite',
    'founderVoucherCode',
    'pendingInviteToken',
    'artistPlan',
  ],
  booker: [
    'modoTrabalho',
    'perfil',
    'foco',
    'hasExperience',
    'bio',
    'mercados',
    'quem',
    'cidades',
    'jaRepresenta',
    'roster',
    'pendingInvites',
    'pendingInviteToken',
    'artistCategories',
    'clientTypes',
    'regions',
    'languages',
    'specialtyAreas',
    'capacity',
    'feeRange',
    'commissionRange',
  ],
  agencia: ['agencia', 'roster', 'agentes', 'mercado'],
};

// Passo 1 do funil público de artista (Home → "Começar grátis"): cria a
// conta ANTES de qualquer pergunta de perfil — sem seletor Artista/Booker
// (esse fluxo é artista sempre; booker continua entrando pelo wizard
// antigo via link explícito, ver cadastro/page.tsx). A trigger
// handle_new_user já cria profile + artist_profile + subscription
// (trial de 7 dias, artist_plan) na hora do signUp, então a conta já
// existe de verdade mesmo antes da confirmação de e-mail — as etapas
// seguintes (Preparar sua Doopla, Escolher plano) só fazem UPDATE nessas
// linhas já existentes, autenticadas, nunca guardam estado importante só
// no client.
export async function createAccountAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const fullName = String(formData.get('fullName') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const whatsapp = String(formData.get('whatsapp') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');
  const termsAccepted = formData.get('termsAccepted') === 'on';

  if (!fullName || !email || !whatsapp || !password) {
    return { error: 'Preencha todos os campos obrigatórios.' };
  }
  if (password.length < 8) {
    return { error: 'A senha precisa ter pelo menos 8 caracteres.' };
  }
  if (password !== confirmPassword) {
    return { error: 'As senhas não conferem.' };
  }
  if (!termsAccepted) {
    return { error: 'Você precisa aceitar os Termos de Uso e a Política de Privacidade para continuar.' };
  }

  const metadata: Record<string, string> = {
    role: 'artista',
    full_name: fullName,
    whatsapp,
    termsAccepted: 'true',
  };
  const referralCode = String(formData.get('referralCode') ?? '').trim();
  if (referralCode) metadata.referralCode = referralCode;
  const artistPlan = String(formData.get('artistPlan') ?? '').trim();
  if (artistPlan === 'doopla' || artistPlan === 'pro') metadata.artistPlan = artistPlan;

  const supabase = await createClient();
  const origin = await siteOrigin();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
      // next aponta pra continuação do onboarding, não direto pro
      // painel — só depois de "Escolher plano" o usuário chega lá.
      emailRedirectTo: `${origin}/auth/confirm?next=/cadastro/preparar`,
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes('already registered')) {
      return { error: 'Já existe uma conta com este e-mail.' };
    }
    return { error: 'Não foi possível criar a conta. Tente novamente.' };
  }

  // modalMode (07/09/2026, correção do bug do "Criar conta em modal" da
  // Home): quando a Home abre o funil dentro do modal (CreateAccountModal),
  // ela precisa CONTINUAR renderizando a etapa 2 (Preparar) dentro do
  // mesmo overlay — um redirect() aqui derrubaria a Home inteira pra
  // navegar pra /cadastro/preparar. Só suprime o redirect quando já
  // existe sessão ativa (o caso comum — ver comentário abaixo); se o
  // projeto exige confirmação de e-mail, não tem como continuar sem
  // sessão de qualquer forma, então cai pro redirect normal mesmo em
  // modo modal (honesto: o modal não pode fingir que a etapa 2 é
  // acessível sem sessão).
  const modalMode = String(formData.get('modalMode') ?? '') === '1';

  // Se o projeto Supabase não exige confirmação de e-mail, o signUp já
  // volta com sessão ativa — segue direto pro resto do onboarding sem
  // fazer o usuário esperar um e-mail que não vai bloquear nada.
  if (data.session) {
    if (modalMode) return { success: true };
    redirect('/cadastro/preparar');
  }
  redirect('/cadastro/confirme-seu-email');
}

export async function signupAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const fullName = String(formData.get('fullName') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');
  const role = String(formData.get('role') ?? '') as UserRole;
  const termsAccepted = formData.get('termsAccepted') === 'on';

  if (!ROLES.includes(role)) {
    return { error: 'Selecione o tipo de conta.' };
  }
  if (!fullName || !email || !password) {
    return { error: 'Preencha todos os campos obrigatórios.' };
  }
  if (password.length < 8) {
    return { error: 'A senha precisa ter pelo menos 8 caracteres.' };
  }
  if (password !== confirmPassword) {
    return { error: 'As senhas não conferem.' };
  }
  if (!termsAccepted) {
    return { error: 'Você precisa aceitar os Termos de Uso e a Política de Privacidade para continuar.' };
  }

  const metadata: Record<string, string> = { role, full_name: fullName, termsAccepted: 'true' };
  for (const key of ONBOARDING_FIELDS[role]) {
    const value = formData.get(key);
    if (typeof value === 'string' && value.trim()) {
      metadata[key] = value.trim();
    }
  }
  const referralCode = String(formData.get('referralCode') ?? '').trim();
  if (referralCode) metadata.referralCode = referralCode;

  const supabase = await createClient();
  const origin = await siteOrigin();

  // Pré-checagem só de UX (06/10/2026): cadastro de Booker exige convite
  // válido — a trava real está em handle_new_user (migration 0100, aborta
  // a conta inteira se o token não reclamar um convite pendente/válido).
  // Aqui só evitamos o erro genérico do Auth API ("Database error saving
  // new user") quando dá pra saber de antemão que vai falhar.
  if (role === 'booker') {
    const inviteToken = metadata.pendingInviteToken;
    if (!inviteToken) {
      return { error: 'Criar uma conta de Booker exige um convite válido.' };
    }
    const { data: invite } = await supabase
      .rpc('get_invite_by_token', { p_token: inviteToken })
      .maybeSingle();
    if (!invite || invite.invitee_role !== 'booker' || invite.is_expired) {
      return { error: 'Esse link de convite não é válido ou já expirou.' };
    }
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
      emailRedirectTo: `${origin}/auth/confirm`,
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes('already registered')) {
      return { error: 'Já existe uma conta com este e-mail.' };
    }
    return { error: 'Não foi possível criar a conta. Tente novamente.' };
  }

  redirect('/cadastro/confirme-seu-email');
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  // Decisão da fundadora (14/09/2026, Categoria B): na web, sair volta
  // pra Home (site público, com "Entrar" no menu), não pra /login —
  // padrão comum em SaaS com site público + painel separado. O app
  // mobile é diferente (sem site público pra voltar) e já vai direto
  // pra tela de login sozinho, via reação ao estado de sessão vazio em
  // useAuth.tsx — não precisou de mudança.
  redirect('/');
}
