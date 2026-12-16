# Mini cidade

**Simulador de cidade 3D para vídeos de experimento social.** Mil moradores em pixel art, cada um com personalidade, história, família, amigos, emprego e dinheiro sorteados, decidem sozinhos o que fazer. Você solta um evento (um meteoro com data marcada, um vampiro, uma lei nova, uma doença com dados reais) e vê a cidade reagir por dias, anos ou séculos.

O projeto vem com uma **skill para o Claude Code**: você pede o experimento em português e o Claude escreve o evento, pesquisa os dados reais, roda 10 cidades com as **cidades gêmeas** (as mesmas cidades sem a intervenção), compara os resultados e escreve o **roteiro do vídeo**. O formato segue o de canais de simulação social como o Mini Sociedade: uma pergunta, personagens acompanhados por anos e números reais da simulação.

![A cidade durante o experimento "Meteoro com 10 anos de aviso": ano 2033, faltam 3 anos, 98% acreditam](docs/cidade.jpg)

---

## Sumário

- [O que ela faz](#o-que-ela-faz)
- [Começar em 5 minutos](#começar-em-5-minutos)
- [Criar um experimento com o Claude Code](#criar-um-experimento-com-o-claude-code)
- [10 cidades e a cidade gêmea](#10-cidades-e-a-cidade-gêmea)
- [Do resultado ao vídeo](#do-resultado-ao-vídeo)
- [Controles da cidade](#controles-da-cidade)
- [Experimentos prontos](#experimentos-prontos)
- [Como funciona por dentro](#como-funciona-por-dentro)
- [Estrutura das pastas](#estrutura-das-pastas)
- [Limites conhecidos](#limites-conhecidos)

---

## O que ela faz

**A cidade vive sozinha.** Sem nenhum evento, os moradores trabalham, fazem amigos, namoram, têm filhos, envelhecem e morrem. Há economia (salários, gastos, dívidas e herança), crimes (com polícia, prisão e propina), grupos (igreja, sindicato, time, gangue), prefeito com estilo próprio, eleições, protestos e revoltas.

**Cada pessoa é diferente.** Traços de 0 a 100 (ceticismo, medo, fé, coragem, sociabilidade, agressividade, habilidade, saúde), uma história de origem, uma situação de vida ("endividado", "recém-casado", "sonha em ser prefeito") e uma linha do tempo com tudo o que viveu.

**Os eventos são cartuchos.** Cada experimento é um arquivo em `cartuchos/` que se liga ao motor por ganchos: quem acredita, pra onde as pessoas vão, o que acontece numa conversa, como votam, o que aparece na tela.

**Pensado para gravar vídeos:**
- calendário de verdade ("ANO 2033") e uma linha com a data do evento e o prefeito;
- barra de baixo com os 4 ou 5 números do tema (ex.: quantos acreditam, casas com abrigo, vagas no bunker);
- letreiros grandes nos momentos decisivos e balões com o que cada pessoa pensa;
- personagens-chave com nome na tela que, se morrerem, **passam a história para um herdeiro** ("a história dele continua com a filha, de 21 anos");
- eleições em que os candidatos **prometem coisas sobre o evento** e os eleitores votam por afinidade;
- painel em outra janela com pessoas, linha do tempo, gráficos, economia, crimes, prefeitura e logs.

![Painel da simulação com a curva de crença ao longo dos anos](docs/painel.jpg)

---

## Começar em 5 minutos

1. Instale o **Node.js** (nodejs.org).
2. Baixe o projeto:
   ```bash
   git clone https://github.com/juniorrondini/mini-cidade.git
   cd mini-cidade
   ```
3. Ligue o servidor:
   ```bash
   node serve.js
   ```
4. Abra **http://localhost:2800** (a cidade) e, se quiser, **http://localhost:2800/#painel** em outra janela (o painel, sincronizado).
5. No botão de controles (canto inferior direito), escolha um cenário, a população e clique em **Começar do zero com esse cenário**.

Para os scripts de teste, de verificação e de 10 rodadas, instale as dependências (uma vez; baixa o Playwright e um navegador invisível):
```bash
npm install
```
Os scripts ligam o servidor sozinhos se ele não estiver rodando.

---

## Criar um experimento com o Claude Code

Abra a pasta no VS Code com o Claude Code e peça em português. A skill (`.claude/skills/mini-cidade/`) ensina o Claude a pensar como um vídeo: a pergunta, o número que responde, os dados reais, os personagens, a cidade gêmea e as viradas.

Exemplos de pedidos:
- "Quero o vídeo **Eu avisei 1.000 pessoas que a água da cidade vai acabar em 28 anos**, com dados reais."
- "Solte **1 vampiro numa cidade de 1.000 pessoas** e deixe a cidade descobrir sozinha o que funciona contra ele."
- "**Proíba o celular** por 10 anos e compare com a cidade gêmea: felicidade, crimes e ansiedade dos jovens."
- "Dê **R$ 1.000 por mês** pra cada adulto em vez de R$ 600 e veja se a renda sobrevive às eleições."
- "Acompanhe **1 morador imortal** por 500 anos."
- "Escreva o **roteiro** do meteoro com as 10 cidades."

O que o Claude faz: pesquisa os números e os fatos de apoio (com fonte), escreve o cartucho, liga no `index.html`, confere com o verificador, calibra até o resultado bater com o dado real e te mostra a tabela das 10 cidades e as viradas de uma delas.

---

## 10 cidades e a cidade gêmea

Uma cidade só pode ser sorte. Por isso o experimento roda em várias cidades (sementes diferentes) e cada uma tem uma **gêmea**: mesma semente, mesmas pessoas, sem a intervenção.

```bash
node scripts/rodadas.js meteoro_aviso 11a 10
```

| parte | o que é |
|---|---|
| `meteoro_aviso` | o cenário (id do cartucho) |
| `11a` | duração: `30` = 30 dias, `6m` = 6 meses, `11a` = 11 anos |
| `10` | quantas cidades |
| `--p prazo=5` | muda um parâmetro (na unidade do menu) |
| `--pop 500` | muda a população (padrão 1000) |
| `--semente 21` | começa de outra semente |

Resultado real deste projeto (1.000 pessoas, 10 cidades, cerca de 1 minuto e meio):

```
Meteoro com 10 anos de aviso · 10 cidades · 4015 dias · 1000 pessoas · com cidade gêmea (sem a intervenção)

número                           média   menor–maior (semente)           gêmea   com > gêmea
★ sobreviventes_pct              44,3   35,1 (9) – 56,5 (8)             2,9   10 de 10
crenca_inicial                    70,1   68 (5) – 73 (8)                     0   10 de 10
crenca_minima                      7,2   4 (4) – 14 (7)                      0   10 de 10
crenca_final                      94,3   93 (9) – 95 (4)                     0   10 de 10
ano_inicio_bunker                  2,8   1 (2) – 8 (1)                       0   10 de 10
```

E a renda básica, no mesmo formato (10 anos, 1.000 pessoas, cerca de 1 minuto e meio):

```
Renda básica por 10 anos · 10 cidades · 3650 dias · 1000 pessoas · com cidade gêmea (sem a intervenção)

número                                       média   menor–maior (semente)           gêmea   com > gêmea
★ trabalhando_pct                             92,9   90,8 (10) – 94,5 (7)             93,7   4 de 10
endividados_pct                               18,1   13,6 (8) – 23,2 (9)              24,2   0 de 10
negocios_abertos                              18,9   12 (8) – 27 (5)                   6,6   10 de 10
parados_pela_renda_pct                         1,7   1,1 (3) – 2,4 (9)                   0   10 de 10
acham_que_pararam_pct                         32,7   26 (8) – 42 (9)                     0   10 de 10
crimes                                     2.029,5   1.935 (5) – 2.167 (7)         2.198,2   0 de 10
```
Quase ninguém parou de trabalhar (como na Finlândia, em Stockton e no Alasca), mas a cidade acha que um terço parou.

Tudo fica salvo em `resultados/<cenário>-<data>/`: `resumo.json` com os números de todas as cidades e um **dossiê** por cidade (`rodada-N.json` e `gemea-N.json`) com as viradas em ordem, a linha do tempo de cada personagem, as eleições e os logs.

Para uma cidade só (teste rápido):
```bash
node scripts/testar.js meteoro_aviso 11a 1        # semente 1
node scripts/testar.js meteoro_aviso 11a 1 --gemea
node scripts/testar.js cidade 30a                 # a cidade sem evento, 30 anos
```

Para conferir um cartucho antes de gravar:
```bash
node scripts/verificar.js renda_basica 2a
```
Ele procura `Math.random` e sorteios dentro de ordenações e roda a mesma semente duas vezes e pelo link da tela (os três resultados têm que ser idênticos). Também confere se o cartucho tem o que um vídeo precisa (cidade gêmea, manchete, legenda, barra, curva, personagens, marcos) e mostra a manchete ao lado da gêmea.

Atalhos com `npm`: `npm start` (servidor), `npm run testar -- <cenário> 10a`, `npm run rodadas -- <cenário> 10a 10`, `npm run verificar -- <cenário>`.

---

## Do resultado ao vídeo

1. **Roteiro**: peça ao Claude "escreva o roteiro". Ele escolhe a cidade que vai ser contada, monta a linha do tempo a partir do dossiê, encaixa fatos reais e escreve na estrutura do formato: gancho, regras, personagens, linha do tempo, desfecho, cidade gêmea, as outras nove cidades, lição e pergunta final. Todo número sai dos arquivos. Entrega também a lista de cenas e sugestões de título e capa.
2. **Gravar a mesma história**: cada cidade tem um link que abre exatamente aquela simulação, pausada:
   ```
   http://localhost:2800/#cenario=meteoro_aviso&semente=8&pop=1000
   http://localhost:2800/#cenario=meteoro_aviso&semente=8&pop=1000&controle=1   (a gêmea)
   ```
   Use **velocidades de 1 dia/s pra cima**. No momento decisivo a cidade desacelera sozinha ("MOMENTO DECISIVO") e depois volta a acelerar, e a tela repete o que os scripts calcularam. Para closes, pause (Espaço), gire a câmera e use "Seguir alguém".
3. **Gravar sozinho**: descreva as cenas num `cenas.json` (dia, hora, velocidade, câmera, quem seguir, legenda e, se tiver, o áudio da narração) e rode:
   ```bash
   node scripts/gravar.js resultados/videos/<nome>/cenas.json
   ```
   Ele grava sem abrir janela (usa a placa de vídeo, o computador continua livre), põe a legenda uma frase de cada vez e junta tudo em `video.mp4`. O formato está em [`roteiro.md`](.claude/skills/mini-cidade/references/roteiro.md#gravar-sozinho-scriptsgravarjs). Precisa do `ffmpeg` instalado.
4. **Narração**: com o plugin da ElevenLabs conectado (`/mcp` → elevenlabs → login), peça ao Claude "narre o vídeo": ele gera a fala de cada cena na sua conta e grava de novo com o áudio. Sem ElevenLabs, `node scripts/narrar.js resultados/videos/<nome>/cenas.json` usa a voz do Windows, que é grátis.

---

## Controles da cidade

| ação | como |
|---|---|
| Pausar / continuar | **Espaço** ou o botão ▶ |
| Esconder a interface | **H** |
| Girar e aproximar | arrastar e rolar (ou pinça no celular) |
| Seguir uma pessoa | clicar nela, ou "Personagens" no menu |
| Velocidade | de 2 min/s a 1 ano/s |
| Painel | botão de gráfico, ou http://localhost:2800/#painel |
| Começar do zero | menu → "Começar do zero com esse cenário" |
| Soltar o evento na cidade atual | menu → "Soltar nesta cidade, sem reiniciar" |
| Repetir a mesma cidade | menu → "Repetir igual" (mesma semente) |

---

## Experimentos prontos

Instalado em `cartuchos/`:
- **Meteoro com 10 anos de aviso** (`meteoro_aviso`), formato "aviso com prazo": todos sabem a data; a crença cai com o tempo, sobe com um falso profeta, despenca com um alarme falso e volta quando um pedaço cai antes. Há abrigos de quintal, um bunker particular com vagas cada vez mais caras, um bunker público que só sai se o prefeito eleito prometer, lista de prioridade, gastança do fim do mundo e festa na praça.
- **Renda básica por 10 anos** (`renda_basica`), formato "regra nova por anos, com cidade gêmea": cada adulto recebe R$ 600 por mês, pagos por um imposto sobre os salários. Uns largam o emprego, outros voltam a estudar ou abrem um negócio; quem mais paga pode ir embora; candidatos prometem aumentar ou acabar com a renda; e o boato de que "ninguém mais trabalha" corre bem mais rápido que a realidade. Calibrado com os experimentos da Finlândia, de Stockton, do Alasca e do Quênia.

- **Superpoderes e imortal** (`super_imortal`), formato "uma vida acompanhada": uma pessoa comum acorda com superforça, voo, visão de calor e para de envelhecer. Em 50 anos, ela vira heroína, justiceira, vilã ou some? Na gêmea, a mesma pessoa nunca ganha poder. Tem resgate voando com as vítimas no colo, fogo e fumaça, visão de calor, extorsão e confronto na praça, tudo visível na tela. Nas 10 cidades do teste, 6 viraram vilões; nas 4 em que ele continuou herói, morreu quase 6 vezes menos gente em desastres do que na gêmea.

Na skill (`.claude/skills/mini-cidade/references/exemplos/`), pra copiar para `cartuchos/` e ligar no `index.html`:
- **Peste negra** com dados históricos, ratos de casa em casa e época medieval;
- **Gripe** com variante que sofre mutação;
- **Vampiro** com caçadores e acusações falsas;
- **Zumbi** com quem luta e quem se tranca;
- **Meteoro** de aviso curto (dias);
- **Cidade da verdade**, onde ninguém consegue mentir;
- **Bitcoin**: alguém volta no tempo, com preços reais.

---

## Como funciona por dentro

- **Motor** (`index.html`): Three.js no navegador, sem servidor de IA. Rotina em passos de minutos; no modo rápido, um dia por passo. `vida()` cuida de idade, namoro, filhos, economia, crimes e política uma vez por dia.
- **Sorteios reproduzíveis**: cada cidade nasce de uma semente. A mesma semente repete a mesma história; câmera e carros usam um sorteio separado, que não interfere.
- **Cartuchos**: `SIM.registrar('id', api => ({ ...ganchos }))`. Os principais ganchos são `inicio`, `querer`, `conversa`, `dia`, `crise`, `plataforma`/`voto` (eleições), `legenda`/`barra`/`stats` (tela), `serie` (gráfico), `resumo` (números para comparar) e `rapidoAte` (momento decisivo). A referência completa está em [`.claude/skills/mini-cidade/references/api.md`](.claude/skills/mini-cidade/references/api.md) e o esqueleto comentado em [`cartuchos/_modelo.js`](cartuchos/_modelo.js).
- **Scripts**: `SIM.nova`, `SIM.avancar`, `SIM.resultado` e `SIM.dossie` rodam a cidade sem desenhar a tela. Um ano de cidade com 1.000 pessoas leva cerca de 1 segundo. A tela, em velocidades de 1 dia/s pra cima, conta exatamente a mesma história.

---

## Estrutura das pastas

```
mini-cidade/
├── index.html                  o motor: cidade 3D, pessoas, prefeitura, HUD, menu e painel
├── serve.js                    servidor local (porta 2800)
├── cartuchos/
│   ├── _modelo.js              esqueleto comentado de um evento
│   ├── meteoro_aviso.js        experimento completo: aviso com prazo
│   ├── renda_basica.js         experimento completo: regra nova por 10 anos
│   └── super_imortal.js        experimento completo: uma vida com superpoderes por 50 anos
├── scripts/
│   ├── testar.js               uma cidade, rápido, sem tela
│   ├── rodadas.js              10 cidades + cidades gêmeas, tabela e dossiês
│   ├── verificar.js            confere um cartucho (semente, link da tela, o que o vídeo precisa)
│   ├── gravar.js               grava o vídeo a partir de uma lista de cenas (sem abrir janela)
│   ├── narrar.js               narra as legendas com a voz do Windows
│   └── _motor.js               ajudante dos scripts (liga o servidor se precisar)
├── package.json                npm install (Playwright) e atalhos npm run
├── docs/                       imagens deste README
├── resultados/                 saída do rodadas.js (fora do git)
└── .claude/skills/mini-cidade/
    ├── SKILL.md                o passo a passo que o Claude segue
    └── references/
        ├── formato-canal.md    como são os vídeos: pergunta, formatos, roteiro, estilo, tela, capa
        ├── roteiro.md          das 10 cidades ao roteiro e à lista de cenas
        ├── api.md              ganchos e funções dos cartuchos
        ├── dados-reais.md      números reais e efeitos de comportamento em regras
        └── exemplos/           9 cartuchos testados
```

---

## Limites conhecidos

- Não há cenas dentro das casas, só ruas, praça e vista geral.
- O mapa é sempre a mesma cidade com um rio. Ilha, vila ou cidade com praia exigem mudar `buildCity()` no motor.
- Até cerca de 2.600 pessoas aparecem na tela (a simulação aguenta mais, mas as excedentes não são desenhadas).
- A cidade gêmea roda separada (script ou link com `controle=1`), não lado a lado na mesma tela.
- Os resultados são de um modelo com hipóteses: servem para contar uma história com números, não para prever o futuro.
