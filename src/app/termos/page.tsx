import type { Metadata } from 'next';
import Link from 'next/link';

import { PageShell } from '../_home/PageShell';
import { EyesShowcase } from '../_home/EyesShowcase';

export const metadata: Metadata = {
  title: 'Termos de Uso — Doopla',
  description: 'Termos de Uso e Condições da Doopla Agenciamento de Profissionais LTDA.',
};

const UPDATED = 'novembro de 2026';

export default function TermosPage() {
  return (
    <PageShell>
      <section className="legal-hero">
        <div className="two-col">
          <div>
            <span className="eyebrow">Legal</span>
            <h1>Termos de Uso</h1>
            <div className="updated">Última atualização: {UPDATED}</div>
            <div className="intro">
              <p>
                Estes são os Termos de Uso e Condições da <strong>DOOPLA AGENCIAMENTO DE PROFISSIONAIS LTDA</strong>{' '}
                (&ldquo;DOOPLA&rdquo;).
              </p>
              <p>
                Ao se cadastrar e utilizar a plataforma, você manifesta seu aceite expresso a estes Termos e declara
                ter lido e estar plenamente ciente das disposições estipuladas na nossa{' '}
                <Link href="/privacidade">Política de Privacidade</Link>, parte integrante e inseparável deste
                instrumento.
              </p>
            </div>
          </div>
          <EyesShowcase variant="plain" />
        </div>
      </section>

      <section className="legal-content">
        <div className="container">
          <div className="legal-body">
            <h2>Seção I — Definições</h2>
            <p>
              <strong>i. ASSINATURA:</strong> contraprestação periódica, mensal ou anual, conforme o plano ofertado,
              paga pelo <strong>USUÁRIO PROFISSIONAL</strong> à <strong>DOOPLA</strong> pelo licenciamento temporário,
              revogável, intransferível e não exclusivo de uso da plataforma em formato <em>Software as a Service</em>{' '}
              (SaaS). Ela abrange o acesso à rede de <em>matchmaking</em> e às ferramentas de Inteligência Artificial.
              Os valores, as formas de pagamento e as regras de reajuste são informados no momento da contratação e
              ficam disponíveis no painel de controle da conta. A Assinatura não se confunde com os honorários dos
              serviços ajustados diretamente entre o <strong>USUÁRIO PROFISSIONAL</strong> e o{' '}
              <strong>USUÁRIO CONTRATANTE</strong>.
            </p>
            <p>
              <strong>ii. BRIEFING:</strong> conjunto de informações, requisitos, diretrizes e prompts fornecidos pelo{' '}
              <strong>USUÁRIO CONTRATANTE</strong> por meio da plataforma, descrevendo suas necessidades, o escopo, os
              objetivos, os prazos, o orçamento e demais condições desejadas para determinado serviço artístico ou
              profissional. Esse conjunto é utilizado pelas ferramentas de Matchmaking e de Formulação Assistida De
              Propostas para cruzamento com as habilidades dos <strong>USUÁRIOS PROFISSIONAIS</strong>.
            </p>
            <p>
              <strong>iii. CONTEÚDO DO USUÁRIO:</strong> toda e qualquer informação, texto, imagem, vídeo, áudio,
              portfólio, briefing, avaliação, mensagem ou dado pessoal inserido, publicado ou transmitido pelo{' '}
              <strong>USUÁRIO</strong> na plataforma.
            </p>
            <p>
              <strong>iv. CONTROLADOR:</strong> pessoa natural ou jurídica a quem competem as decisões referentes ao
              tratamento de dados pessoais, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
            </p>
            <p>
              <strong>v. CROSS-SELLING:</strong> recomendação cruzada de serviços, por meio da qual a plataforma
              sugere a um mesmo <strong>USUÁRIO CONTRATANTE</strong> artistas ou profissionais complementares,
              condicionada à ativação prévia, expressa e opcional dessa funcionalidade pelo{' '}
              <strong>USUÁRIO PROFISSIONAL</strong> correspondente.
            </p>
            <p>
              <strong>vi. FORMULAÇÃO ASSISTIDA DE PROPOSTAS:</strong> camada de atuação da Inteligência Artificial
              que, em silos de dados isolados e utilizando exclusivamente as informações, portfólios e diretrizes
              inseridos pelo próprio <strong>USUÁRIO PROFISSIONAL</strong>, gera minutas preliminares de propostas de
              prestação de serviços, sujeitas à revisão e ao aceite expresso e manual do{' '}
              <strong>USUÁRIO PROFISSIONAL</strong>.
            </p>
            <p>
              <strong>vii. INTELIGÊNCIA ARTIFICIAL (IA):</strong> conjunto de ferramentas e algoritmos integrados à
              plataforma, de titularidade da <strong>DOOPLA</strong>, que atua exclusivamente como instrumento de
              automação, cruzamento de dados e mensageria, sem autonomia decisória, volitiva ou de representação, não
              podendo aprovar, recusar, negociar ou firmar contratos em nome de qualquer <strong>USUÁRIO</strong> sem
              aprovação prévia e específica deste.
            </p>
            <p>
              <strong>viii. MATCHMAKING:</strong> funcionalidade da plataforma, baseada em Inteligência Artificial,
              que cruza as necessidades dos <strong>USUÁRIOS CONTRATANTES</strong> com as habilidades e informações
              cadastradas pelos <strong>USUÁRIOS PROFISSIONAIS</strong>, com o objetivo de facilitar a conexão entre
              eles, sem que isso configure intermediação financeira ou representação.
            </p>
            <p>
              <strong>ix. MODERAÇÃO DE CONTEÚDO:</strong> conjunto de procedimentos técnicos, automatizados ou
              humanos, adotados pela <strong>DOOPLA</strong> para analisar, restringir, ocultar, suspender, remover ou
              restabelecer Conteúdo Do Usuário, bem como suspender ou encerrar contas, em caso de violação a estes
              Termos, a direitos de terceiros ou à legislação vigente.
            </p>
            <p>
              <strong>x. OPT-IN:</strong> manifestação de vontade livre, específica, expressa e opcional do{' '}
              <strong>USUÁRIO</strong>, realizada por meio do painel de configurações da plataforma, para ativar
              determinada funcionalidade, que permanecerá desativada até a sua realização.
            </p>
            <p>
              <strong>xi. USUÁRIO:</strong> designação coletiva e indistinta do <strong>USUÁRIO PROFISSIONAL</strong>{' '}
              e do <strong>USUÁRIO CONTRATANTE</strong>, pessoas físicas ou jurídicas que se cadastram e utilizam a
              plataforma, mediante aceite destes Termos de Uso e Condições.
            </p>
            <p>
              <strong>xii. USUÁRIO CONTRATANTE:</strong> pessoa física ou jurídica que utiliza a plataforma para
              buscar, receber propostas e contratar, diretamente com o <strong>USUÁRIO PROFISSIONAL</strong>, serviços
              artísticos ou profissionais.
            </p>
            <p>
              <strong>xiii. USUÁRIO PROFISSIONAL:</strong> artista ou profissional licenciado para uso da plataforma
              da <strong>DOOPLA</strong> em formato <em>Software as a Service</em> (SaaS), mediante assinatura, para
              divulgar seu portfólio, participar da rede de <em>matchmaking</em>, utilizar as ferramentas de
              Inteligência Artificial e oferecer seus próprios serviços independentes aos{' '}
              <strong>USUÁRIOS CONTRATANTES</strong>.
            </p>

            <h2>Seção II — Objeto e natureza da plataforma</h2>
            <p>
              <strong>1.1.</strong> Os presentes Termos têm por objeto o licenciamento de uso de software, em formato{' '}
              <em>Software as a Service</em> (SaaS), concedido pela <strong>DOOPLA AGENCIAMENTO DE PROFISSIONAIS
              LTDA</strong> (doravante denominada simplesmente como &ldquo;<strong>DOOPLA</strong>&rdquo;) em favor do
              usuário artista ou profissional (doravante denominado simplesmente como &ldquo;
              <strong>USUÁRIO PROFISSIONAL</strong>&rdquo;) para o acesso à plataforma, à rede de{' '}
              <em>matchmaking</em> e ao uso de ferramentas de Inteligência Artificial para gestão e elaboração de
              propostas de seus serviços.
            </p>
            <p>
              <strong>1.2.</strong> Além disso, os presentes Termos também têm por objeto o licenciamento de uso de
              software, a disponibilização de acesso, ferramentas de busca e infraestrutura da rede para o{' '}
              <strong>USUÁRIO CONTRATANTE</strong>.
            </p>
            <p>
              <strong>1.3.</strong> A licença e o acesso concedidos são em caráter oneroso para o{' '}
              <strong>USUÁRIO PROFISSIONAL</strong> e gratuito para o <strong>USUÁRIO CONTRATANTE</strong>.
            </p>
            <p>
              <strong>1.4.</strong> Em qualquer caso, a licença e o acesso concedidos são em caráter temporário,
              revogável, intransferível e não exclusivo.
            </p>
            <p>
              <strong>1.5.</strong> A plataforma atua exclusivamente como uma facilitadora tecnológica. A Inteligência
              Artificial (IA) integrada ao sistema opera como ferramenta de automação, cruzamento de dados (núncio ou
              mensageira), formulando propostas baseadas nos dados fornecidos pelo próprio{' '}
              <strong>USUÁRIO PROFISSIONAL</strong>. A IA não possui autonomia para fechar negócios, aceitar condições
              ou assinar contratos em nome de nenhum <strong>USUÁRIO</strong>. Toda e qualquer proposta gerada pela
              plataforma dependerá de aceite prévio, expresso e manual do <strong>USUÁRIO PROFISSIONAL</strong> antes
              de ser encaminhada ao <strong>USUÁRIO CONTRATANTE</strong>, o qual, por sua vez, terá total liberdade
              para aceitá-la ou recusá-la.
            </p>
            <p>
              <strong>1.6.</strong> O <strong>USUÁRIO</strong> reconhece e concorda expressamente que a{' '}
              <strong>DOOPLA</strong> não atua como agência de talentos, empregadora, representante comercial,
              corretora ou intermediadora financeira.
            </p>
            <p>
              <strong>1.7.</strong> Os negócios gerados ou facilitados através da plataforma da <strong>DOOPLA</strong>{' '}
              são celebrados diretamente entre o <strong>USUÁRIO PROFISSIONAL</strong> e{' '}
              <strong>USUÁRIO CONTRATANTE</strong>, sempre com aprovação final exclusiva desses{' '}
              <strong>USUÁRIOS</strong>. A <strong>DOOPLA</strong> não é parte dessa relação jurídica, não tem
              poderes para decisões finais sobre negócios em nome de nenhum <strong>USUÁRIO</strong>, assim como não
              assume qualquer responsabilidade sobre a qualidade técnica, pontualidade, cumprimento de obrigações
              fiscais ou legais decorrentes dos serviços ajustados entre as respectivas partes.
            </p>

            <h2>Seção III — Cadastro, conta e segurança</h2>
            <p>
              <strong>2.1.</strong> O uso da plataforma é restrito a pessoas físicas maiores de 18 (dezoito) anos e
              plenamente capazes, bem como a pessoas jurídicas devidamente representadas. Ao aceitar estes Termos, o{' '}
              <strong>USUÁRIO</strong> declara, sob as penas da lei, possuir capacidade jurídica integral para
              observar este instrumento e agir em conformidade com suas disposições.
            </p>
            <p>
              <strong>2.2.</strong> O <strong>USUÁRIO</strong> compromete-se a fornecer informações verdadeiras,
              completas e exatas durante o processo de cadastro, sendo de sua inteira responsabilidade a atualização
              imediata desses dados caso ocorra qualquer alteração. A <strong>DOOPLA</strong> não se responsabiliza
              por prejuízos, perdas ou danos decorrentes da inserção de dados falsos, incompletos ou desatualizados,
              reservando-se ao direito de suspender ou cancelar contas que apresentem irregularidades cadastrais.
            </p>
            <p>
              <strong>2.3.</strong> A conta do <strong>USUÁRIO</strong> é pessoal e intransferível. O{' '}
              <strong>USUÁRIO</strong> é o único e exclusivo responsável por manter o sigilo de seu login e senha, bem
              como por todas as atividades e transações financeiras e operacionais que realizar por meio de sua
              conta. O <strong>USUÁRIO</strong> compromete-se a notificar a <strong>DOOPLA</strong> imediatamente, por
              escrito, caso suspeite ou tenha conhecimento de qualquer uso não autorizado de suas credenciais ou de
              quebra de segurança.
            </p>
            <p>
              <strong>2.3.1.</strong> Em caso de gestão do perfil artístico por agências de talentos ou representantes
              devidamente autorizados (acesso B2B), quando isso estiver habilitado pela plataforma, o{' '}
              <strong>USUÁRIO PROFISSIONAL</strong> permanece solidariamente responsável por todos os atos, inserção
              de dados (portfólios) e propostas aceitas por seus eventuais representantes na plataforma. O
              compartilhamento de acesso com terceiros gestores é feito por conta e risco do{' '}
              <strong>USUÁRIO PROFISSIONAL</strong>.
            </p>

            <h2>Seção IV — Uso da Inteligência Artificial (IA)</h2>
            <p>
              <strong>3.1.</strong> A plataforma disponibiliza ao <strong>USUÁRIO</strong> o uso de ferramentas de
              Inteligência Artificial que operam precipuamente em duas camadas: (i) &ldquo;<em>matchmaking</em>
              &rdquo;, responsável por cruzar as necessidades e dores dos <strong>USUÁRIOS CONTRATANTES</strong> com
              as habilidades cadastradas pelo <strong>USUÁRIO PROFISSIONAL</strong>; e (ii) Formulação Assistida de
              Propostas, na qual a IA atua em silos de dados isolados, utilizando exclusivamente as informações,
              portfólios e diretrizes inseridas pelo próprio <strong>USUÁRIO</strong> para gerar minutas preliminares
              de propostas de prestação de serviços.
            </p>
            <p>
              <strong>3.2.</strong> O <strong>USUÁRIO</strong> declara estar ciente de que a Inteligência Artificial
              atua estritamente como uma ferramenta facilitadora de mensageira, desprovida de qualquer autonomia
              decisória, volitiva ou de representação. A IA não está autorizada e não possui capacidade sistêmica
              para aprovar, recusar, negociar ou firmar contratos em nome do <strong>USUÁRIO</strong> de forma
              independente.
            </p>
            <p>
              <strong>3.3.</strong> Nenhuma proposta gerada pela IA será enviada ao <strong>USUÁRIO CONTRATANTE</strong>{' '}
              sem a intervenção humana. É obrigação exclusiva e indelegável do <strong>USUÁRIO PROFISSIONAL</strong>{' '}
              ler, revisar, editar (se necessário) e dar o aceite prévio e expresso em cada proposta comercial gerada
              pela ferramenta antes de seu efetivo envio ou formalização. Ao clicar em enviar, aprovar, contratar ou
              pagar, o <strong>USUÁRIO</strong> assume total e irrestrita responsabilidade pelos termos, preços e
              prazos ali contidos.
            </p>
            <p>
              <strong>3.4.</strong> Para garantir a confidencialidade e a privacidade, a IA é treinada e opera em
              &ldquo;silos de dados&rdquo; segregados. Os dados, históricos e portfólios de um{' '}
              <strong>USUÁRIO PROFISSIONAL</strong> não serão utilizados para gerar propostas ou treinar a IA em
              benefício de terceiros concorrentes na plataforma. A recomendação cruzada de serviços (
              <em>cross-selling</em>) de artistas complementares para um mesmo <strong>USUÁRIO CONTRATANTE</strong>{' '}
              apenas ocorrerá caso o <strong>USUÁRIO PROFISSIONAL</strong> ative, de forma expressa e opcional (&ldquo;
              <em>opt-in</em>&rdquo;), essa funcionalidade em seu painel de configurações.
            </p>
            <p>
              <strong>3.5.</strong> O <strong>USUÁRIO</strong> declara ciência de que determinadas interações,
              recomendações de <em>matchmaking</em> e minutas preliminares de propostas disponíveis na plataforma são
              geradas ou assistidas por sistemas de Inteligência Artificial. Em atendimento às boas práticas
              internacionais de governança e transparência de IA, a <strong>DOOPLA</strong> poderá exibir avisos
              visuais, sinalizações e marcações técnicas (metadados ou rótulos) indicando que determinado conteúdo ou
              interação foi gerado por Inteligência Artificial, comprometendo-se o <strong>USUÁRIO</strong> a não
              remover, ocultar ou adulterar tais identificações.
            </p>
            <p>
              <strong>3.6.</strong> O <strong>USUÁRIO</strong> reconhece que a Inteligência Artificial opera com base
              em modelos probabilísticos e estatísticos, podendo gerar resultados imprecisos, incompletos,
              desatualizados ou inconsistentes (&ldquo;alucinações&rdquo;). Os conteúdos gerados pela IA possuem
              caráter meramente auxiliar e não constituem aconselhamento jurídico, contábil, financeiro ou comercial.
              Compete exclusivamente ao <strong>USUÁRIO</strong> verificar a exatidão e adequação de todos os dados,
              valores, prazos e condições gerados pela ferramenta antes de aprovar, enviar ou aceitar qualquer
              proposta.
            </p>
            <p>
              <strong>3.7.</strong> A Inteligência Artificial da plataforma destina-se exclusivamente à facilitação
              comercial e criativa entre <strong>USUÁRIOS PROFISSIONAIS</strong> independentes e{' '}
              <strong>USUÁRIOS CONTRATANTES</strong>. É terminantemente vedado a qualquer <strong>USUÁRIO</strong>{' '}
              utilizar a plataforma ou os resultados (<em>outputs</em>) gerados pela IA para finalidades
              classificadas como de &ldquo;Alto Risco&rdquo; por legislações aplicáveis (a exemplo do Anexo III do{' '}
              <em>EU AI Act</em> Regulação 2024/1689), incluindo, sem limitação: (i) processos formais de
              recrutamento, triagem de currículos, seleção ou avaliação trabalhista de empregados; (ii) avaliação de
              crédito ou solvência; (iii) diagnósticos médicos ou prestação de serviços essenciais; ou (iv) tomada de
              decisões exclusivamente automatizadas que produzam efeitos jurídicos ou igualmente significativos sem
              supervisão humana efetiva.
            </p>

            <h2>Seção V — Modelo de remuneração e transações financeiras</h2>
            <p>
              <strong>4.1.</strong> Pelo licenciamento de uso do software, infraestrutura de IA e funcionalidades da
              plataforma, o <strong>USUÁRIO PROFISSIONAL</strong> pagará à <strong>DOOPLA</strong> uma assinatura
              periódica (mensal ou anual, conforme o plano disponível ofertado), cujos valores, formas de pagamento e
              regras de reajuste estarão detalhados no momento da contratação e disponíveis no painel de controle da
              conta.
            </p>
            <p>
              <strong>4.2.</strong> O cadastro e a utilização da plataforma pelo <strong>USUÁRIO CONTRATANTE</strong>{' '}
              para a busca de profissionais e o recebimento de propostas ocorrem de forma gratuita (salvo a
              existência de serviços premium específicos eventualmente ofertados), sem prejuízo da obrigação deste de
              pagar integralmente os honorários dos serviços acordados diretamente junto ao{' '}
              <strong>USUÁRIO PROFISSIONAL</strong>.
            </p>
            <p>
              <strong>4.3.</strong> A plataforma não atua como representante ou intermediadora financeira de
              negócios. Portanto, a <strong>DOOPLA</strong> não cobra, não retém e não desconta qualquer percentual,
              comissão ou taxa de corretagem sobre o valor dos serviços artísticos negociados e fechados entre o{' '}
              <strong>USUÁRIO PROFISSIONAL</strong> e o <strong>USUÁRIO CONTRATANTE</strong>.
            </p>
            <p>
              <strong>4.4.</strong> Pagamentos realizados pelo <strong>USUÁRIO CONTRATANTE</strong> ao{' '}
              <strong>USUÁRIO PROFISSIONAL</strong> poderão ser processados através de integração tecnológica (API)
              com processadoras de pagamento terceirizadas e independentes (<em>gateways</em>). Nenhum valor nesse
              fluxo transita pelas contas bancárias da <strong>DOOPLA</strong>.
            </p>
            <p>
              <strong>4.5.</strong> O <strong>USUÁRIO PROFISSIONAL</strong> atua de forma autônoma e é o único
              responsável por emitir as respectivas notas fiscais aos clientes finais, bem como por recolher todos os
              impostos devidos sobre a prestação de seus serviços. A <strong>DOOPLA</strong> não se responsabiliza,
              em nenhuma hipótese, por inadimplências, disputas comerciais, cancelamentos ou estornos ocorridos entre
              o <strong>USUÁRIO PROFISSIONAL</strong> e <strong>USUÁRIO CONTRATANTE</strong>.
            </p>
            <p>
              <strong>4.6.</strong> Em estrito cumprimento à proteção de dados e padrões de segurança, a{' '}
              <strong>DOOPLA</strong> utiliza a modalidade de <em>checkout</em> transparente e tokenização. A
              plataforma não armazena, em seus próprios bancos de dados, o Número de Cartão de Crédito (PAN) ou o
              Código de Segurança (CVV) do <strong>USUÁRIO</strong>.
            </p>

            <h2>Seção VI — Obrigações e responsabilidades dos usuários</h2>
            <p>
              <strong>5.1.</strong> O <strong>USUÁRIO PROFISSIONAL</strong> reconhece que é o único e exclusivo
              responsável pela qualidade, pontualidade, segurança e legalidade dos serviços prestados aos{' '}
              <strong>USUÁRIOS CONTRATANTES</strong>. A <strong>DOOPLA</strong> não fornece garantias quanto aos
              resultados ou à satisfação dos clientes finais em relação aos serviços do{' '}
              <strong>USUÁRIO PROFISSIONAL</strong>.
            </p>
            <p>
              <strong>5.2.</strong> O <strong>USUÁRIO CONTRATANTE</strong> compromete-se a interagir com os
              profissionais de forma ética, fornecendo informações claras e precisas sobre suas demandas (
              <em>briefings</em>), honrando pontualmente os pagamentos acordados e abstendo-se de utilizar a
              plataforma para fins ilícitos, discriminatórios, fraudulentos ou para assediar terceiros.
            </p>
            <p>
              <strong>5.3.</strong> Ao inserir textos, imagens, vídeos, áudios, dados de contato ou quaisquer outras
              informações em seu portfólio na plataforma — inclusive para fins de parametrização do seu próprio
              agente de IA pessoal e personalizado —, o <strong>USUÁRIO</strong> declara e garante que: a) é o
              legítimo titular dos direitos autorais ou de propriedade intelectual sobre o material de portfólio que
              fizer upload, ou possui as devidas licenças e autorizações legais para utilizá-lo; b) obteve o
              consentimento prévio e expresso (ou possui outra base legal válida, nos termos da Lei Geral de Proteção
              de Dados - Lei nº 13.709/2018) de todo e qualquer terceiro cujos dados pessoais estejam presentes no
              conteúdo inserido na plataforma.
            </p>
            <p>
              <strong>5.4.</strong> O <strong>USUÁRIO PROFISSIONAL</strong> compromete-se a defender e manter indene a{' '}
              <strong>DOOPLA</strong> de toda e qualquer reclamação, autuação administrativa ou ação judicial movida
              por seus clientes finais ou terceiros, decorrentes de: a) falhas, vícios, quebras de contrato ou danos
              ocorridos na relação direta entre <strong>USUÁRIO PROFISSIONAL</strong> e{' '}
              <strong>USUÁRIO CONTRATANTE</strong>; b) violação de direitos autorais, propriedade intelectual ou de
              imagem de terceiros; c) uso indevido ou vazamento de dados pessoais, ou violação de direitos de
              titulares, contidos no portfólio, nos <em>briefings</em> ou no banco de dados administrado diretamente
              pelo <strong>USUÁRIO</strong>.
            </p>
            <p>
              <strong>5.5.</strong> Caso a <strong>DOOPLA</strong> seja acionada judicial ou administrativamente por
              qualquer fato cuja responsabilidade seja do <strong>USUÁRIO</strong> nos termos desta Seção, o{' '}
              <strong>USUÁRIO</strong> causador do dano obriga-se a requerer a imediata exclusão da plataforma do
              polo passivo do processo, bem como a arcar integralmente com eventuais custas processuais, honorários
              advocatícios, multas e eventuais indenizações a que a plataforma venha a ser condenada.
            </p>
            <p>
              <strong>5.6.</strong> É terminantemente vedado ao <strong>USUÁRIO</strong> inserir, publicar ou
              transmitir na plataforma qualquer Conteúdo Do Usuário que: a) configure crime, ilícito civil ou
              violação à legislação vigente; b) promova discurso de ódio, discriminação, assédio, violência, fraude
              ou exploração de qualquer natureza; c) envolva a criação ou manutenção de contas falsas, inautênticas
              ou que induzam terceiros a erro sobre a identidade ou qualificação do <strong>USUÁRIO</strong>; d)
              contenha material protegido por direitos autorais, propriedade industrial, direito de imagem ou dados
              pessoais de terceiros sem a devida autorização ou base legal válida; ou e) comprometa a segurança, a
              integridade técnica ou a finalidade profissional legítima da plataforma.
            </p>
            <p>
              <strong>5.7.</strong> A <strong>DOOPLA</strong> adota política de tolerância zero contra conteúdos que
              envolvam exploração ou abuso sexual de menores, apologia ao crime, discurso de ódio, discriminação ou
              divulgação não autorizada de cenas de nudez ou atos sexuais de caráter privado. A <strong>DOOPLA</strong>{' '}
              reserva-se ao direito de, a seu exclusivo critério técnico, restringir a visibilidade, suspender,
              ocultar ou remover conteúdos que contenham nudez explícita, violência gráfica ou temas sensíveis que
              violem a legislação vigente ou as políticas de uso aceitável de seus provedores de infraestrutura em
              nuvem, sem que tal medida configure direito a indenização ao <strong>USUÁRIO</strong> que realizou o
              upload desse conteúdo.
            </p>
            <p>
              <strong>5.8.</strong> É estritamente proibido a qualquer <strong>USUÁRIO</strong> utilizar as
              ferramentas de Inteligência Artificial da <strong>DOOPLA</strong> para: a) promover ou incentivar
              discriminação ilícita, preconceito ou exclusão baseada em origem racial ou étnica, gênero, orientação
              sexual, convicção religiosa, opinião política, filiação sindical, deficiência ou condição de saúde; b)
              realizar classificação social (<em>social scoring</em>), manipulação enganosa ou subliminar, ou
              exploração de vulnerabilidades de terceiros; c) tentar inferir, extrair ou categorizar dados pessoais
              sensíveis ou características biométricas de outros <strong>USUÁRIOS</strong> sem base legal válida e
              fora do escopo estritamente permitido pela plataforma.
            </p>

            <h2>Seção VII — Propriedade intelectual</h2>
            <p>
              <strong>6.1.</strong> Todos os direitos de propriedade intelectual relativos à plataforma, incluindo,
              mas não se limitando a código-fonte, interfaces, identidade visual, logomarcas, design, bancos de
              dados, algoritmos de <em>matchmaking</em>, arquitetura de Inteligência Artificial e prompts estruturais,
              são de propriedade exclusiva e irrestrita da <strong>DOOPLA</strong>. O uso da plataforma pelo{' '}
              <strong>USUÁRIO</strong> não lhe confere qualquer direito de propriedade sobre as tecnologias
              disponibilizadas.
            </p>
            <p>
              <strong>6.2.</strong> É terminantemente proibido ao <strong>USUÁRIO</strong>, sob pena de rescisão
              imediata, banimento e responsabilização civil e criminal: a) realizar engenharia reversa,
              descompilação, desmontagem ou qualquer tentativa de extrair o código-fonte ou a lógica algorítmica da
              plataforma; b) utilizar robôs e qualquer método de extração automatizada de dados (<em>data
              scraping</em>) do sistema; c) copiar, modificar, distribuir, vender ou licenciar qualquer parte do
              software ou da Inteligência Artificial da <strong>DOOPLA</strong>; d) inserir comandos maliciosos,
              instruções ocultas ou técnicas de manipulação (tais como <em>prompt injection</em> ou <em>jailbreak</em>
              ) com o objetivo de burlar as travas de segurança e de moderação da plataforma, induzir a Inteligência
              Artificial a gerar conteúdos ilícitos ou violadores de direitos de terceiros, ou tentar extrair
              instruções internas do sistema (<em>system prompts</em>), parâmetros técnicos ou dados de silos
              pertencentes a outros <strong>USUÁRIOS</strong>.
            </p>
            <p>
              <strong>6.3.</strong> O <strong>USUÁRIO</strong> retém todos os direitos autorais e de propriedade
              sobre os conteúdos verdadeiramente originais (textos, imagens, áudios, vídeos e portfólios) que inserir
              ativamente na plataforma.
            </p>
            <p>
              <strong>6.4.</strong> Ao inserir seu conteúdo e portfólio na plataforma, o <strong>USUÁRIO</strong>{' '}
              concede à <strong>DOOPLA</strong> uma licença global, não exclusiva, gratuita e revogável (enquanto a
              conta do <strong>USUÁRIO</strong> estiver ativa) estritamente para hospedar, processar e utilizar tais
              dados com a finalidade exclusiva de alimentar e treinar o <em>matchmaking</em> de propostas de serviços
              e a própria execução dos serviços da <strong>DOOPLA</strong> dentro de sua plataforma autoral. O
              conteúdo do <strong>USUÁRIO</strong> não será utilizado para treinar modelos de IA abertos, modelos de
              terceiros.
            </p>

            <h2>Seção VIII — Disponibilidade do sistema e limitação de responsabilidades</h2>
            <p>
              <strong>7.1.</strong> A plataforma, a Inteligência Artificial e todas as suas funcionalidades são
              fornecidas &ldquo;no estado em que se encontram&rdquo; e &ldquo;conforme a disponibilidade&rdquo;. A{' '}
              <strong>DOOPLA</strong> empenhará seus melhores esforços comerciais e técnicos para manter o sistema
              acessível, mas não garante que o software será livre de erros e falhas (<em>bugs</em>). Se
              identificados esses eventos, a <strong>DOOPLA</strong> trabalhará ativamente para remediá-los. Os{' '}
              <strong>USUÁRIOS</strong> são encorajados a denunciar esses eventos ao conhecimento da{' '}
              <strong>DOOPLA</strong>, por meio dos mesmos canais oficiais informados na Política de Privacidade,
              para que as medidas cabíveis possam ser aplicadas com maior eficiência.
            </p>
            <p>
              <strong>7.2.</strong> A <strong>DOOPLA</strong> reserva-se ao direito de suspender, total ou
              parcialmente, o acesso à plataforma para manutenções programadas, atualizações de segurança ou
              correções emergenciais, envidando esforços para comunicar o <strong>USUÁRIO</strong> com razoável
              antecedência, sempre que possível. Tais interrupções não gerarão direito a descontos na assinatura ou a
              qualquer tipo de indenização.
            </p>
            <p>
              <strong>7.3.</strong> Em nenhuma hipótese a <strong>DOOPLA</strong> será responsabilizada por lucros
              cessantes, perda de receita, perda de oportunidade de negócios, ou danos indiretos sofridos pelo{' '}
              <strong>USUÁRIO</strong>, seja por falhas na IA, interrupções do sistema, não fechamento de propostas,
              ou pelo descumprimento de obrigações de terceiros. A plataforma não assume responsabilidade sobre
              resultados, como volume mínimo de clientes, negócios ou resultados financeiros.
            </p>
            <p>
              <strong>7.4.</strong> Na extensão máxima permitida pela legislação aplicável, caso a{' '}
              <strong>DOOPLA</strong> venha a ser condenada ao pagamento de qualquer indenização ao{' '}
              <strong>USUÁRIO</strong> decorrente de falhas comprovadas na prestação do serviço, a responsabilidade
              total e agregada da plataforma estará estritamente limitada ao valor equivalente à soma das assinaturas
              mensais efetivamente pagas pelo <strong>USUÁRIO</strong> à <strong>DOOPLA</strong> nos 12 (doze) meses
              anteriores ao evento que gerou o dano.
            </p>
            <p>
              <strong>7.5.</strong> A <strong>DOOPLA</strong> atua exclusivamente como provedora de infraestrutura
              tecnológica (SaaS) sem interferência editorial. O <strong>USUÁRIO</strong> assume a responsabilidade
              por todo Conteúdo Do Usuário que publica na plataforma. A eventual adoção de medidas de moderação
              reativa ou preventiva pela <strong>DOOPLA</strong> não implica assunção de responsabilidade editorial.
            </p>

            <h2>Seção IX — Proteção de dados pessoais e privacidade</h2>
            <p>
              <strong>8.1.</strong> A coleta, o armazenamento, o uso, o compartilhamento e a proteção dos dados
              pessoais do <strong>USUÁRIO</strong> pela <strong>DOOPLA</strong> são regidos de modo aprofundado por
              documento próprio e autônomo (<Link href="/privacidade">Política de Privacidade</Link>), o qual
              constitui parte integrante e inseparável destes Termos. Em caso de eventual divergência ou
              identificação de desatualização no conteúdo entre ambos os documentos, no que se refere à privacidade e
              proteção de dados, prevalece o disposto na Política de Privacidade.
            </p>
            <p>
              <strong>8.2.</strong> Ao se cadastrar e utilizar nossa plataforma, o <strong>USUÁRIO</strong> manifesta
              seu aceite expresso aos presentes Termos de Uso e Condições, e declara ter lido e estar plenamente
              ciente das disposições estipuladas na Política de Privacidade.
            </p>
            <p>
              <strong>8.3.</strong> Para a prestação dos serviços e o correto funcionamento da plataforma da{' '}
              <strong>DOOPLA</strong>, o <strong>USUÁRIO</strong> declara ciência de que seus dados pessoais poderão
              ser objeto de transferência internacional para armazenamento em servidores em nuvem de parceiros da{' '}
              <strong>DOOPLA</strong> localizados fora do Brasil.
            </p>
            <p>
              <strong>8.4.</strong> Caso o <strong>USUÁRIO</strong> disponibilize ativamente dados pessoais sensíveis
              em seu perfil, portfólio ou <em>briefing</em>, o <strong>USUÁRIO</strong> neste ato também fornece o
              seu consentimento específico para o tratamento de tais dados pela equipe e pelos algoritmos da{' '}
              <strong>DOOPLA</strong>, exclusivamente para fins de <em>matchmaking</em> e execução dos serviços da
              plataforma.
            </p>
            <p>
              <strong>8.5.</strong> Consequentemente, o <strong>USUÁRIO</strong> declara ciência de que seus dados
              pessoais sensíveis também poderão ser objeto de transferência internacional para armazenamento em
              servidores em nuvem de parceiros da <strong>DOOPLA</strong> localizados fora do Brasil.
            </p>
            <p>
              <strong>8.5.1.</strong> Considerando que a plataforma é operada a partir do Brasil em estrita
              conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD) e que a União
              Europeia reconhece o Brasil como jurisdição detentora de nível adequado de proteção de dados pessoais,
              nos termos do Regulamento (UE) 2016/679 (GDPR), o <strong>USUÁRIO</strong> eventualmente localizado no
              Espaço Econômico Europeu (EEE) declara ciência de que o tratamento e o fluxo internacional de seus
              dados pessoais para a <strong>DOOPLA</strong> no Brasil ocorrem de maneira lícita e regular sob o
              regime da legislação brasileira e da decisão de adequação vigente.
            </p>
            <p>
              <strong>8.5.2.</strong> A <strong>DOOPLA</strong> não comercializa dados pessoais de seus{' '}
              <strong>USUÁRIOS</strong> para terceiros, e assegura canais transparentes para o exercício de direitos
              de titulares, conforme descrito na Política de Privacidade.
            </p>
            <p>
              <strong>8.6.</strong> Em relação aos dados pessoais de <strong>USUÁRIOS CONTRATANTES</strong> ou de
              terceiros aos quais o <strong>USUÁRIO PROFISSIONAL</strong> venha a ter acesso por meio da rede de{' '}
              <em>matchmaking</em> ou em decorrência da prestação dos seus serviços artísticos, o{' '}
              <strong>USUÁRIO PROFISSIONAL</strong> contratado atuará como controlador independente dos dados
              pessoais de seus clientes finais.
            </p>
            <p>
              <strong>8.7.</strong> O <strong>USUÁRIO PROFISSIONAL</strong> obriga-se expressamente a tratar os dados
              dos clientes finais em estrita observância à Lei Geral de Proteção de Dados Pessoais (Lei nº
              13.709/2018), abstendo-se de utilizá-los para finalidades diversas daquelas estritamente necessárias
              para a prestação do serviço contratado, sendo vedado o compartilhamento, a venda ou o uso para{' '}
              <em>marketing</em> direto sem o consentimento prévio e expresso do respectivo titular. A{' '}
              <strong>DOOPLA</strong> não assume responsabilidade pelo tratamento de dados realizado autonomamente
              pelos <strong>USUÁRIOS</strong> nas suas relações diretas.
            </p>

            <h2>Seção X — Suspensão, rescisão e penalidades</h2>
            <p>
              <strong>9.1.</strong> O <strong>USUÁRIO PROFISSIONAL</strong> poderá solicitar o cancelamento de sua
              assinatura e encerramento de sua conta a qualquer momento, por meio das ferramentas disponíveis no
              painel de controle da plataforma. O cancelamento interromperá cobranças futuras do SaaS, não havendo
              reembolso por períodos já faturados ou utilizados proporcionalmente.
            </p>
            <p>
              <strong>9.2.</strong> A <strong>DOOPLA</strong> reserva-se ao direito de, a seu exclusivo critério e
              independentemente de aviso prévio, suspender temporariamente ou cancelar definitivamente (banir) a
              conta de qualquer <strong>USUÁRIO</strong>, podendo rescindir este contrato de pleno direito, nas
              seguintes hipóteses: a) inadimplência reiterada do pagamento da Assinatura, para o caso de{' '}
              <strong>USUÁRIOS PROFISSIONAIS</strong>; b) ausência injustificada de pagamento de honorários dos{' '}
              <strong>USUÁRIOS PROFISSIONAIS</strong> quando pactuados na plataforma, para o caso de{' '}
              <strong>USUÁRIOS CONTRATANTES</strong>; c) violação grave de qualquer cláusula destes Termos de Uso e
              Condições, da Política de Privacidade ou de leis vigentes; d) inserção de dados falsos, cometimento de
              fraudes ou uso de materiais que violem direitos autorais, dados pessoais ou propriedade intelectual de
              terceiros; e) recebimento de denúncias reiteradas e fundamentadas quanto à qualidade, não
              comparecimento, calote ou conduta inadequada do <strong>USUÁRIO</strong>.
            </p>
            <p>
              <strong>9.2.1.</strong> A <strong>DOOPLA</strong> disponibilizará canal específico, informado na
              Política de Privacidade, para o recebimento de denúncias e notificações extrajudiciais referentes a
              Conteúdo Do Usuário supostamente ilícito, violador destes Termos, contas inautênticas ou tratamento
              irregular de dados pessoais. Diante de ordem judicial, notificação extrajudicial fundamentada ou
              identificação própria de violação manifesta, a <strong>DOOPLA</strong> reserva-se ao direito de, a seu
              exclusivo critério e de forma cautelar, ocultar, suspender, restringir ou remover imediatamente o
              Conteúdo Do Usuário, bem como suspender a conta envolvida, sem necessidade de aviso prévio.
            </p>
            <p>
              <strong>9.2.2.</strong> O <strong>USUÁRIO</strong> cujo conteúdo seja removido ou cuja conta seja
              suspensa em decorrência de Moderação De Conteúdo será informado sobre o motivo da medida — salvo nos
              casos de expressa vedação legal ou determinação judicial em sentido contrário — e poderá apresentar
              contestação fundamentada e enviada por meio do canal oficial de suporte da <strong>DOOPLA</strong>,
              informado na Política de Privacidade, no prazo de 10 (dez) dias corridos, para reavaliação
              administrativa pela plataforma.
            </p>
            <p>
              <strong>9.2.3.</strong> O <strong>USUÁRIO</strong> reconhece e concorda que a remoção cautelar de
              conteúdo ou a suspensão temporária de contas realizada de boa-fé pela <strong>DOOPLA</strong>, no
              exercício de sua autorregulação regulada, dever de cuidado ou atendimento a notificações, não gerará
              direito a qualquer indenização, compensação financeira, lucros cessantes ou restituição de valores
              pagos, ainda que o conteúdo ou a conta venham a ser posteriormente restabelecidos por decisão
              administrativa da própria <strong>DOOPLA</strong> ou por ordem judicial.
            </p>
            <p>
              <strong>9.2.4.</strong> O canal de denúncias deve ser utilizado estritamente de boa-fé para reportar
              violações reais a estes Termos ou à legislação vigente. O uso abusivo ou de má-fé, reiterado, do
              mecanismo de denúncias com o intuito de prejudicar concorrentes, sabotar perfis ou induzir a{' '}
              <strong>DOOPLA</strong> a erro constitui violação grave destes Termos, sujeitando o{' '}
              <strong>USUÁRIO</strong> denunciante à suspensão ou ao banimento definitivo da plataforma, sem prejuízo
              de sua responsabilização civil ou criminal perante a <strong>DOOPLA</strong> e os terceiros
              prejudicados.
            </p>
            <p>
              <strong>9.2.5.</strong> A remoção ou indisponibilização pública de qualquer Conteúdo do Usuário em
              decorrência de moderação não impede a <strong>DOOPLA</strong> de preservar, em ambiente segregado,
              restrito e seguro, cópias do conteúdo moderado e seus respectivos metadados, pelo prazo necessário para
              fins de auditoria interna, exercício regular de direitos em processos judiciais, administrativos ou
              arbitrais, bem como para o atendimento a requisições de autoridades policiais, ministeriais ou
              judiciais competentes, nos termos da legislação vigente.
            </p>
            <p>
              <strong>9.3.</strong> Com a rescisão, o acesso do <strong>USUÁRIO</strong> à plataforma será bloqueado
              e seu perfil deixará de ser exibido na rede. A respectiva Inteligência Artificial parametrizada com
              seus dados será desativada.
            </p>
            <p>
              <strong>9.4.</strong> Em conformidade com o término do tratamento de dados, a <strong>DOOPLA</strong>{' '}
              providenciará a exclusão ou anonimização das bases de dados do <strong>USUÁRIO</strong>.
            </p>
            <p>
              <strong>9.5.</strong> O <strong>USUÁRIO</strong> declara ciência de que a <strong>DOOPLA</strong>{' '}
              reterá, de forma segura e controlada, dados cadastrais, financeiros e registros de acesso (logs)
              específicos para o estrito cumprimento de obrigações legais, regulatórias e fiscais — com destaque para
              o prazo de 6 (seis) meses exigido pelo Marco Civil da Internet (Lei nº 12.965/2014) — bem como para o
              exercício regular de direitos da <strong>DOOPLA</strong> em eventuais processos judiciais,
              administrativos ou arbitrais.
            </p>

            <h2>Seção XI — Disposições finais</h2>
            <p>
              <strong>10.1.</strong> A <strong>DOOPLA</strong> reserva-se ao direito de, a seu exclusivo critério,
              alterar, modificar, atualizar ou remover parcial ou integralmente os presentes Termos de Uso e
              Condições a qualquer momento, visando ao aprimoramento da plataforma ou a adequação a novas
              legislações. O <strong>USUÁRIO</strong> será notificado sobre alterações substanciais por e-mail ou
              aviso no painel de controle com, no mínimo, 15 (quinze) dias corridos de antecedência. O uso continuado
              da plataforma após a entrada em vigor das alterações constituirá concordância irrevogável com os novos
              Termos de Uso e Condições.
            </p>
            <p>
              <strong>10.2.</strong> Caso qualquer disposição destes Termos seja considerada nula, anulável, inválida
              ou inexequível por tribunal ou autoridade competente, tal nulidade não afetará a validade e a eficácia
              das demais disposições, que permanecerão em pleno vigor e efeito.
            </p>
            <p>
              <strong>10.3.</strong> O <strong>USUÁRIO</strong> não poderá ceder, transferir ou sublicenciar seus
              direitos e obrigações previstos nestes Termos de Uso e Condições a terceiros sem a autorização prévia e
              por escrito da <strong>DOOPLA</strong>. A <strong>DOOPLA</strong>, por sua vez, poderá ceder seus
              direitos e obrigações a empresas do mesmo grupo econômico ou em caso de fusão, aquisição ou venda de
              ativos, mediante simples notificação.
            </p>
            <p>
              <strong>10.4.</strong> Salvo se não permitido por uma legislação local e ressalvada a aplicação de
              eventuais normas imperativas de ordem pública, a plataforma da <strong>DOOPLA</strong> pode ser
              disponibilizada em âmbito global a partir do Brasil, de modo que estes Termos de Uso e Condições são
              regidos, interpretados e executados de acordo com as leis da República Federativa do Brasil. As partes
              elegem o foro da Comarca de São Paulo/SP, com expressa renúncia a qualquer outro, por mais privilegiado
              que seja, para dirimir quaisquer dúvidas, controvérsias ou litígios oriundos deste instrumento.
            </p>
            <p>
              <strong>10.4.1.</strong> Sem prejuízo da aplicação prioritária da lei brasileira e sem que isso
              implique renúncia ao foro eleito, a <strong>DOOPLA</strong> compromete-se a manter medidas técnicas,
              administrativas e de governança em privacidade e Inteligência Artificial compatíveis com padrões
              internacionais reconhecidos — incluindo o nível essencial de equivalência reconhecido pela União
              Europeia e de qualquer outro país ou organismo internacional também reconhecido em decisão de adequação
              da Agência Nacional de Proteção de Dados (ANPD).
            </p>

            <p className="legal-signature">
              Versão de novembro de 2026.
              <br />
              Todos os direitos reservados.
            </p>

            <h2>Contato</h2>
            <p>
              Dúvidas relacionadas a estes Termos podem ser enviadas para{' '}
              <a href="mailto:contato@doopla.pro">contato@doopla.pro</a>.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
