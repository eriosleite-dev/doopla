import { useMemo, useState } from 'react';
import { Image, Keyboard, PanResponder, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '@/theme/tokens';
import { example, findPreviewArtists, previewNote } from './preview';

function Action({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled}
    onPress={onPress} style={[s.action, disabled && s.disabled]}><Text style={s.actionText}>{label}</Text></Pressable>;
}

export function BookingPreview({ openArtistArea }: { openArtistArea: () => void }) {
  const [input, setInput] = useState('');
  const [brief, setBrief] = useState('');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(false);
  const [channelsOpen, setChannelsOpen] = useState(false);
  const results = findPreviewArtists(brief);
  const artist = results[index];

  function search(text: string) {
    Keyboard.dismiss();
    setInput(text);
    setBrief(text.trim());
    setIndex(0);
    setSelected(false);
    setChannelsOpen(false);
  }
  const navigate = useMemo(() => (step: number) => {
    setIndex(current => Math.max(0, Math.min(results.length - 1, current + step)));
    setSelected(false);
    setChannelsOpen(false);
  }, [results.length]);
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, { dx, dy }) => Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.5,
    onPanResponderRelease: (_, { dx }) => { if (Math.abs(dx) > 55) navigate(dx < 0 ? 1 : -1); },
  }), [navigate]);

  return <SafeAreaView style={s.screen} edges={['top']}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
      <View style={s.top}><Text style={s.brand}>doopla</Text><Action label="Área do artista" onPress={openArtistArea} /></View>
      <Text style={s.label}>BOOKING · EM BREVE</Text>
      <Text accessibilityRole="header" style={s.title}>Quem você quer no seu evento?</Text>
      <Text style={s.text}>Conte quem você procura, onde e quando.</Text>
      <TextInput accessibilityLabel="Descreva seu pedido" multiline maxLength={600} value={input}
        placeholder={example} placeholderTextColor={colors.tx50} onChangeText={setInput} style={s.input} />
      <View style={s.row}><Action label="Buscar na prévia" disabled={!input.trim()} onPress={() => search(input)} />
        <Action label="Usar exemplo" onPress={() => search(example)} /></View>
      <Text style={s.note}>{previewNote}</Text>
      {brief && !artist ? <Text style={s.text}>Nenhum perfil de exemplo para esse pedido. Experimente DJ, house, techno ou MPB.</Text> : null}
      {artist && <View style={s.card} {...swipe.panHandlers}>
        <Image accessibilityIgnoresInvertColors source={artist.id === 'canto' ? require('../../assets/booking/live.jpg') : require('../../assets/booking/club.jpg')} style={s.image} />
        <View style={s.body}>
          <Text style={s.label}>{index + 1} de {results.length} · Perfil ilustrativo</Text>
          <Text accessibilityRole="header" style={s.name}>{artist.name}</Text>
          <Text style={s.text}>{artist.genre}</Text><Text style={s.note}>{artist.bio}</Text>
          <Action label="Instagram e canais" onPress={() => setChannelsOpen(open => !open)} />
          {channelsOpen && <Text style={s.note}>No lançamento, os links serão os que o artista adicionar ao perfil.</Text>}
          <View style={s.row}><Action label="Anterior" disabled={!index} onPress={() => navigate(-1)} />
            <Action label="Próximo" disabled={index + 1 === results.length} onPress={() => navigate(1)} /></View>
          <Action label="Simular consulta" disabled={selected} onPress={() => setSelected(true)} />
          {selected && <Text accessibilityLiveRegion="polite" style={s.text}>Você escolheu {artist.name}. No lançamento, a Doopla consultará o artista pelo WhatsApp após sua autorização. Nenhuma mensagem foi enviada.</Text>}
        </View>
      </View>}
    </ScrollView>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  brand: { color: colors.off, fontFamily: fonts.subBold, fontSize: 32 },
  label: { color: '#ff796c', fontFamily: fonts.mono, fontSize: 12 },
  title: { color: colors.off, fontFamily: fonts.display, fontSize: 46, lineHeight: 52 },
  text: { color: colors.off, fontFamily: fonts.body, fontSize: 16 },
  note: { color: colors.tx70, fontFamily: fonts.body, fontSize: 14, lineHeight: 21 },
  input: { minHeight: 84, textAlignVertical: 'top', color: colors.off, backgroundColor: colors.panelSolid, padding: 14, fontSize: 16, borderWidth: 1, borderColor: colors.tx50, borderRadius: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 24, paddingHorizontal: 16, backgroundColor: colors.off },
  actionText: { fontFamily: fonts.bodySemiBold, color: colors.black }, disabled: { opacity: 0.45 },
  card: { backgroundColor: colors.panelSolid, borderRadius: 16, overflow: 'hidden' },
  image: { width: '100%', height: 168 }, body: { padding: 18, gap: 12 },
  name: { color: colors.off, fontFamily: fonts.subBold, fontSize: 32 },
});
