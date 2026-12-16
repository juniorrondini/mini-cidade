# O formato dos vídeos de simulação social (estilo Mini Sociedade)

Análise de 44 vídeos longos do canal @MiniSociedade (12 a 15 min cada), de 9 roteiros completos (tsunami, celular, meteoro, água, data da morte, vampiro, imortal, IA que descobre a simulação, Brasil em 5 países) e de quadros de 12 vídeos. Use isto para **projetar o cartucho** (o que ele precisa gerar sozinho) e para **escrever o roteiro** (ver `roteiro.md`). Copie o formato, nunca os textos: os nomes, as frases e as histórias saem da sua simulação.

## 1. A regra de ouro: uma pergunta com resposta em número

Todo vídeo é um experimento com uma pergunta fechada, feita no título e respondida no fim:
- "Quantos sobreviveram com 10 anos de aviso?" → **47%** (sem aviso: 2%)
- "Qual cidade é mais feliz, sem celular ou com?" → **6,7 contra 6,5**
- "A cidade sobreviveria ao primeiro vampiro?" → **venceu em 7 de 10**
- "Saber a data da morte deixa a cidade mais feliz?" → **6,34 nas duas**

Antes de escrever código, defina: **a pergunta**, **o número manchete** (`manchete` do cartucho) e **com o que comparar** (cidade gêmea).

## 2. Os seis formatos do canal

| formato | exemplos do canal (visualizações) | como fazer aqui |
|---|---|---|
| **Aviso com prazo** (todos sabem a data) | tsunami em 50 anos (1,6 mi), meteoro em 10 anos (152 mil), água acaba (67 mil), vulcão em 5 anos | cartucho com crença que cai e volta, obras, mercado e eleições. Modelo: `exemplos/meteoro_aviso.js` |
| **Surpresa que se espalha** | 1 zumbi em 5.000 (151 mil), 1 vampiro (29 mil), boato de banco, pirâmide financeira | contágio/boato de pessoa a pessoa + **regras que a cidade descobre aos poucos**. Modelos: `vampiro.js`, `zumbi.js`, `gripe.js` |
| **Regra nova por anos, com cidade gêmea** | sem celular por 10 anos (359 mil), IA governa 100 anos (199 mil), sem dinheiro, salário público, vender anos de vida, data da morte, sem vacinas | parâmetro `controle` + ganchos `humor`, economia e crimes; comparar felicidade, crimes, renda, solidão. Modelo completo: `exemplos/renda_basica.js`; regra social simples: `verdade.js` |
| **Uma vida acompanhada** | imortal por 500 anos, menino descobre que vive numa simulação (102 mil), volta no tempo 10 anos (42 mil) | um protagonista com números próprios na `barra` (patrimônio, amigos vivos, pessoas que enterrou, pistas…). Modelo: `bitcoin.js` |
| **Grupo pequeno / ilha com regra** | todo ano o mais pobre é expulso (124 mil), 100 pessoas sem leis (121 mil), homens vs mulheres, sala que encolhe | mudar o motor: população pequena, mapa de ilha (veja "Quando o pedido não cabe num cartucho" no SKILL.md) |
| **Comparar sistemas/regiões** | Brasil em 5 países por 100 anos, CLT vs PJ, azuis vs laranjas (segregação) | várias populações ou regras lado a lado; normalmente mudança de motor |

Os que mais rendem são **aviso com prazo** e **surpresa que se espalha**: uma ameaça concreta, um relógio e gente decidindo de jeitos diferentes.

## 3. Estrutura do roteiro (vídeo de ~12 min)

