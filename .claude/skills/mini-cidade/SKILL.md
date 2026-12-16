---
name: mini-cidade
description: Simulador de cidade 3D com moradores de personalidade sorteada, feito pra vídeos de experimento social no estilo do canal Mini Sociedade (avisos com prazo, monstros soltos, leis novas por décadas, cidade gêmea, 10 rodadas e roteiro). Use sempre que o usuário pedir uma simulação, um evento ou experimento novo (doença, monstro, desastre, aviso, lei, época histórica, dados reais), um roteiro/vídeo a partir da simulação, mudar a cidade ou o motor, ou rodar e testar a mini cidade.
---

# Mini cidade

Simulador de cidade em 3D (Three.js, roda no navegador, sem custo de IA durante a simulação). Cada morador tem personalidade sorteada, história, situação de vida, grupos, família, amigos, dinheiro e linha do tempo, e decide sozinho por regras e sorteio. A cidade já vive sozinha: trabalho, amizades, namoro, filhos, velhice, economia, crimes, polícia, protestos, prefeito e eleições. Os eventos são **cartuchos**, um arquivo JS por evento, plugados num motor que não muda.

O objetivo é produzir **vídeos de experimento social** como os do canal Mini Sociedade: uma pergunta, uma cidade de 1.000 pessoas, personagens acompanhados por anos, uma cidade gêmea pra comparar, 10 rodadas e um roteiro narrado com números reais da simulação. Leia `references/formato-canal.md` antes do primeiro cartucho de uma conversa.

## Onde está o projeto

- O projeto é a pasta que tem `index.html`, `cartuchos/` e `serve.js`. Normalmente é a pasta aberta no Claude Code.
- `index.html`: o motor (cidade 3D, pessoas, rotina, vida social, economia, crimes, prefeitura, HUD, menu e painel).
- `cartuchos/`: um evento por arquivo. `_modelo.js` é o esqueleto comentado (não é carregado).
- `serve.js`: `node serve.js` abre a cidade em http://localhost:2800 e o painel em http://localhost:2800/#painel.
- `scripts/testar.js`: uma cidade, rápido, sem tela. `scripts/rodadas.js`: 10 cidades + cidades gêmeas, com tabela e dossiês pra roteiro. `scripts/verificar.js`: confere um cartucho (sorteios, a mesma semente duas vezes, o link da tela, o que o vídeo precisa e a gêmea). Precisam do Playwright: `npm install` uma vez (se `node_modules/` não existir, rode antes). Os scripts ligam o servidor sozinhos.
- `resultados/`: saída do `rodadas.js` (não versionar).

## Referências (leia conforme a tarefa)

- `references/formato-canal.md`: como são os vídeos (pergunta, 6 formatos, estrutura do roteiro, estilo, ingredientes de enredo, HUD e capa). **Sempre antes de projetar um experimento.**
- `references/api.md`: ganchos, campos da pessoa, funções. **Sempre antes de escrever um cartucho.**
- `references/dados-reais.md`: transformar números reais e efeitos de comportamento em regras.
- `references/roteiro.md`: das 10 rodadas ao roteiro, à lista de cenas e aos títulos.

## Exemplos prontos (em `references/exemplos/`)

