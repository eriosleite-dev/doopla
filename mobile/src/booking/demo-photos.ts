// Mesma lista do Web (src/app/encontrar/page.tsx, DEMO_ARTIST_PHOTOS) —
// duplicada aqui de propósito, mesmo padrão já usado pra
// BOOKING_PREVIEW_EXAMPLES (ver preview.ts): são só strings/URLs de
// demonstração, pequenas o bastante pra duplicar em vez de criar uma
// ponte entre os pacotes src/ e mobile/ só por isto. Nome de artista →
// foto real do catálogo fictício (mesmo Supabase Storage, bucket
// público `fotos`) — nunca uma foto local/placeholder diferente da
// que o Web mostra pro mesmo perfil.
export const DEMO_ARTIST_PHOTOS: Record<string, string> = {
  'Sala 04': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Neon%20Nightclub%20DJ%20Set-3%20(1).png',
  'Pulso Baixo': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Curly-Haired%20Man%20in%20Urban%20Streetwear-1%20(1).png',
  'Luz Aberta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Sunlit%20Tattooed%20Artist%20in%20His%20Studio-4%20(1).png',
  'Canto Leste': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/Moody%20Singer%20in%20a%20Warm%20Studio-2%20(1).png',
  'Cabine Vermelha': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/01_dj_01.jpg',
  'Luz de Âmbar': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/02_dj_02.jpg',
  'Setor Noturno': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/03_dj_03.jpg',
  'Voz de Vidro': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/05_cantora_02.jpg',
  'Corda Solta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/06_musico_01.jpg',
  'Sopro Azul': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/07_saxofonista_01.jpg',
  'Estúdio Aberto': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/08_produtor_musical_01.jpg',
  'Luz Cruzada': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/09_fotografa_01.jpg',
  'Grão Fino': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/10_fotografo_01.jpg',
  'Alfaiataria Solta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/11_stylist_01.jpg',
  'Tela Aberta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/12_artista_01.jpg',
  'Caimento Certo': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/13_stylist_02.jpg',
  'Linha Mestra': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/14_designer_01.jpg',
  'Riff Solto': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/15_guitarrista_01.jpg',
  'Gesto Cru': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/16_artista_02.jpg',
  'Direção Aberta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/17_diretora_criativa_01.jpg',
  'Forma Solta': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/18_artista_03.jpg',
  'Sombra Clara': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/19_fotografa_02.jpg',
  'Quadro Vivo': 'https://ysjzhirlhuujxoysbava.supabase.co/storage/v1/object/public/fotos/20_fotografo_02.jpg',
};
