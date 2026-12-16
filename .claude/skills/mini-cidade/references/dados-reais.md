# Traduzir dados reais em parâmetros

Sempre: pesquise na web, escreva os números e a fonte num comentário no topo do cartucho, diga "aproximado" no `desc` e deixe tudo ajustável em `params`. Teste com os valores padrão e compare com o dado real. Nos vídeos, os dados reais têm **dois papéis**: calibrar o modelo (entram nos params) e **dar peso à narração** (um paralelo do mundo real a cada 40–60 s). Guarde os dois tipos no comentário do topo.

## Números de doença, desastre e economia

| dado real | parâmetro | como usar |
|---|---|---|
| Letalidade (CFR) | `letal` em % | chance de morrer ao fim da doença. Ajuste por idade e saúde, como em `gripe.js` |
| Incubação | `inc` em dias | tempo até os sintomas |
| Duração | `dias` | tempo doente antes de curar ou morrer |
| R0 / contágio | `cont` 0–100 ou risco por encontro | R0 ≈ encontros por dia × risco por encontro × dias contagioso. Calibre testando: com R0 ≈ 2, cerca de metade da cidade pega em algumas semanas |
| Vetor (ratos, mosquitos, água) | estado por casa ou bloco (`e.rat = Map(casa → nível)`) | infecta quem está dentro, se espalha para casas vizinhas e decai com o tempo. Veja `peste_negra.js` |
| % da população morta | resultado esperado | calibração: `node scripts/rodadas.js <id> <duração> 10` e compare a média |
| Época | `mundo.medicina` (0–1), `mundo.carros` | medicina reduz a letalidade, e médicos céticos (`cet ≥ 70`) atrapalham |
| Comportamento histórico | regras em `querer`/`dia` | ex.: ricos fogem pro campo, devotos fazem procissão, quarentena do prefeito |
| Preços no tempo | tabela `[ano, preço]` interpolada | veja `bitcoin.js` |
| Sobrevivência por abrigo/lugar | chance por categoria no momento decisivo | quando não há dado, declare como **hipótese** no comentário e no `desc` (ex.: `meteoro_aviso.js`) |

## Efeitos de comportamento (o "porquê" das viradas)

Os vídeos explicam as viradas com um efeito conhecido da psicologia ou da economia. Modele o efeito e cite-o na narração.

| efeito | o que acontece | como modelar |
|---|---|---|
| **Viés de normalidade** | longe do perigo, a maioria age como se nada fosse mudar; a crença cai mesmo sem notícia nova | crença puxada pra um alvo que depende da urgência: `alvo = crençaBase × (0,78 + 0,5 × urgência)`, com `urgência = 1/(1 + anosRestantes/1,2)` |
| **Desconto do futuro** | um perigo daqui a 50 anos pesa menos que um boleto amanhã | mesma urgência acima; gastos de preparo só quando `crença × urgência` passa de um limite |
| **Tudo fica pro fim** | preparo de verdade só no último ano | chance diária de agir multiplicada por `(1 + 4 a 6 × urgência)` |
| **Sinal precursor** | um aviso concreto (ressaca, pedaço do meteoro, corpo sem sangue) acorda a cidade de uma vez | evento que joga a crença pra cima em quase todos e soma um `sinal` permanente no alvo |
| **Falso alarme / falso profeta** | o boato que não se cumpre gera descrédito duradouro ("efeito pastor e lobo") | subida rápida, depois queda e um `descrédito` no alvo que decai devagar (meia-vida de 2 a 4 anos) |
| **Conformidade social** | a pessoa ajusta a opinião à dos que convivem com ela | em `conversa`, puxe a crença do outro com peso **pequeno** (0,0005–0,003): cada pessoa conversa várias vezes por dia |
| **Massa crítica (~25%)** | uma ideia minoritária só pega quando cerca de 1/4 do grupo está comprometido (experimentos de Centola, 2018) | contágio de ideia que só acelera quando a fração de convictos passa de ~25% |
| **Viés otimista** | acreditamos mais rápido em notícia boa que em ruim | quem recebe notícia boa ajusta mais rápido; quem se acha protegido se arrisca mais ("os imortais") |
| **Seleção adversa** | quem sabe do próprio risco compra mais seguro; a seguradora quebra | agentes com informação privada compram mais; a instituição só percebe depois |
| **Bode expiatório** | medo sem informação vira acusação de quem é diferente (mora sozinho, é pálido, anda à noite) | suspeita cai em quem tem traços "estranhos", não em quem é culpado; conte os inocentes acusados |
| **Substituição** | prender um contrabandista abre vaga pra outro | quando um agente sai, o lucro atrai outro com perfil parecido |
| **Memória que se apaga** | depois de um desastre as pessoas se afastam do perigo por uma geração e depois voltam | quem nasceu depois do aviso tem crença base menor; reconstrução volta pro lugar perigoso |
| **Sensação de segurança** | uma obra de proteção faz as pessoas relaxarem ("o muro passou por cima") | quem mora atrás da proteção tem crença e preparo menores |

## Paralelos reais que os vídeos usam (pra inspirar a pesquisa)

Sempre confirme na web antes de usar e escreva o ano e o lugar. Exemplos do tipo de fato que funciona: Chelyabinsk 2013 (feridos por vidro), Apophis 2004 (risco que sumiu com uma conta nova), Cidade do Cabo 2018 ("Dia Zero" da água adiado porque a cidade economizou), Taro, Japão 2011 (o muro que a onda passou por cima), terremoto esperado na Califórnia (poucas casas com seguro), perdas de água na rede no Brasil (cerca de 40%), modelos matemáticos de vampiros (2007) e de zumbis (Ottawa, 2009), estudo de Harvard sobre vida adulta (desde 1938), arrependimentos de pacientes terminais (Bronnie Ware), argumento da simulação (Nick Bostrom, 2003), IBGE (expectativa de vida, renda, tempo de tela).

Pedidos com "mais intenso" ou "pior" mudam os valores padrão ou um multiplicador `intens`, nunca a lógica.