- `meteoro_aviso.js` — **o modelo completo do formato do canal**: aviso de 10 anos com data, crença que cai e volta, falso profeta, alarme falso, pedaço que cai antes, abrigos, bunker particular (mercado), bunker público pago com imposto prometido na eleição, lista de prioridade, gastança, festa do fim do mundo, protagonistas com herdeiros, `legenda`/`barra`/`serie`/`resumo`/`manchete` e cidade gêmea (`controle`). Resultado de referência em 10 cidades: ~44% sobrevivem, contra ~3% sem aviso.
- `renda_basica.js` — **o modelo completo de "regra nova por anos, com cidade gêmea"**: R$ 600 por mês por 10 anos pagos por imposto sobre salário, mercado de trabalho igual nas duas cidades (demissão e contratação), largar o emprego, voltar a estudar, negócio próprio que abre e quebra, quem paga mais vai embora, eleição que pode aumentar/acabar/trazer de volta, boato x realidade (`ach`, "acham que pararam"), dívida no humor das duas cidades, um marco por ano com os números. Dados reais: Finlândia, Stockton, Alasca, Quênia, Maricá. Resultado de referência em 10 cidades: 92,9% trabalhando contra 93,7% na gêmea, endividados 18% contra 24%, e a cidade acha que 33% pararam (foram 1,7%).
- `super_imortal.js` — **o modelo de "uma vida acompanhada" por 50 anos**: uma pessoa acorda com superpoderes e para de envelhecer; moral que anda com a aprovação, as perdas e o tempo; fases (herói, justiceiro, vilão, recluso); desastres com e sem ele (gêmea sem poderes); voo visível (`_alt`); o primeiro salvamento marcado como momento decisivo pra ser filmado igual ao relatório.
- `peste_negra.js` — doença com dados históricos, vetor (ratos de casa em casa), época medieval (`mundo`), ricos fugindo, procissão.
- `gripe.js` — contágio em encontros, variante que muta, imunidade por variante, médico cético.
- `vampiro.js` — agente com personalidade própria que caça, morde e transforma; caçadores, suspeitos e acusações falsas.
- `zumbi.js` — contágio por mordida, perseguição, quem luta e quem se tranca.
- `meteoro.js` — aviso curto (dias), boato, quem acredita, quem foge, impacto.
- `verdade.js` — regra social (ninguém mente): segredos, fofoca e consequências.
- `bitcoin.js` — série de preços reais no tempo, uma pessoa com perfil escolhido, heranças.

Os exemplos antigos são mais simples: ao usar um deles num vídeo, acrescente o que falta da lista abaixo (gêmea, `resumo`, `barra`, protagonistas com `segue`, eleições com promessa).

## Quando o usuário pede um experimento ou evento novo

1. **A pergunta.** Escreva a pergunta do vídeo e o número que responde (`manchete`). Escolha o formato em `formato-canal.md` §2. É aviso (todos sabem, há prazo) ou surpresa (algo se espalha)? Há agente com vontade própria ou é um processo?
2. **Dados reais.** Pesquise na web os números (letalidade, contágio, preços, datas, comportamento) e 4 a 6 paralelos reais pra narração. Escreva tudo com fonte no comentário do topo do cartucho, diga "aproximado" no `desc`, e marque como hipótese o que não tem dado. Veja `dados-reais.md`.
3. **Enredo emergente.** Escolha pelo menos seis ingredientes de `formato-canal.md` §5 (adesão que muda, mercado, instituições, eleição com promessa, boato, sinal, injustiça, desigualdade, ironia…). Eles têm que **surgir das regras**, nunca de um roteiro fixo no código.
4. **Escreva o cartucho.** Copie `cartuchos/_modelo.js` (ou o exemplo mais parecido) para `cartuchos/<id>.js` e siga `api.md`. Todo cartucho de vídeo tem:
   - `params` com **`controle`** (cidade gêmea sem a intervenção) e os números reais ajustáveis;
   - `mundo` com `ano0` (calendário) e `mandato` em dias (4 anos = 1460) quando passar de alguns meses;
   - **3 a 5 protagonistas escolhidos pelo perfil** com `addKey(p, papel, cor, {segue:true})` (o cético, o rico, o especialista, a criança, a autoridade);
   - `marco()` em cada virada, com nome, idade e número; `caption()` curto só nos grandes momentos;
   - `legenda`, `barra` (4–5 números do tema), `stats`, `serie` (a curva principal), `resumo` (números com recortes por grupo) e `manchete`;
   - `plataforma`/`voto` se o tema mexe com política; `crise` com `g` alto só perto do clímax; `pensa` com frases que mudam com o estado; `rapidoAte` se houver um momento decisivo.
5. **Ligue no `index.html`:** `<script src="cartuchos/<id>.js"></script>` na linha `<!-- CARTUCHOS: ... -->`, antes de `<script>SIM.iniciar()</script>`.
6. **Teste e calibre.** `node scripts/verificar.js <id> 2a` (zero falhas: a semente repete a história nos scripts e na tela), depois `node scripts/testar.js <id> <duração> 1` e `node scripts/rodadas.js <id> <duração> 10`. Confira: o resultado bate com o dado real? A gêmea difere de forma clara? As curvas têm o desenho esperado (ex.: crença 70% → cai → volta)? Os marcos de uma cidade contam uma história com nomes? Se a cidade inteira muda de ideia de uma vez, a `conversa` está forte demais. Se há protestos e eleições antecipadas demais, `humor` ou `crise` estão fortes demais. Ajuste e rode de novo.
7. **Conte ao usuário**, em português simples: o nome no menu, o que cada parâmetro faz, a tabela das 10 cidades (média, melhor, pior, gêmea) e 3 ou 4 marcos de uma cidade. Ofereça o roteiro. Lembre que no menu há "Começar do zero com esse cenário" e "Soltar nesta cidade, sem reiniciar", e dê o link pronto de uma cidade (`http://localhost:2800/#cenario=<id>&semente=<n>&pop=1000`).

