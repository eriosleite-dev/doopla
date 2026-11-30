import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  Keyboard,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '@/theme/tokens';
import { formatEventDate, missingFieldPrompt, parseEventDate, parseLocation } from './parse-request';
import { BOOKING_PREVIEW_EXAMPLES, findPreviewArtists, previewNote, type BookingPreviewProfile } from './preview';

const PHOTO_SRC: Record<string, number | null> = {
  club: require('../../assets/booking/club.jpg'),
  live: require('../../assets/booking/live.jpg'),
  placeholder: null,
};

const ROTATE_MS = 3400;

function Action({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.action, disabled && s.disabled]}
    >
      <Text style={s.actionText}>{label}</Text>
    </Pressable>
  );
}

function PlaceholderTile() {
  return (
    <View style={s.placeholderTile}>
      <View style={s.placeholderEye} />
      <View style={s.placeholderEye} />
    </View>
  );
}

export function BookingPreview({ openArtistArea }: { openArtistArea: () => void }) {
  const [input, setInput] = useState('');
  const [brief, setBrief] = useState('');
  const [results, setResults] = useState<BookingPreviewProfile[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(false);
  const [channelsOpen, setChannelsOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [exampleCycle, setExampleCycle] = useState(0);
  const artist = results[index];

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setReducedMotion(value);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (focused || input || reducedMotion) return;
    const id = setInterval(() => setPlaceholderIndex((i) => (i + 1) % BOOKING_PREVIEW_EXAMPLES.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [focused, input, reducedMotion]);

  useEffect(() => {
    let active = true;
    if (!brief) {
      setResults([]);
      return;
    }
    findPreviewArtists(brief).then((data) => {
      if (active) setResults(data);
    });
    return () => {
      active = false;
    };
  }, [brief]);

  function search(text: string) {
    Keyboard.dismiss();
    const trimmed = text.trim();
    setInput(trimmed);
    setBrief(trimmed);
    setIndex(0);
    setSelected(false);
    setChannelsOpen(false);
    setGalleryOpen(false);
  }

  function useExample() {
    const text = BOOKING_PREVIEW_EXAMPLES[exampleCycle % BOOKING_PREVIEW_EXAMPLES.length];
    setExampleCycle((i) => i + 1);
    search(text);
  }

  const navigate = useMemo(
    () => (step: number) => {
      setIndex((current) => Math.max(0, Math.min(results.length - 1, current + step)));
      setSelected(false);
      setChannelsOpen(false);
      setGalleryOpen(false);
    },
    [results.length]
  );
  const swipe = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, { dx, dy }) => Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.5,
        onPanResponderRelease: (_, { dx }) => {
          if (Math.abs(dx) > 55) navigate(dx < 0 ? 1 : -1);
        },
      }),
    [navigate]
  );

  const eventDate = brief ? parseEventDate(brief) : null;
  const location = brief ? parseLocation(brief) : null;
  const prompt = brief ? missingFieldPrompt(brief) : null;

  function simulateConsult() {
    setSelected(true);
  }

  const photoSrc = artist ? PHOTO_SRC[artist.photo_kind] : null;

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        <View style={s.top}>
          <Text style={s.brand}>doopla</Text>
          <Action label="Área do artista" onPress={openArtistArea} />
        </View>
        <Text style={s.label}>BOOKING · EM BREVE</Text>
        <Text accessibilityRole="header" style={s.title}>
          Quem você procura?
        </Text>
        <Text style={s.text}>Conte quem você procura, onde e quando.</Text>
        <TextInput
          accessibilityLabel="Descreva quem você procura, para quando e onde"
          multiline
          maxLength={600}
          value={input}
          placeholder={BOOKING_PREVIEW_EXAMPLES[placeholderIndex]}
          placeholderTextColor={colors.tx50}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChangeText={setInput}
          style={s.input}
        />
        <View style={s.row}>
          <Action label="Buscar na prévia" disabled={!input.trim()} onPress={() => search(input)} />
          <Action label="Usar exemplo" onPress={useExample} />
        </View>

        {brief ? (
          <View style={s.pill}>
            <Text style={s.text}>&ldquo;{brief}&rdquo;</Text>
            {(eventDate || location) && (
              <Text style={s.note}>
                {eventDate ? `Para ${formatEventDate(eventDate)}` : ''}
                {eventDate && location ? ' · ' : ''}
                {location ? `em ${location}` : ''} (ilustrativo — agendas reais no lançamento)
              </Text>
            )}
            {prompt && <Text style={s.prompt}>{prompt}</Text>}
          </View>
        ) : null}

        <Text style={s.note}>{previewNote}</Text>
        {brief && !artist ? (
          <Text style={s.text}>Nenhum perfil de exemplo para esse pedido. Experimente DJ, fotógrafo, maquiador ou banda.</Text>
        ) : null}
        {artist && (
          <View style={s.card} {...swipe.panHandlers}>
            {photoSrc ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Ver foto em tamanho maior" onPress={() => setGalleryOpen(true)}>
                <Image accessibilityIgnoresInvertColors source={photoSrc} style={s.image} />
              </Pressable>
            ) : (
              <PlaceholderTile />
            )}
            <View style={s.body}>
              <Text style={s.label}>
                {index + 1} de {results.length} · Perfil ilustrativo
              </Text>
              <Text accessibilityRole="header" style={s.name}>
                {artist.name}
              </Text>
              <Text style={s.text}>{artist.genre_label}</Text>
              <Text style={s.note}>{artist.bio}</Text>
              <Action label="Instagram e canais" onPress={() => setChannelsOpen((open) => !open)} />
              {channelsOpen && <Text style={s.note}>No lançamento, os links serão os que o artista adicionar ao perfil.</Text>}
              <View style={s.row}>
                <Action label="Anterior" disabled={!index} onPress={() => navigate(-1)} />
                <Action label="Próximo" disabled={index + 1 === results.length} onPress={() => navigate(1)} />
              </View>
              <Action label="Simular consulta" disabled={selected} onPress={simulateConsult} />
              {selected && (
                <Text accessibilityLiveRegion="polite" style={s.text}>
                  Você escolheu {artist.name}. No lançamento, a Doopla consultará o artista pelo WhatsApp após sua
                  autorização. Nenhuma mensagem foi enviada.
                </Text>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      <Modal visible={galleryOpen} transparent animationType="fade" onRequestClose={() => setGalleryOpen(false)}>
        <View style={s.galleryOverlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar galeria" onPress={() => setGalleryOpen(false)} style={s.galleryClose}>
            <Text style={s.galleryCloseText}>×</Text>
          </Pressable>
          {photoSrc && <Image accessibilityIgnoresInvertColors source={photoSrc} style={s.galleryPhoto} resizeMode="contain" />}
        </View>
      </Modal>
    </SafeAreaView>
  );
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
  prompt: { color: '#ff796c', fontFamily: fonts.bodySemiBold, fontSize: 14, marginTop: 4 },
  pill: { backgroundColor: colors.panelSolid, borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14, gap: 6 },
  input: {
    minHeight: 84,
    textAlignVertical: 'top',
    color: colors.off,
    backgroundColor: colors.panelSolid,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.tx50,
    borderRadius: 12,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 24, paddingHorizontal: 16, backgroundColor: colors.off },
  actionText: { fontFamily: fonts.bodySemiBold, color: colors.black },
  disabled: { opacity: 0.45 },
  card: { backgroundColor: colors.panelSolid, borderRadius: 16, overflow: 'hidden' },
  image: { width: '100%', height: 168 },
  placeholderTile: { width: '100%', height: 168, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#2a1210' },
  placeholderEye: { width: 22, height: 22, borderRadius: 11, borderWidth: 2.5, borderColor: '#ff796c' },
  body: { padding: 18, gap: 12 },
  name: { color: colors.off, fontFamily: fonts.subBold, fontSize: 32 },
  galleryOverlay: { flex: 1, backgroundColor: 'rgba(10,9,8,.95)', alignItems: 'center', justifyContent: 'center' },
  galleryClose: { position: 'absolute', top: 50, right: 20, zIndex: 1 },
  galleryCloseText: { color: colors.off, fontSize: 36, lineHeight: 36 },
  galleryPhoto: { width: '92%', height: '70%' },
});
