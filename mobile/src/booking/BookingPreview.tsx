import { useEffect, useMemo, useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  Keyboard,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { colors, fonts, radii } from '@/theme/tokens';
import {
  CalendarIcon,
  ChevronLeftIcon,
  HeartIcon,
  InstagramIcon,
  LinkIcon,
  MailIcon,
  MapPinIcon,
  ShareIcon,
  SparklesIcon,
  StarIcon,
  VerifiedCheckIcon,
} from '@/components/icons/Icons';
import { formatEventDate, missingFieldPrompt, parseEventDate, parseLocation } from './parse-request';
import { BOOKING_PREVIEW_EXAMPLES, findPreviewArtists, previewNote, type BookingPreviewProfile } from './preview';
import { DEMO_ARTIST_PHOTOS } from './demo-photos';

const PHOTO_SRC: Record<string, number | null> = {
  club: require('../../assets/booking/club.jpg'),
  live: require('../../assets/booking/live.jpg'),
  placeholder: null,
};

const ROTATE_MS = 3400;
const FAVORITES_KEY = 'doopla_booking_preview_favoritos_demo';

// Mesmo princípio do Web (useDemoFavorites, src/app/encontrar/page.tsx):
// favorito só local neste beta (AsyncStorage aqui, localStorage lá) —
// nunca persistido numa conta, nunca aponta pro public.favorites real
// (referencia profile_id de usuário de verdade, não uma linha fictícia
// de booking_preview_profiles).
function useDemoFavorites() {
  const [ids, setIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(FAVORITES_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        try {
          setIds(new Set(JSON.parse(raw)));
        } catch {
          // dado corrompido — segue sem favoritos, nunca trava a tela.
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  function toggle(id: string) {
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...next])).catch(() => {});
      return next;
    });
  }
  return { ids, toggle };
}

// Degradê único (não um array de cores distintas por regra CSS) —
// mesmos stops calibrados no Web pra "suave, preservando a
// fotografia" (achado da fundadora, 03/12/2026): nada de plateau
// sólido, a maior parte de cima da foto fica intocada.
const BODY_GRADIENT = [
  '#0c0b0b',
  'rgba(12,11,11,0.96)',
  'rgba(12,11,11,0.86)',
  'rgba(12,11,11,0.64)',
  'rgba(12,11,11,0.36)',
  'rgba(12,11,11,0.12)',
  'rgba(12,11,11,0)',
] as const;
const BODY_GRADIENT_LOCATIONS = [0, 0.18, 0.36, 0.55, 0.74, 0.9, 1] as const;

function PlaceholderTile() {
  return (
    <View style={s.placeholderTile}>
      <View style={s.placeholderEye} />
      <View style={s.placeholderEye} />
    </View>
  );
}

function AiEyes() {
  return (
    <View style={s.aiEyes}>
      <View style={s.aiEye}>
        <View style={s.aiEyePupil} />
      </View>
      <View style={s.aiEye}>
        <View style={s.aiEyePupil} />
      </View>
    </View>
  );
}

