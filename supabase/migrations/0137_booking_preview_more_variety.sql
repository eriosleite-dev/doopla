-- Doopla — Beta "Busca, perfis e booking": expande o catálogo
-- demonstrativo de /encontrar de 5 pra 24 perfis fictícios. Achado da
-- fundadora: "subi várias fotos lá no storage do Supabase, novas
-- fotos para a gente ter mais variedade". Confirmado visualmente
-- (olhei cada foto antes de escrever): as 19 fotos novas são 19
-- PESSOAS DIFERENTES, não fotos extras dos mesmos 5 perfis — por isso
-- cada uma vira um perfil fictício NOVO e independente, nunca
-- misturada na galeria de um perfil existente (isso apresentaria
-- pessoas diferentes como se fossem o mesmo artista). Mesmo padrão de
-- nomes não-literais dos 5 originais (migration 0133) — nunca nome
-- próprio comum, sempre uma frase curta evocativa.
--
-- 4 profissões novas (estilista/artista/designer/diretor_criativo) —
-- profession_key é texto livre, sem enum/constraint (ver 0133), então
-- isso não quebra nada; precisa só de um rótulo novo no front
-- (PROFESSION_LABELS, src/app/encontrar/page.tsx) pra não cair no
-- fallback de mostrar a chave crua.

insert into public.booking_preview_profiles
  (name, profession_key, match_terms, genre_label, bio, photo_kind, display_order, verified, rating, review_count, city, style_tags, created_at)