1. **Gancho (0:00–0:30)**: a premissa em uma frase com números ("Eu avisei 1.000 pessoas que…, com dia marcado, daqui a 10 anos"), um resultado chocante sem entregar a resposta ("e mesmo assim, quase 400 estavam na rua") e a pergunta.
2. **Regras do experimento (0:30–1:00)**: "cada bonequinho tem casa, emprego, família e um jeito de pensar"; "eu não programei quem acredita / quem ganha a eleição"; 1 ou 2 **dados reais** que entraram no modelo, com fonte; "rodei a mesma cidade sem aviso" e "rodei isso 10 vezes".
3. **Elenco (~1:00)**: 3 a 5 pessoas com nome, idade e um traço que promete conflito: o cético, o rico, o especialista que avisou, a criança que vai crescer na história, a autoridade (prefeito, médica, padre). "Guarda esse nome."
4. **Linha do tempo (1:00–9:00)**: "Dia zero." e depois saltos com data ("Dia 9.", "No ano 7,", "Em 2031,", "Faltam 10 anos."). Cada bloco tem um número exato, uma decisão de alguém do elenco e, a cada 40–60 s, **um paralelo do mundo real** ("E isso não é coisa só de cidade simulada. Em 2011, no Japão…"). No meio, uma pergunta que segura o público ("Será que dá tempo?"). Quando alguém do elenco morre: "A história dele continua com a filha, a Isabela, de 21."
5. **Desfecho (9:00–10:30)**: o número total, os **recortes** (dos mortos, quantos não acreditavam; quantos tinham 65+; ricos x pobres), o destino de cada personagem e **uma ironia** (quem avisou morreu; o prefeito que dizia que era mentira estava lá embaixo).
6. **Cidade gêmea**: o mesmo número sem a intervenção ("sem aviso, morreriam 510. O aviso salvou 400").
7. **"E as outras nove cidades?"**: melhor, pior, média, "em todas as 10, sem exceção…" e **o achado inesperado** ("duas cidades terminaram um muro e nas duas a onda passou por cima: quem morava atrás do muro se sentiu seguro").
8. **Lição** numa frase de efeito, de preferência com inversão: "Ninguém disse não. Eles disseram depois." / "Sobreviveu quem construiu concreto no curto tempo em que acreditava."
9. **Parte honesta**: "isso é uma simulação baseada em dados reais. Não é previsão nem conselho" e, quando couber, o limite do estudo ("os cientistas ainda brigam sobre isso; usei um meio-termo").
10. **Pergunta pros comentários** ligada ao espectador ("E você, subia o morro no primeiro dia ou ia esperar?") + "se inscreve pro próximo experimento".

## 4. Estilo da narração

- Primeira pessoa e presente: "Eu soltei…", "Eu rodei…", "A Larissa compra…".
- Frases curtas. Números exatos e falados por extenso no texto falado: "107 mortos de 1.060", "R$ 21.000", "três em cada quatro casas".
- Nomes brasileiros comuns e **sempre a idade** ("a Teresa, 36 anos, a engenheira que fez a conta").
- Conectores do canal: "E aí acontece uma coisa que eu não esperava", "Guarda esse nome", "Lembra do…?", "Repara numa coisa", "Agora o detalhe", "Mas tem uma parte que me assustou mais do que…".
- Fala das pessoas como reais; nunca explica código. A explicação técnica cabe em uma frase ("cada pessoa decide no que acredita ouvindo a família, os amigos e o prefeito").
- Ritmo: um fato novo a cada 5–10 segundos de fala.

## 5. Ingredientes de enredo que o cartucho precisa gerar sozinho

O que torna os vídeos bons é que **as viradas surgem da simulação**. Antes de escrever o cartucho, escolha pelo menos seis destes:

1. **Adesão que muda no tempo** (crença, medo, popularidade) medida em % e registrada com `serie`. Ela cai com o tempo (viés de normalidade), sobe com sinais reais e cai com boatos.
2. **Um mercado que nasce**: preço da vaga no bunker, do lote no morro, do celular contrabandeado, golpes, seguradora que quebra. Preço sobe com a procura e com o pânico.
3. **Instituições que reagem**: prefeitura (obra, imposto, lei), banco que muda a regra, polícia que prende um e outro ocupa o lugar, igreja que lota.
4. **Eleições sobre o tema**: candidatos com promessa (`plataforma`) e eleitores que votam por afinidade (`voto`). "Ganhou o 1%, sem pressa. Guarda esse nome."
5. **Boato, falso profeta, alarme falso**: aumento rápido, frustração e descrédito duradouro.
6. **Sinal precursor**: a ressaca do mar, um pedaço do meteoro, um corpo sem sangue. A crença volta de uma vez.
7. **Injustiça e medo sem informação**: inocentes acusados (quem mora sozinho, quem é pálido), quem ficou fora da lista.
8. **Desigualdade**: quem pagou viveu; a lei pesou mais pros pobres; os idosos ficaram mais sozinhos.
9. **Alguém descobre a regra**: a criança que repara que nenhuma casa com alho foi atacada.
10. **Padrão que se repete**: cada contrabandista preso é substituído; cada vampiro morto passa o posto pra primeira cria.
11. **Tudo fica pro fim**: 6 abrigos no 1º ano, 50 no último mês; a própria prefeita só cava o dela faltando 7 meses.
12. **Obras que não se desfazem**: o que foi construído no curto tempo de crença salva a cidade depois que ela esquece.
13. **Gerações**: o menino de 9 anos que chega aos 60 vendo o relógio zerar; a amizade que passa para a neta.
14. **Ironia final**: o especialista que avisou morre; quem riu sobrevive; o rico que nunca saiu da beira-mar vira avó da prefeita.

