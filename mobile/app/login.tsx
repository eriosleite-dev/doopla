import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { colors, fonts, radii } from '@/theme/tokens';
import { useAuth } from '@/hooks/useAuth';

// Beta "Busca, perfis e booking" — primeira tela de login do app
// (não existia nenhuma até aqui, ver comentário em app/_layout.tsx:
// "nenhuma tela real depende [da sessão] ainda nesta fase"). Alcançada
// a partir de "Área do artista" na prévia de busca (visitante sem
// sessão) ou de qualquer outro ponto futuro que precise autenticar.
// `returnTo` é pra onde volta depois de entrar — hoje sempre
// Configurações com o sheet "Conta e perfil" aberto (ver
// (tabs)/index.tsx e configuracoes.tsx).
export default function LoginScreen() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const { signInWithPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    if (!email.trim() || !password) {
      setError('Preencha e-mail e senha.');
      return;
    }
    setPending(true);
    setError(null);
    const { error: signInError } = await signInWithPassword(email.trim(), password);
    setPending(false);
    if (signInError) {
      setError('E-mail ou senha inválidos.');
      return;
    }
    router.replace((returnTo as string) || '/(tabs)/mais');
  }

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={s.content}>
          <Text style={s.brand}>doopla</Text>
          <Text accessibilityRole="header" style={s.title}>
            Entrar
          </Text>
          <Text style={s.sub}>Entre com a conta da sua Doopla pra continuar.</Text>

          {error && (
            <Text accessibilityLiveRegion="polite" style={s.error}>
              {error}
            </Text>
          )}

          <TextInput
            style={s.input}
            placeholder="E-mail"
            placeholderTextColor={colors.tx50}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={s.input}
            placeholder="Senha"
            placeholderTextColor={colors.tx50}
            secureTextEntry
            autoComplete="password"
            value={password}
            onChangeText={setPassword}
          />

          <Pressable accessibilityRole="button" disabled={pending} onPress={submit} style={[s.submit, pending && s.disabled]}>
            <Text style={s.submitText}>{pending ? 'Entrando…' : 'Entrar'}</Text>
          </Pressable>

          <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8} style={{ marginTop: 16 }}>
            <Text style={s.cancel}>Cancelar</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  brand: { color: colors.off, fontFamily: fonts.subBold, fontSize: 26, marginBottom: 8 },
  title: { color: colors.off, fontFamily: fonts.display, fontSize: 40, marginBottom: 4 },
  sub: { color: colors.tx70, fontFamily: fonts.body, fontSize: 15, marginBottom: 16 },
  error: { color: colors.red, fontFamily: fonts.bodyMedium, fontSize: 13, marginBottom: 4 },
  input: {
    backgroundColor: colors.panelSolid,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    padding: 14,
    color: colors.off,
    fontFamily: fonts.body,
    fontSize: 15,
  },
  submit: {
    marginTop: 8,
    backgroundColor: colors.red,
    borderRadius: radii.pill,
    paddingVertical: 15,
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontFamily: fonts.bodySemiBold, fontSize: 15 },
  cancel: { color: colors.tx50, fontFamily: fonts.bodyMedium, fontSize: 13, textAlign: 'center' },
});