values
  ('Cabine Vermelha', 'dj',
   array['dj','djs','eletronica','eletronico','house','club','clube'],
   'House · Afterhours',
   'DJ residente de uma festa itinerante que já passou por clubes e galpões pelo Brasil, com sets que misturam house e groove latino.',
   'placeholder', 6, true, 4.7, 21, 'São Paulo, SP', array['House','Afterhours'], now() - interval '38 days'),

  ('Luz de Âmbar', 'dj',
   array['dj','djs','eletronica','eletronico','open air','deep house'],
   'Deep House · Open Air',
   'Toca em festas ao ar livre e open airs, com sets construídos aos poucos, do pôr do sol até a madrugada.',
   'placeholder', 7, false, 4.4, 7, 'Belo Horizonte, MG', array['Open Air','Deep House'], now() - interval '12 days'),

  ('Setor Noturno', 'dj',
   array['dj','djs','eletronica','eletronico','techno','industrial'],
   'Techno · Industrial',
   'Sets de techno mais pesado, com uma seleção que passeia por industrial e ebm — recorrente em festas de clube underground.',
   'placeholder', 8, true, 4.8, 35, 'Curitiba, PR', array['Techno','Industrial'], now() - interval '55 days'),

  ('Voz de Vidro', 'musico',
   array['cantora','cantor','musico','musica','voz','banda','show','pop','rnb'],
   'Pop · R&B',
   'Voz pop com referências de R&B, já se apresentou em casas de show e eventos corporativos no Rio de Janeiro.',
   'placeholder', 9, true, 4.9, 48, 'Rio de Janeiro, RJ', array['Pop','R&B'], now() - interval '70 days'),

  ('Corda Solta', 'musico',
   array['musico','musica','banda','instrumental','show'],
   'Instrumental',
   'Multi-instrumentista disponível pra formações variadas, de duo acústico a banda completa.',
   'placeholder', 10, false, 4.3, 5, 'Salvador, BA', array['Instrumental'], now() - interval '9 days'),

  ('Sopro Azul', 'musico',
   array['saxofonista','sax','musico','musica','jazz','soul','banda'],
   'Jazz · Soul',
   'Sax em formações de jazz e soul, de jantares intimistas a festas corporativas maiores.',
   'placeholder', 11, true, 4.6, 19, 'São Paulo, SP', array['Jazz','Soul'], now() - interval '29 days'),

  ('Estúdio Aberto', 'musico',
   array['produtor','produtora','musical','musico','musica','producao','beat','beats'],
   'Produção · Eletrônica',
   'Produz e assina sets híbridos, entre DJ set e performance ao vivo, com uma pegada mais experimental.',
   'placeholder', 12, false, 4.5, 11, 'Recife, PE', array['Produção','Eletrônica'], now() - interval '18 days'),

  ('Riff Solto', 'musico',
   array['guitarrista','guitarra','musico','musica','rock','blues','banda'],
   'Rock · Blues',
   'Guitarra em formações de rock e blues, com repertório autoral e covers escolhidos a dedo.',
   'placeholder', 13, true, 4.7, 16, 'Porto Alegre, RS', array['Rock','Blues'], now() - interval '44 days'),

  ('Luz Cruzada', 'fotografo',
   array['fotografa','fotografo','fotografia','foto','fotos','editorial','retrato'],
   'Editorial · Retrato',
   'Fotografia editorial e de retrato, com um olhar que brinca com luz dura e sombra marcada.',
   'placeholder', 14, true, 4.9, 27, 'São Paulo, SP', array['Editorial','Retrato'], now() - interval '61 days'),

  ('Grão Fino', 'fotografo',
   array['fotografo','fotografa','fotografia','foto','fotos','filme','analogico','documental'],
   'Filme · Documental',
   'Fotografia em filme analógico, com um olhar documental — prefere o grão da película ao excesso de pós-produção.',
   'placeholder', 15, false, 4.4, 8, 'Florianópolis, SC', array['Filme','Documental'], now() - interval '6 days'),

  ('Alfaiataria Solta', 'estilista',
   array['estilista','styling','moda','figurino','producao','alfaiataria'],
   'Editorial · Alfaiataria',
   'Produção de moda pra editoriais e campanhas, com preferência por alfaiataria oversized e peças de garimpo.',
   'placeholder', 16, true, 4.8, 23, 'São Paulo, SP', array['Editorial','Alfaiataria'], now() - interval '33 days'),

  ('Tela Aberta', 'artista',
   array['artista','arte','pintura','performance','instalacao'],
   'Pintura · Performance',
   'Artista visual com trabalho entre pintura e performance, já exposto em mostras independentes pelo Rio de Janeiro.',
   'placeholder', 17, false, 4.6, 9, 'Rio de Janeiro, RJ', array['Pintura','Performance'], now() - interval '15 days'),

  ('Caimento Certo', 'estilista',
   array['estilista','styling','moda','figurino','producao','streetwear'],
   'Streetwear · Editorial',
   'Styling com base em streetwear e peças vintage, voltado pra editoriais e clipes musicais.',
   'placeholder', 18, true, 4.7, 14, 'Belo Horizonte, MG', array['Streetwear','Editorial'], now() - interval '25 days'),

  ('Linha Mestra', 'designer',
   array['designer','design','acessorios','joias','moda'],
   'Acessórios · Joalheria',
   'Design de acessórios e joalheria autoral, com peças esculturais pensadas pra editoriais e desfiles.',
   'placeholder', 19, true, 4.9, 31, 'São Paulo, SP', array['Acessórios','Joias'], now() - interval '67 days'),

  ('Gesto Cru', 'artista',
   array['artista','arte','performance','tatuagem','tattoo'],
   'Performance · Tatuagem',
   'Trânsito entre tatuagem e performance, com um traço cru e desenhos autorais.',
   'placeholder', 20, false, 4.5, 6, 'Curitiba, PR', array['Performance','Tatuagem'], now() - interval '4 days'),

  ('Direção Aberta', 'diretor_criativo',
   array['diretora','diretor','criativa','criativo','direcao','campanha','editorial'],
   'Campanhas · Editorial',
   'Direção criativa de campanhas e editoriais, cuidando do conceito do briefing até a entrega final.',
   'placeholder', 21, true, 5.0, 17, 'São Paulo, SP', array['Campanhas','Editorial'], now() - interval '48 days'),

  ('Forma Solta', 'artista',
   array['artista','arte','escultura','instalacao'],
   'Escultura',
   'Trabalha com escultura e instalação, sempre explorando materiais recicláveis e encontrados.',
   'placeholder', 22, false, 4.4, 4, 'Rio de Janeiro, RJ', array['Escultura'], now() - interval '7 days'),

  ('Sombra Clara', 'fotografo',
   array['fotografa','fotografo','fotografia','foto','fotos','moda','still'],
   'Moda · Still',
   'Fotografia de moda e still, com composições limpas e uma paleta de cor bem definida.',
   'placeholder', 23, true, 4.8, 22, 'Brasília, DF', array['Moda','Still'], now() - interval '22 days'),

  ('Quadro Vivo', 'fotografo',
   array['fotografo','fotografa','fotografia','foto','fotos','evento','retrato'],
   'Evento · Retrato',
   'Cobertura de eventos e retrato corporativo, com entrega rápida e tratamento discreto de cor.',
   'placeholder', 24, false, 4.6, 13, 'Goiânia, GO', array['Evento','Retrato'], now() - interval '16 days');