export function BookingPreview({ openArtistArea }: { openArtistArea: () => void }) {
  const [input, setInput] = useState('');
  const [brief, setBrief] = useState('');
  const [results, setResults] = useState<BookingPreviewProfile[]>([]);
  const [index, setIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [exampleCycle, setExampleCycle] = useState(0);

  // Achado da fundadora (02–03/12/2026, direção visual full-bleed):
  // "perfil sempre mostrar, só a bio que usuário abre pra ler mais se
  // tiver" — bioOverflows é medido de verdade (texto-sombra sem
  // clamp, ver onShadowBioLayout abaixo), nunca um botão decorativo.
  const [bioExpanded, setBioExpanded] = useState(false);
  const [bioOverflows, setBioOverflows] = useState(false);
  const [consultSummary, setConsultSummary] = useState<string | null>(null);
  const [compareSummary, setCompareSummary] = useState<string | null>(null);
  // Altura real do painel de degradê (varia com o conteúdo — bio,
  // nº de chips, aiNote — sempre maior que o piso de 40%), medida pra
  // ancorar os pontos de paginação 16px acima do início de verdade do
  // painel (equivalente ao bottom:calc(40% + 16px) do Web, mas lá o
  // CSS resolve sozinho contra a altura real; aqui precisa de onLayout).
  const [bodyHeight, setBodyHeight] = useState(0);
  const [cardHeight, setCardHeight] = useState(0);
  // Altura real do rodapé fixo (varia: compareSummary pode acrescentar
  // um parágrafo de 2-3 linhas) — sem medir isto, um .body com
  // paddingBottom estático ficaria curto demais pro rodapé crescido,
  // e o rodapé (sempre por cima, nunca empurra o conteúdo) cobriria
  // texto real (canais, nota de IA) que ainda não tinha sido rolado
  // pra cima dele.
  const [ctaHeight, setCtaHeight] = useState(0);

  const favorites = useDemoFavorites();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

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

  // Reseta tudo que é por-artista/por-busca ao trocar de perfil ou
  // começar uma busca nova — mesmo papel dos 3 pontos de reset do Web
  // (nova busca, abrir outro perfil, navegar entre artistas).
  useEffect(() => {
    setBioExpanded(false);
    setBioOverflows(false);
    setConsultSummary(null);
    setCompareSummary(null);
    setGalleryOpen(false);
  }, [index, brief]);

  function search(text: string) {
    Keyboard.dismiss();
    const trimmed = text.trim();
    setInput(trimmed);
    setBrief(trimmed);
    setIndex(0);
  }

  function goBack() {
    setInput('');
    setBrief('');
    setResults([]);
    setIndex(0);
  }

  function useExample() {
    const text = BOOKING_PREVIEW_EXAMPLES[exampleCycle % BOOKING_PREVIEW_EXAMPLES.length];
    setExampleCycle((i) => i + 1);
    search(text);
  }

  const navigate = useMemo(
    () => (step: number) => {
      setIndex((current) => Math.max(0, Math.min(results.length - 1, current + step)));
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

  // IA contextual discreta — mesmo critério do Web (rodada 3, achado
  // da fundadora: "você mencionou DJ" não acrescenta informação
  // relevante). Profissão sozinha batendo nunca é motivo suficiente;
  // só especialidade (style_tags) ou cidade reais, somando prova
  // social quando existe. Sem sinal específico, não mostra nada.
  const aiNote = (() => {
    if (!artist) return null;
    if (brief) {
      const q = brief.toLowerCase();
      const stem = (v: string) => v.toLowerCase().replace(/s$/, '');
      const matchesWord = (word: string) => q.includes(stem(word)) || stem(q).includes(stem(word));

      const matchedTag = artist.style_tags.find((tag) => matchesWord(tag));
      const hasCredibility = artist.rating != null && artist.rating >= 4.5 && (artist.review_count ?? 0) >= 10;
      if (matchedTag) {
        const credibility = hasCredibility ? `, com nota ${artist.rating!.toFixed(1)} em ${artist.review_count} avaliações` : '';
        return `${artist.name} tem ${matchedTag} como especialidade${credibility} — compatível com o que você busca.`;
      }
      const cityFirstPart = artist.city?.split(',')[0]?.trim();
      if (cityFirstPart && matchesWord(cityFirstPart)) {
        return `${artist.name} atua em ${artist.city}, dentro da região que você busca.`;
      }
      return null;
    }
    return `Explorando sem uma busca específica? Posso ajudar a consultar disponibilidade ou solicitar uma proposta para ${artist.name} — é só tocar no botão abaixo.`;
  })();

  function simulateConsult() {
    if (!artist) return;
    const parts = [`Você escolheu ${artist.name}.`];
    if (eventDate) parts.push(`Data: ${formatEventDate(eventDate)} (ilustrativa).`);
    if (location) parts.push(`Local: ${location} (ilustrativo).`);
    parts.push('No lançamento, a Doopla consultará o artista pelo WhatsApp após sua autorização.');
    parts.push('Nenhuma mensagem foi enviada.');
    setConsultSummary(parts.join(' '));
  }

  // Mesma disciplina de simulateConsult (honestidade, ADR 0014 §1.4):
  // nunca inventa um resultado de análise, só confirma o pedido.
  function simulateCompare() {
    if (!artist) return;
    const others = results.filter((p) => p.id !== artist.id);
    const parts = [
      others.length > 0
        ? `Comparando ${artist.name} com ${others.length === 1 ? others[0].name : `os outros ${others.length} talentos`} desta busca.`
        : `Comparando ${artist.name} com outros talentos relevantes para esta busca.`,
    ];
    parts.push(
      'No lançamento, a Doopla vai analisar perfil, especialidades, portfólio, avaliações e adequação ao evento direto na conversa — sem precisar montar uma lista manualmente.'
    );
    parts.push('Nenhuma análise foi realizada ainda.');
    setCompareSummary(parts.join(' '));
  }

  async function shareArtist() {
    if (!artist) return;
    try {
      await Share.share({ message: `Dá uma olhada no perfil de ${artist.name} na Doopla.` });
    } catch {
      // usuário cancelou o share nativo — não é um erro a reportar.
    }
  }

  function toggleFavorite() {
    if (!artist) return;
    favorites.toggle(artist.id);
  }

  const photoUri = artist ? DEMO_ARTIST_PHOTOS[artist.name] : undefined;
  const photoSource = photoUri ? { uri: photoUri } : artist ? PHOTO_SRC[artist.photo_kind] : null;
  const isFavorite = artist ? favorites.ids.has(artist.id) : false;

  // Visible em no máximo 8 perfis (mesmo teto do Web, achado da
  // fundadora: "discretos" deixa de valer acima disso — a busca
  // ampla/sem filtro pode trazer o catálogo inteiro).
  const showDots = results.length > 1 && results.length <= 8;

  return (
    <SafeAreaView style={s.screen} edges={artist ? [] : ['top']}>
      {!artist ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
          <View style={s.top}>
            <Text style={s.brandText}>doopla</Text>
            <Pressable accessibilityRole="button" onPress={openArtistArea} style={s.action}>
              <Text style={s.actionText}>Área do artista</Text>
            </Pressable>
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
            <Pressable accessibilityRole="button" disabled={!input.trim()} onPress={() => search(input)} style={[s.action, !input.trim() && s.disabled]}>
              <Text style={s.actionText}>Buscar na prévia</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={useExample} style={s.action}>
              <Text style={s.actionText}>Usar exemplo</Text>
            </Pressable>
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
          {brief && results.length === 0 ? (
            <Text style={s.text}>Nenhum perfil de exemplo para esse pedido. Experimente DJ, fotógrafo, maquiador ou banda.</Text>
          ) : null}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
            <View style={[s.card, { flex: 1 }]} onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)} {...swipe.panHandlers}>
              {photoSource ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Ver foto em tamanho maior" onPress={() => setGalleryOpen(true)} style={StyleSheet.absoluteFill}>
                  <Image accessibilityIgnoresInvertColors source={photoSource} style={s.photo} resizeMode="cover" />
                </Pressable>
              ) : (
                <View style={StyleSheet.absoluteFill}>
                  <PlaceholderTile />
                </View>
              )}

              {/* Header sobreposto (achado da fundadora: "logo branco
                  centralizado, botões de voltar/favoritar/compartilhar
                  sobrepostos à fotografia") — degradê sutil só pra
                  contraste dos ícones, nunca uma barra sólida. */}
              <LinearGradient
                colors={['rgba(12,11,11,0.55)', 'rgba(12,11,11,0)']}
                style={[s.header, { paddingTop: insets.top + 10 }]}
                pointerEvents="box-none"
              >
                <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={goBack} style={s.headerBtn}>
                  <ChevronLeftIcon size={18} color={colors.off} />
                </Pressable>
                <Text style={s.brandText}>doopla</Text>
                <View style={s.headerActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                    onPress={toggleFavorite}
                    style={s.headerBtn}
                  >
                    <HeartIcon size={17} color={colors.off} filled={isFavorite} />
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel="Compartilhar perfil" onPress={shareArtist} style={s.headerBtn}>
                    <ShareIcon size={17} color={colors.off} />
                  </Pressable>
                </View>
              </LinearGradient>

              {showDots && (
                <View style={[s.dotRow, { bottom: bodyHeight > 0 ? bodyHeight + 16 : windowHeight * 0.4 + 16 }]} pointerEvents="none">
                  {results.map((p, i) => (
                    <View key={p.id} style={[s.dot, i === index && s.dotActive]} />
                  ))}
                </View>
              )}

              <LinearGradient
                colors={BODY_GRADIENT}
                locations={BODY_GRADIENT_LOCATIONS}
                style={[s.body, { minHeight: windowHeight * 0.4, paddingBottom: Math.max(110, ctaHeight + 16) }]}
                onLayout={(e) => setBodyHeight(e.nativeEvent.layout.height)}
              >
                <View style={s.topRow}>
                  <Text style={s.name}>{artist.name}</Text>
                  {artist.verified && (
                    <View style={s.verifiedBadge}>
                      <VerifiedCheckIcon size={9} color={colors.off} strokeWidth={3.6} />
                    </View>
                  )}
                  {artist.rating != null && (
                    <View style={s.ratingRow}>
                      <StarIcon size={12} color={colors.off} />
                      <Text style={s.ratingText}>{artist.rating.toFixed(1)}</Text>
                      {artist.review_count != null && <Text style={s.ratingCount}> ({artist.review_count})</Text>}
                    </View>
                  )}
                </View>
                <Text style={s.category}>{artist.genre_label}</Text>
                {artist.city && (
                  <View style={s.locationRow}>
                    <MapPinIcon size={12} color={colors.tx70} />
                    <Text style={s.locationText}>{artist.city}</Text>
                  </View>
                )}

                <Text style={s.bio} numberOfLines={!bioExpanded && bioOverflows ? 3 : undefined}>
                  {artist.bio}
                </Text>
                {/* Texto-sombra invisível, sem clamp — mede a altura
                    real (onTextLayout) pra saber se o bio de verdade
                    transborda 3 linhas, mesmo papel do
                    scrollHeight/clientHeight do Web. Nunca aparece:
                    opacity 0 + pointerEvents none + fora do fluxo
                    visual (position absolute) sem afetar o layout. */}
                <Text
                  style={[s.bio, s.bioShadow]}
                  pointerEvents="none"
                  onTextLayout={(e) => setBioOverflows(e.nativeEvent.lines.length > 3)}
                >
                  {artist.bio}
                </Text>
                {bioOverflows && (
                  <Pressable accessibilityRole="button" onPress={() => setBioExpanded((v) => !v)}>
                    <Text style={s.linkText}>{bioExpanded ? 'Ler menos' : 'Ler mais'}</Text>
                  </Pressable>
                )}

                {artist.style_tags.length > 0 && (
                  <View style={s.section}>
                    <Text style={s.sectionTitle}>ESPECIALIDADES</Text>
                    <View style={s.chipsRow}>
                      {artist.style_tags.map((tag) => (
                        <View key={tag} style={s.chip}>
                          <Text style={s.chipText}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                <View style={s.channelsRow}>
                  <View style={s.channelItem}>
                    <InstagramIcon size={15} color={colors.tx70} />
                    <Text style={s.channelText}>Instagram</Text>
                  </View>
                  <View style={s.channelItem}>
                    <LinkIcon size={15} color={colors.tx70} />
                    <Text style={s.channelText}>portfólio</Text>
                  </View>
                  <View style={s.channelItem}>
                    <MailIcon size={15} color={colors.tx70} />
                    <Text style={s.channelText}>e-mail</Text>
                  </View>
                </View>

                {aiNote && (
                  <View style={s.aiNote}>
                    <AiEyes />
                    <Text style={s.aiNoteText}>{aiNote}</Text>
                  </View>
                )}
                {consultSummary && (
                  <Text accessibilityLiveRegion="polite" style={s.statusText}>
                    {consultSummary}
                  </Text>
                )}
                <Text style={s.simulatedNote}>Simulado. No lançamento, o contato sempre passa pela Doopla.</Text>
              </LinearGradient>
            </View>
          </ScrollView>

          {/* CTA fora do ScrollView (sem equivalente nativo de
              position:fixed dentro de um filho rolável) — sempre
              visível por cima, mesmo princípio do Web: sem fundo/linha
              própria, flutua sobre o degradê de .body por trás dele. */}
          <View
            style={[s.cta, { paddingBottom: insets.bottom + 16 }]}
            pointerEvents="box-none"
            onLayout={(e) => setCtaHeight(e.nativeEvent.layout.height)}
          >
            <Pressable accessibilityRole="button" disabled={Boolean(compareSummary)} onPress={simulateCompare} style={[s.compareAction, compareSummary && s.disabled]}>
              <SparklesIcon size={16} color={colors.off} />
              <Text style={s.compareActionText}>Comparar com outros talentos</Text>
            </Pressable>
            {compareSummary && <Text style={s.compareSummaryText}>{compareSummary}</Text>}
            <Pressable accessibilityRole="button" disabled={Boolean(consultSummary)} onPress={simulateConsult} style={[s.ctaButton, consultSummary && s.disabled]}>
              <CalendarIcon size={16} color={colors.off} />
              <Text style={s.ctaButtonText}>Solicitar proposta</Text>
            </Pressable>
          </View>

          {results.length > 1 && (
            <>
              {/* Centralizada na área visível da FOTO (card menos o
                  painel de degradê, medido via onLayout), nunca nos
                  50% do card inteiro — no mobile o painel de texto
                  ocupa uma fatia bem maior da altura do que no
                  desktop (ver .body/rodada 5), então o mesmo
                  top:50% do Web desktop cairia dentro do texto. */}
              {index > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Artista anterior"
                  onPress={() => navigate(-1)}
                  style={[s.navArrow, s.navArrowLeft, { top: Math.max(0, cardHeight - bodyHeight) / 2 - 20 }]}
                >
                  <ChevronLeftIcon size={20} color={colors.off} />
                </Pressable>
              )}
              {index < results.length - 1 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Próximo artista"
                  onPress={() => navigate(1)}
                  style={[s.navArrow, s.navArrowRight, { top: Math.max(0, cardHeight - bodyHeight) / 2 - 20 }]}
                >
                  <View style={s.chevronFlip}>
                    <ChevronLeftIcon size={20} color={colors.off} />
                  </View>
                </Pressable>
              )}
            </>
          )}
        </View>
      )}

      <Modal visible={galleryOpen} transparent animationType="fade" onRequestClose={() => setGalleryOpen(false)}>
        <View style={s.galleryOverlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar galeria" onPress={() => setGalleryOpen(false)} style={s.galleryClose}>
            <Text style={s.galleryCloseText}>×</Text>
          </Pressable>
          {photoSource && <Image accessibilityIgnoresInvertColors source={photoSource} style={s.galleryPhoto} resizeMode="contain" />}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  brandText: { color: colors.off, fontFamily: fonts.subBold, fontSize: 22, letterSpacing: -0.5 },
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

  card: { width: '100%', position: 'relative', backgroundColor: colors.panelSolid },
  photo: { width: '100%', height: '100%' },
  placeholderTile: { flex: 1, minHeight: 400, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#2a1210' },
  placeholderEye: { width: 22, height: 22, borderRadius: 11, borderWidth: 2.5, borderColor: '#ff796c' },

  header: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 10, zIndex: 5 },
  headerBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(18,17,16,0.45)', alignItems: 'center', justifyContent: 'center' },
  headerActions: { flexDirection: 'row', gap: 8 },

  // Setas de navegação entre artistas — mesmo texto alternativo das
  // setas do Web (desktop); aqui ficam disponíveis em qualquer
  // tamanho, já que o nativo não tem o conceito de swipe-only por
  // largura de tela (o swipe já existe em paralelo, ver PanResponder).
  navArrow: { position: 'absolute', width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(18,17,16,0.5)', alignItems: 'center', justifyContent: 'center' },
  navArrowLeft: { left: 12 },
  navArrowRight: { right: 12 },
  chevronFlip: { transform: [{ rotate: '180deg' }] },

  dotRow: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: 'rgba(251,249,242,0.45)' },
  dotActive: { backgroundColor: colors.off, width: 14, borderRadius: 3 },

  // position:absolute ancorado no fundo de .card (igual .body no Web,
  // preview.module.css) — sem isto, este painel vira filho em fluxo
  // normal e empilha a partir do topo de .card, por trás do header
  // (também absolute, top:0), sobrepondo os dois.
  body: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 24 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  name: { color: colors.off, fontFamily: fonts.subBold, fontSize: 30, letterSpacing: -0.3 },
  verifiedBadge: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#1c8ffb', alignItems: 'center', justifyContent: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: colors.off, fontFamily: fonts.bodySemiBold, fontSize: 14 },
  ratingCount: { color: colors.tx50, fontFamily: fonts.body, fontSize: 13 },
  category: { color: colors.tx70, fontFamily: fonts.bodySemiBold, fontSize: 14, marginTop: 8 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  locationText: { color: colors.tx50, fontFamily: fonts.body, fontSize: 13 },

  bio: { color: colors.off, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, marginTop: 18 },
  // position:absolute tira do fluxo visual (não empurra o layout
  // real), opacity 0 garante que nunca aparece mesmo num frame de
  // transição.
  bioShadow: { position: 'absolute', left: 20, right: 20, top: 0, opacity: 0 },
  linkText: { color: colors.off, fontFamily: fonts.bodySemiBold, fontSize: 13, textDecorationLine: 'underline', marginTop: 8 },

  section: { marginTop: 22 },
  sectionTitle: { color: colors.tx50, fontFamily: fonts.mono, fontSize: 11, letterSpacing: 0.5, marginBottom: 8 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: 'rgba(251,249,242,0.1)', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 },
  chipText: { color: colors.off, fontFamily: fonts.bodySemiBold, fontSize: 12.5 },

  channelsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 14 },
  channelItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  channelText: { color: colors.tx70, fontFamily: fonts.body, fontSize: 13 },

  aiNote: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20, padding: 12, backgroundColor: 'rgba(251,249,242,0.06)', borderRadius: radii.md },
  aiEyes: { flexDirection: 'row', gap: 3 },
  aiEye: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.off, alignItems: 'center', justifyContent: 'center' },
  aiEyePupil: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: colors.black },
  aiNoteText: { flex: 1, color: 'rgba(251,249,242,0.8)', fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },

  statusText: { color: colors.off, fontFamily: fonts.body, fontSize: 13, lineHeight: 19, marginTop: 14 },
  simulatedNote: { color: colors.tx50, fontFamily: fonts.body, fontStyle: 'italic', fontSize: 11.5, marginTop: 14 },

  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12 },
  compareAction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 10 },
  compareActionText: { color: colors.off, fontFamily: fonts.bodySemiBold, fontSize: 14 },
  compareSummaryText: { color: 'rgba(251,249,242,0.7)', fontFamily: fonts.body, fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: -4, marginBottom: 10 },
  ctaButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.red, borderRadius: 12, paddingVertical: 15 },
  ctaButtonText: { color: colors.off, fontFamily: fonts.bodySemiBold, fontSize: 15 },

  galleryOverlay: { flex: 1, backgroundColor: 'rgba(10,9,8,.95)', alignItems: 'center', justifyContent: 'center' },
  galleryClose: { position: 'absolute', top: 50, right: 20, zIndex: 1 },
  galleryCloseText: { color: colors.off, fontSize: 36, lineHeight: 36 },
  galleryPhoto: { width: '92%', height: '70%' },
});
