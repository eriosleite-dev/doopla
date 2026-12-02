-- Doopla — Beta "Busca, perfis e booking": bios mais longas no catálogo
-- demonstrativo (/encontrar). Achado da fundadora (01/12/2026): "só
-- para simular, coloque uma bio" — as bios originais (migration 0133)
-- são 1 frase só, então o recurso "Ler biografia completa" (perfil
-- expandido, clamp de 3 linhas + expandir in-place) nunca aparecia na
-- prévia, mesmo estando implementado e funcionando. Texto só um pouco
-- mais longo, mantendo a mesma frase original como primeira parte —
-- ilustrativo, parte do mesmo catálogo fictício (migrations
-- 0133/0134/0135), nunca biografia real de artista.

update public.booking_preview_profiles set bio =
  'Um duo de DJs que mistura disco brasileiro e house em sets cheios de groove. Tocam há mais de seis anos em festas autorais e clubes de São Paulo, sempre construindo o set ao vivo conforme a pista responde, nunca uma playlist fechada de antemão. Já abriram para nomes convidados em festivais de música eletrônica e mantêm uma residência mensal numa casa noturna da cidade.'
  where name = 'Sala 04';

update public.booking_preview_profiles set bio =
  'Sets de madrugada com baixos marcados, baterias de máquina e uma seleção de electro. Começou tocando em festas universitárias no Rio de Janeiro e hoje assina line-ups de clubes e open airs, com um repertório que cresce toda semana. Gosta de construir o set em camadas, começando mais lento e subindo a intensidade aos poucos ao longo da madrugada.'
  where name = 'Pulso Baixo';

update public.booking_preview_profiles set bio =
  'Registra casamentos e eventos com luz natural e um olhar documental, sem poses forçadas. Prefere flagrantes a cenas montadas, acreditando que os melhores registros acontecem quando ninguém está prestando atenção na câmera. Entrega um ensaio editado com cuidado, sempre priorizando a história do dia em vez de uma sequência genérica de fotos posadas.'
  where name = 'Luz Aberta';

update public.booking_preview_profiles set bio =
  'Maquiagem para noivas e eventos, com produtos que aguentam o dia inteiro de festa. Atende em Belo Horizonte e região, sempre com um teste prévio pra garantir que o resultado combine com a pele e com o estilo de cada cliente. Trabalha com marcas profissionais de longa duração e adapta a técnica conforme o clima e a duração do evento.'
  where name = 'Traço Fino';

update public.booking_preview_profiles set bio =
  'Voz, guitarra e percussão em um show intimista que aproxima MPB e soul. Já se apresentou em casas de show e eventos corporativos de São Paulo, com um repertório que passeia por clássicos brasileiros e composições autorais. O formato acústico se adapta facilmente a espaços pequenos e a cerimônias que pedem um clima mais intimista.'
  where name = 'Canto Leste';
