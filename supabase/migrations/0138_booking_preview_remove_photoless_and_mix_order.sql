-- Doopla — Beta "Busca, perfis e booking": dois achados da fundadora
-- em sequência sobre o catálogo de /encontrar.
--
-- 1) "tira o card que não tem foto, não quero ele sem foto" — "Traço
--    Fino" reaproveitava a foto de "Canto Leste" (pedido explícito
--    dela mais cedo nesta mesma data: "use ela no traço fino, é só
--    pra simular"); depois ela não gostou de ver as duas iguais lado
--    a lado ("tire as imagens duplicadas") e pediu pra tirar a foto —
--    o que deixou esse card com ícone de placeholder, que ela também
--    não quis manter. Com as 19 fotos novas (migration 0137), os
--    outros 23 perfis já têm foto própria, então remover o perfil
--    inteiro é mais simples e honesto do que inventar uma foto nova.
--
-- 2) "coloque os últimos cards na frente, quero um mix, estão todos
--    meio parecidos nas fotos" — os 5 perfis originais (migration
--    0133) são todos num tom parecido (clube escuro/noturno) e, por
--    terem display_order 1-5, apareciam todos juntos no topo da
--    grade — exatamente o "meio parecidos" que ela notou. Os 19
--    perfis novos (migration 0137) têm fotos bem mais variadas
--    (estúdio claro, fundo colorido, luz do dia). Reordena intercalando
--    os 4 originais que sobram (depois da remoção acima) a cada ~5
--    posições entre os novos, em vez de deixá-los todos consecutivos
--    no início — "os últimos cards" (os mais novos) passam a dominar
--    o começo da grade, e nenhum grupo visualmente parecido fica
--    agrupado.

delete from public.booking_preview_profiles where name = 'Traço Fino';

update public.booking_preview_profiles set display_order = 1  where name = 'Cabine Vermelha';
update public.booking_preview_profiles set display_order = 2  where name = 'Luz de Âmbar';
update public.booking_preview_profiles set display_order = 3  where name = 'Setor Noturno';
update public.booking_preview_profiles set display_order = 4  where name = 'Voz de Vidro';
update public.booking_preview_profiles set display_order = 5  where name = 'Sala 04';
update public.booking_preview_profiles set display_order = 6  where name = 'Corda Solta';
update public.booking_preview_profiles set display_order = 7  where name = 'Sopro Azul';
update public.booking_preview_profiles set display_order = 8  where name = 'Estúdio Aberto';
update public.booking_preview_profiles set display_order = 9  where name = 'Riff Solto';
update public.booking_preview_profiles set display_order = 10 where name = 'Pulso Baixo';
update public.booking_preview_profiles set display_order = 11 where name = 'Luz Cruzada';
update public.booking_preview_profiles set display_order = 12 where name = 'Grão Fino';
update public.booking_preview_profiles set display_order = 13 where name = 'Alfaiataria Solta';
update public.booking_preview_profiles set display_order = 14 where name = 'Tela Aberta';
update public.booking_preview_profiles set display_order = 15 where name = 'Luz Aberta';
update public.booking_preview_profiles set display_order = 16 where name = 'Caimento Certo';
update public.booking_preview_profiles set display_order = 17 where name = 'Linha Mestra';
update public.booking_preview_profiles set display_order = 18 where name = 'Gesto Cru';
update public.booking_preview_profiles set display_order = 19 where name = 'Direção Aberta';
update public.booking_preview_profiles set display_order = 20 where name = 'Canto Leste';
update public.booking_preview_profiles set display_order = 21 where name = 'Forma Solta';
update public.booking_preview_profiles set display_order = 22 where name = 'Sombra Clara';
update public.booking_preview_profiles set display_order = 23 where name = 'Quadro Vivo';