## 6. Os números que todo vídeo mostra

- **Manchete**: 1 número, com a gêmea ao lado.
- **10 rodadas**: média, melhor, pior e "em X de 10". Uma frase "em todas, sem exceção" quando existir.
- **Recortes** do resultado por grupo: acreditava/não, idade, renda, quem tinha abrigo.
- **Curva** de um número ao longo do tempo (crença 74% → 24% → 96%).
- Indicadores de vida: felicidade 0–10, crimes por ano, renda, desemprego, casamentos, amigos.
- O script `scripts/rodadas.js` entrega tudo isso (o cartucho só precisa do `resumo` e da `manchete`).

## 7. Como é a tela nos vídeos (quadros analisados)

- Cidade 3D isométrica em pixel art/voxel: telhados coloridos, prédios azuis, praia ou rio, plantações nas bordas.
- **Topo, centro**: "ANO 2031" grande e, embaixo, uma linha com a data do evento e o prefeito ("IMPACTO: 22 DE JANEIRO DE 2036 · FALTAM 3 ANOS"). Aqui: `mundo.ano0` + gancho `legenda`.
- **Canto superior esquerdo**: nome do cenário e número de habitantes. **Canto superior direito**: quadro com os números do evento, às vezes em duas colunas (com x gêmea). Aqui: `stats`.
- **Barra de baixo**: 4 ou 5 números do tema ("Embaixo, cinco números: o patrimônio dele, os amigos vivos, quantas pessoas que ele amava já enterrou…"). Aqui: gancho `barra`.
- **Contador gigante** no mapa (relógio de LED "09A 320D") e **letreiros grandes** com contorno: "19% ACREDITAM", "BIANCA: FORA DA LISTA", "ANOS 2 A 10", com emoji. Aqui: `pino` e `caption` (curto, MAIÚSCULO, no formato "NOME: FATO").
- **Closes** na rua com o nome acima da cabeça, e cenas dentro de casa. Aqui: câmera "Seguir alguém" e os rótulos de `addKey`. Cenas internas não existem no motor.
- Balões de fala com ícones sobre a multidão. Aqui: `pensa`.
- **Capa**: pixel art com 2 a 4 palavras gigantes amarelas de contorno preto e um número ("1 VAMPIRO · 5.000 PESSOAS", "50 ANOS DE AVISO", "10 ANOS SEM CELULAR"), um personagem com expressão exagerada e algo brasileiro (bandeira, calçadão, igreja colonial).
- **Títulos**: "Eu avisei 1.000 pessoas: [ameaça] em [prazo]", "Soltei 1 [monstro] numa cidade de 5.000 pessoas", "Eu [tirei/proibi] [X] de uma cidade por 10 anos", "Cada um dos 1.000 moradores recebeu [Y]", "Todo ano, o mais [pobre/odiado] é expulso da ilha".

## 8. O que o motor ainda não faz (diga ao usuário se o pedido precisar)

- Cenas internas (quarto, sala) e câmera de cinema roteirizada.
- Mapas diferentes (ilha, vila no vale, cidade costeira com morro) sem mexer em `buildCity()`.
- Mais de ~2.600 pessoas desenhadas (o atlas de sprites tem esse limite; a simulação aguenta mais, mas não aparece).
- Duas cidades lado a lado na mesma tela: a gêmea roda separada (script ou link com `controle=1`).
