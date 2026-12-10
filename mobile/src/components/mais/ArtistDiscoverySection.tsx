import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { colors, fonts, radii } from '@/theme/tokens';
import {
  deleteGalleryPhoto,
  fetchGalleryPhotos,
  reorderGalleryPhotos,
  replaceGalleryPhoto,
  uploadGalleryPhoto,
  type GalleryPhoto,
} from '@/lib/data/gallery';
import { updateArtistProfileFields } from '@/lib/data/settings';

const MAX_PHOTOS = 5;

// Beta "Busca, perfis e booking" — seção NOVA e separada do "perfil
// público" legado removido daqui em 15/09/2026 ("vitrine pública é
// legado do modelo antigo de marketplace, não produto atual"). Nunca
// reocupa aquele sheet/toggle — discovery_enabled é independente
// (migration 0133). Scroll próprio (maxHeight) porque BottomSheet não
// tem scroll interno — nunca mexe em BottomSheet.tsx, usado por todo
// o resto do app.
export function ArtistDiscoverySection({
  profileId,
  initialDiscoveryEnabled,
  stageName,
  category,
  bio,
}: {
  profileId: string;
  initialDiscoveryEnabled: boolean;
  stageName: string;
  category: string | null;
  bio: string | null;
}) {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [discoveryEnabled, setDiscoveryEnabled] = useState(initialDiscoveryEnabled);
  const [showCard, setShowCard] = useState(false);
  const activeRef = useRef(true);

  const load = useCallback(() => {
    fetchGalleryPhotos(profileId)
      .then((data) => activeRef.current && setPhotos(data))
      .catch(() => {});
  }, [profileId]);

  useEffect(() => {
    activeRef.current = true;
    load();
    return () => {
      activeRef.current = false;
    };
  }, [load]);

  async function pickAndUpload(replacingId?: string) {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permita o acesso às fotos', 'Pra adicionar uma foto, permita o acesso à galeria do seu aparelho.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, base64: true });
    const asset = result.assets?.[0];
    if (result.canceled || !asset?.base64) return;
    setUploading(true);
    try {
      if (replacingId) {
        await replaceGalleryPhoto(profileId, replacingId, { base64: asset.base64, mimeType: asset.mimeType });
      } else {
        await uploadGalleryPhoto(profileId, { base64: asset.base64, mimeType: asset.mimeType });
      }
      load();
    } catch (error) {
      const limitReached = error instanceof Error && error.message === 'photo_limit_reached';
      Alert.alert('Não foi possível enviar a foto', limitReached ? 'Você já tem 5 fotos — exclua uma antes de adicionar outra.' : 'Tente novamente.');
    } finally {
      setUploading(false);
    }
  }

  async function move(id: string, direction: -1 | 1) {
    const index = photos.findIndex((p) => p.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= photos.length) return;
    const next = [...photos];
    [next[index], next[target]] = [next[target], next[index]];
    setBusyId(id);
    try {
      await reorderGalleryPhotos(next.map((p) => p.id));
      setPhotos(next);
    } catch {
      // mantém a ordem anterior em caso de falha — nunca mostra uma
      // ordem que não foi de fato salva.
    } finally {
      setBusyId(null);
    }
  }

  async function makeCover(id: string) {
    if (photos[0]?.id === id) return;
    const chosen = photos.find((p) => p.id === id);
    if (!chosen) return;
    const next = [chosen, ...photos.filter((p) => p.id !== id)];
    setBusyId(id);
    try {
      await reorderGalleryPhotos(next.map((p) => p.id));
      setPhotos(next);
    } catch {
      // idem
    } finally {
      setBusyId(null);
    }
  }

  function confirmRemove(id: string) {
    Alert.alert('Excluir esta foto?', undefined, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          setBusyId(id);
          try {
            await deleteGalleryPhoto(id);
            load();
          } catch {
            // foto continua lá — nenhuma mudança otimista acontece
            // antes da confirmação do servidor.
          } finally {
            setBusyId(null);
          }
        },
      },
    ]);
  }

  async function toggleDiscovery() {
    const next = !discoveryEnabled;
    setDiscoveryEnabled(next);
    try {
      await updateArtistProfileFields(profileId, { discovery_enabled: next });
    } catch {
      setDiscoveryEnabled(!next);
    }
  }

  return (
    <ScrollView style={s.scroll} showsVerticalScrollIndicator nestedScrollEnabled>
      <Text style={s.sectionTitle}>Busca da Doopla (beta)</Text>
      <Text style={s.sectionSub}>
        Prepare o card que vai aparecer pra quem procura um profissional quando a busca for ativada. Independente do seu
        link público e da Comunidade.
      </Text>

      <View style={s.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={s.toggleLabel}>Aparecer na busca da Doopla</Text>
          <Text style={s.toggleSub}>Só passa a valer quando a busca real for ativada.</Text>
        </View>
        <Switch value={discoveryEnabled} onValueChange={toggleDiscovery} trackColor={{ true: colors.red, false: colors.line }} />
      </View>

      <Text style={s.label}>Fotos (até 5 — a primeira é a capa)</Text>
      <View style={s.grid}>
        {photos.map((photo, i) => (
          <View key={photo.id} style={s.thumbWrap}>
            <Image source={{ uri: photo.url }} style={s.thumb} />
            {i === 0 && <Text style={s.coverTag}>Capa</Text>}
            {busyId === photo.id && <ActivityIndicator style={StyleSheet.absoluteFill} color={colors.off} />}
            <View style={s.thumbActions}>
              <Pressable disabled={i === 0} onPress={() => move(photo.id, -1)} style={s.thumbBtn}>
                <Text style={s.thumbBtnText}>↑</Text>
              </Pressable>
              <Pressable disabled={i === photos.length - 1} onPress={() => move(photo.id, 1)} style={s.thumbBtn}>
                <Text style={s.thumbBtnText}>↓</Text>
              </Pressable>
              {i !== 0 && (
                <Pressable onPress={() => makeCover(photo.id)} style={s.thumbBtn}>
                  <Text style={s.thumbBtnText}>Capa</Text>
                </Pressable>
              )}
              <Pressable onPress={() => pickAndUpload(photo.id)} style={s.thumbBtn}>
                <Text style={s.thumbBtnText}>Trocar</Text>
              </Pressable>
              <Pressable onPress={() => confirmRemove(photo.id)} style={s.thumbBtn}>
                <Text style={[s.thumbBtnText, { color: colors.red }]}>Excluir</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      {photos.length < MAX_PHOTOS ? (
        <Pressable disabled={uploading} onPress={() => pickAndUpload()} style={s.addBtn}>
          <Text style={s.addBtnText}>{uploading ? 'Enviando…' : `Adicionar foto (${photos.length}/${MAX_PHOTOS})`}</Text>
        </Pressable>
      ) : (
        <Text style={s.toggleSub}>Limite de {MAX_PHOTOS} fotos atingido.</Text>
      )}

      <Pressable onPress={() => setShowCard((v) => !v)} style={[s.addBtn, { marginTop: 14 }]}>
        <Text style={s.addBtnText}>{showCard ? 'Ocultar meu card' : 'Ver meu card'}</Text>
      </Pressable>

      {showCard && (
        <View style={s.cardPreview}>
          {photos[0] ? (
            <Image source={{ uri: photos[0].url }} style={s.cardPhoto} />
          ) : (
            <View style={[s.cardPhoto, s.cardPhotoEmpty]}>
              <Text style={s.toggleSub}>Sem foto ainda</Text>
            </View>
          )}
          <View style={{ padding: 14, gap: 6 }}>
            <Text style={s.cardLabel}>Perfil ilustrativo — é assim que seu card vai aparecer</Text>
            <Text style={s.cardName}>{stageName}</Text>
            {category && <Text style={s.cardCategory}>{category}</Text>}
            {bio && <Text style={s.toggleSub}>{bio}</Text>}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { maxHeight: 420, marginTop: 18 },
  sectionTitle: { color: colors.off, fontFamily: fonts.subBold, fontSize: 16 },
  sectionSub: { color: colors.tx50, fontFamily: fonts.body, fontSize: 12.5, marginTop: 6, lineHeight: 18 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, padding: 12, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, borderStyle: 'dashed' },
  toggleLabel: { color: colors.off, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  toggleSub: { color: colors.tx50, fontFamily: fonts.body, fontSize: 11.5, marginTop: 2 },
  label: { color: colors.tx50, fontFamily: fonts.bodySemiBold, fontSize: 11.5, marginTop: 18, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumbWrap: { width: '31%', aspectRatio: 1, borderRadius: radii.md, overflow: 'hidden', backgroundColor: colors.panel },
  thumb: { width: '100%', height: '100%' },
  coverTag: { position: 'absolute', top: 4, left: 4, backgroundColor: colors.red, color: '#fff', fontFamily: fonts.mono, fontSize: 8, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 999 },
  thumbActions: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', flexWrap: 'wrap', backgroundColor: 'rgba(0,0,0,.55)', padding: 2, gap: 2 },
  thumbBtn: { paddingHorizontal: 4, paddingVertical: 2 },
  thumbBtnText: { color: colors.off, fontFamily: fonts.mono, fontSize: 8 },
  addBtn: { marginTop: 12, backgroundColor: colors.off, borderRadius: radii.pill, paddingVertical: 12, alignItems: 'center' },
  addBtnText: { color: colors.black, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  cardPreview: { marginTop: 14, borderRadius: radii.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  cardPhoto: { width: '100%', height: 150 },
  cardPhotoEmpty: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.panel },
  cardLabel: { color: colors.tx50, fontFamily: fonts.mono, fontSize: 9 },
  cardName: { color: colors.off, fontFamily: fonts.subBold, fontSize: 18 },
  cardCategory: { color: colors.tx70, fontFamily: fonts.bodySemiBold, fontSize: 12.5 },
});