"Mais intenso" ou "mais forte" muda o valor padrão de um parâmetro (ou um multiplicador `intens`), não a lógica.

## Quando o usuário pede o roteiro ou o vídeo

Siga `references/roteiro.md`: rode as 10 cidades, escolha a cidade contada, monte a linha do tempo a partir do dossiê, escreva a narração na estrutura do canal e entregue roteiro, lista de cenas com links e três títulos com texto de capa. Todo número sai dos arquivos de `resultados/`.

## Regras dos cartuchos

- Sorteie só com `rnd()`, `ri(a,b)` e `pick(lista)` da API, nunca com `Math.random`: a mesma semente repete a mesma história, nos scripts e na tela. Nunca sorteie dentro da comparação de um `sort` (`c.sort((a,b)=>rnd()-.5)` ou uma nota com `rnd()` calculada na comparação): o número de comparações muda com o navegador e a história se desvia. Sorteie a nota de cada item antes, guarde num `Map` e ordene por ela.
- Guarde o estado do evento em `e` e o de cada pessoa num campo com nome próprio (ex.: `p.ma`). Quem nasce depois não tem esse campo: crie na hora (função `M(p)` em `meteoro_aviso.js`).
- Efeitos por conversa têm que ser pequenos: cada pessoa conversa várias vezes por dia.
- `mem(p, texto)` para o que acontece com alguém, `marco` para viradas da história, `log` para o diário, `caption` para momentos grandes (curto, maiúsculo, "NOME: FATO").
- Uma época diferente vai em `mundo:{carros:false, medicina:0.1}`.

## Regras que duram anos

Regra que dura anos (lei, benefício, proibição): siga `renda_basica.js`. O que muda com a regra tem que existir **também na gêmea** (o mercado de trabalho, a dívida pesando no humor), senão a comparação mede o código e não a regra. Guarde o resultado em `e.res` e marque `e.fim` quando a regra termina, pra quem nasce depois não mudar os números.

## Quando o pedido não cabe num cartucho

Pedidos que mudam o mundo inteiro (ilha com 10 ou 100 pessoas, vila no vale, pré-história, Marte, Brasil em 5 países) precisam de mudanças no motor (`index.html`):
- População: o menu escolhe 200 a 1000 e os scripts aceitam `--pop`. Até ~2.600 pessoas aparecem na tela. Pra outro mapa, ajuste `buildCity()` (blocos, rio, prédios).
- Visual de outra época: crie um modo em `S.mundo` (ex.: `mundo.visual='aldeia'`) e, em `buildCity()`/`build3D()`, troque prédios por cabanas, ruas por trilhas e esconda os carros.
- Novas capacidades das pessoas: acrescente campos em `person()`/`nascer()` e regras em `vida()`. A herança de traços dos pais já existe em `nascer()`.
- Regra de eliminação (expulsar o mais pobre todo ano): um cartucho com `dia(e)` que, uma vez por ano, escolhe a pessoa e marca `p.flee=true`.
- Mantenha a API dos cartuchos funcionando e rode `node scripts/testar.js cidade 30a` no fim pra garantir que a cidade normal continua de pé.

Blocos do motor: `vida()` roda 1x por dia (idade, namoro, filhos, economia, crimes, política, histórico); `want()` decide a rotina; `talk()` faz os encontros a cada 10 min; `dayStep()` é o dia no modo rápido; `GOV` é a prefeitura (eleições com `plataforma`/`voto`); `herdar()` passa o personagem pro herdeiro; `sortearHistoria()` cria história e grupos; `renderHUD()` desenha a tela; `dadosPainel()`/`renderPainel()` alimentam o painel; `SIM.nova/avancar/resultado/dossie` servem os scripts.
