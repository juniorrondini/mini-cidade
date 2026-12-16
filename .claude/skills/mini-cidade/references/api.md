# API dos cartuchos

```js
SIM.registrar('id', api => {
  const { S, rnd, ri, pick, clamp, bell, mem, log, kill, caption, marco, addKey, isKey, herdeiro,
          pos, d2, hh, night, dur, stamp, data, ano, fmtR, feliz, amigos, salario, SAL, GOV, LEIS, VIS,
          W, H, B, COLS, ROWS, SPD, vr, lugar, seguir, THREE, scene, X, Z, SL, FH } = api;
  return { /* definição */ };
});
```

## Definição

| campo | o quê |
|---|---|
| `nome`, `tinta`, `desc` | nome no menu, cor (hex em texto) e explicação |
| `params` | lista `{id, rot, tipo:'num'|'tempo', val, min, max, step, un}`. `tempo` vira minutos (`un`: 60 horas, 1440 dias, 525600 anos). Os valores chegam em `e.cfg[id]` |
| `params` → `controle` | **convenção**: `{id:'controle', rot:'Cidade gêmea, sem a intervenção (1 = sim)', tipo:'num', val:0, min:0, max:1}`. Com `controle=1` o cartucho roda a mesma cidade **sem a intervenção** (o perigo existe, mas ninguém é avisado; ou a lei não é aplicada). `scripts/rodadas.js` usa isso pra rodar a gêmea de cada cidade |
| `mundo` | opcional, aplicado ao começar do zero: `{carros:false, medicina:0..1, ano0:2026, mandato:4*365}`. `ano0` liga o calendário (HUD mostra "ANO 2031", logs com data); `mandato` é a duração do mandato em dias (o padrão do motor é 30) |
| `manchete` | nome do número principal do `resumo` (ex.: `'sobreviventes_pct'`). Os scripts destacam esse número e mostram a melhor e a pior cidade |

## Ganchos (todos opcionais, exceto `inicio` e `stats`)

O motor chama `def.gancho(...args, e)`, com `e` sempre por último. `e` tem `id`, `def`, `cfg`, `t0` e o que você guardar. Marque `e.fim = true` (ou `e.done`) quando acabar.

| gancho | quando | retorno |
|---|---|---|
| `inicio(e)` | ao soltar | — |
| `querer(p, e)` | toda vez que a rotina é calculada | destino: `'home'`, `'work'`, `'plaza'`, `'park'`, `'edge'` (sair da cidade), `'patrol'`, ou um nome seu resolvido em `destino` |
| `destino(p, g, e)` | destino com nome próprio | `{x,y}` |
| `chegou(p, g, e)` | chegou num destino próprio | `true` se tratou (ex.: `p.inside=true; p.at=predio`) |
| `agir(p, dt, e)` | a cada passo (dt em minutos de jogo) | `true` se você mesmo moveu a pessoa |
| `grupo(lugar, pessoas, e)` | a cada 10 min por grupo no mesmo lugar (casa, trabalho, `'plaza'`, `'park'`) | — |
| `conversa(a, b, e)` | `a` falou com `b`. Cada pessoa conversa **várias vezes por dia**: um efeito de 0,02 por conversa iguala a cidade inteira em semanas. Use efeitos pequenos (0,0005 a 0,003) | — |
| `hora(n, e)` | a cada hora (`n=1`) ou 1x por dia no modo rápido (`n=24`) | — |
| `dia(e)` | virada do dia (nos dois modos). Bom lugar pra crença, mercado, obras e marcos | — |
| `diaRapido(pessoas, e)` | só no modo rápido (1 dia/s ou mais), 1x por dia | — |
| `passo(e)` | a cada passo do modo lento (não roda no modo rápido) | — |
| `rapidoAte(e)` | | minuto de jogo em que começa o **momento decisivo** (ex.: 3 dias antes do impacto). Dali até devolver `null` o motor anda em passos fixos de 2 min, na tela e nos scripts |
| `crise(e)` | prefeitura, a cada 6h | `{tipo, g:0..1, leis:['quarentena','mascara','toque','patrulha','evacuar']}`. `g` alto também aumenta crimes e derruba a aprovação: use valores altos só perto do clímax |
| `plataforma(c, e)` | em cada eleição, pra cada candidato | texto curto da promessa sobre o evento ("bunker para todos, imposto de 3%"). Aparece no log, no painel e nas `votacoes`. Guarde o compromisso no candidato (`c.minhaPromessa = ...`) pra cumprir depois |
| `voto(v, c, e)` | eleitor `v` avaliando o candidato `c` | número somado à nota (≈ ±25 pesa bastante) |
| `legenda(e)` | HUD | texto da linha embaixo do "ANO 2031" (ex.: "impacto: 22 de janeiro de 2036 · faltam 3 anos · prefeito Roberto") |
| `barra(e)` | HUD | os **4 a 5 números da barra de baixo**: `[[rótulo, valor], ...]`. Sem isso, a barra mostra população, felicidade etc. |
| `stats(e)` | HUD (quadro do evento), painel, resultado | `[[rótulo, valor, destaque?], ...]` |
| `serie(e)` | 1x por dia | `{'acreditam (%)': 62, ...}`: vira gráfico no painel e curva nos scripts. `null` pra parar |
| `resumo(e)` | scripts e fim | objeto só com **números** e nomes em `snake_case` (`sobreviventes_pct`, `mortos_que_nao_acreditavam`...). É o que `rodadas.js` compara entre as 10 cidades e as gêmeas. Inclua recortes por grupo |
| `cor(p, e)` / `cabeca(p, e)` | desenho | cor da roupa (modo "cores por estado") / da pele (sempre) |
| `humor(p, e)` | felicidade | soma (negativo = triste). Felicidade média baixa derruba a aprovação e gera protestos: use valores moderados |
| `status(p, e)` / `pensa(p, e)` | ficha e balão | texto |
| `pino(e)` | marcador no mapa | `{x, y, h, txt}` (ex.: contagem regressiva sobre a praça) |
| `visual(e, agora)` / `remover(e)` | efeitos 3D por quadro / limpar ao tirar | — |

## Pessoa (`p`)

`id, name, first, sx ('f'|'m'), age, job, work, home, at, inside, x, y, goal, alive, fled, why`
Traços 0–100: `cet` (ceticismo), `medo`, `fe`, `cor` (coragem), `soc` (sociável), `agr` (agressividade), `hab` (habilidade no trabalho), `saude`, `ob` (0–1, sorteio de obediência).
Vida: `par` (parceiro), `mae`, `pai`, `kids`, `am` (amizades `{id: pontos}`, 6+ = amigo), `din` (dinheiro), `enterrou`, `amores`, `luto` (0–1), `grupos` (ids), `sit` (situação), `hist` (história), `tl` (linha do tempo), `preso` (minuto de soltura), `mayor`, `herdou` (nomes de quem ela continuou a história).
`work.type`: escola, hospital, escritório, prefeitura, delegacia, fábrica, mercado, padaria, loja, restaurante, farmácia, oficina. `home.type`: `casa` ou `prédio`.

## Utilidades

- `S.people`, `S.homes`, `S.works`, `S.t` (minutos desde o início), `S.evs`, `S.gov` (`mayor`, `ap` aprovação, `laws`, `votacoes`), `S.mundo`, `S.hist` (um registro por dia: `pop, feliz, pat, pib, desemp, crimes, aprov`).
- `kill(p, motivo)` cuida de luto, herança, cemitério, aprovação e **herdeiro de personagem**. Fugir: `p.flee = true` + `querer` → `'edge'`.
- `addKey(p, papel, cor, {segue:true})` cria um personagem-chave (rótulo na tela, botão em Personagens, linha do tempo no dossiê). Com `segue:true`, quando ele morre a história **continua com um herdeiro** (filho mais velho, neto, par, alguém da casa ou melhor amigo) e o motor registra "A história de X continua com a filha, Y, de 21 anos". `herdeiro(p)` devolve `{p, rel}` sem mudar nada.
- `mem(p, texto)` linha do tempo da pessoa e balão. `log(texto)` diário. `caption(TEXTO, cor)` letreiro grande na tela **e** marco. `marco(texto, cor)` marco sem letreiro (vai pro painel, pro dossiê e pro roteiro: use pras viradas da história, com nome, idade e número).
- `data(t, longa)` → "22/01/2036" ou "22 de janeiro de 2036"; `ano(t)` → 2036 (precisam de `mundo.ano0`). `dur(min)` → "3 anos". `stamp()` → data e hora do log.
- `feliz(p)` felicidade 0–100 da pessoa; `amigos(p)` amigos vivos; `fmtR(v)` dinheiro ("R$ 45 mil").
- `salario(p)` quanto a pessoa ganha por dia (0 se não trabalha; o motor paga isso todo dia em `p.din`). `SAL` é a tabela por tipo de trabalho. Pra mudar o emprego de alguém: tire de `p.work.occ`, troque `p.work` e `p.job` (`'desempregado(a)'`, `'trabalha: loja'`). Quem trabalha na escola só é professor se `p.job=='professor(a)'`. O motor não demite nem contrata adultos sozinho: se o tema mexe com trabalho, faça um mercado de trabalho no cartucho que rode **nas duas cidades** (veja `renda_basica.js`).
- Números em `stats` e `barra` podem ser texto com vírgula ("92,8%", "1.250"): os scripts entendem os dois formatos.
- `GOV.lei('quarentena')`, `GOV.obedece(p)`.
- `VIS.burst(x, y, cor, raio, ms)` faz um anel no chão. `VIS.clock(true)` liga o relógio da praça; `VIS.meteor(e, agora)` e `VIS.impact(e)` usam `e.impact`, `e.x`, `e.y`, `e.r`.
- `lugar('praca'|'parque'|'prefeitura'|'delegacia')` devolve o bloco ou o prédio (prédios têm `.door`, `.cx`, `.cy`).
- `hh()` é a hora do dia, `night()` vale das 20h às 5h, `vr(p, lista)` escolhe uma frase que muda com o tempo. `seguir(p)` aponta a câmera pra pessoa.
- `d2(a, b)` é a distância ao quadrado em quadras, `pos(p)` dá a posição (a porta, se estiver dentro).

## Rodar sem a tela (scripts e testes)

Pra conferir um cartucho: `node scripts/verificar.js <id> 2a` (sorteios, a mesma semente duas vezes, o link da tela e o que o vídeo precisa).

No navegador, `SIM.nova(cenario, cfg, semente, pop)` começa uma cidade pausada (cfg na unidade do menu, ex.: `{prazo:10}` = 10 anos), `SIM.avancar(dias)` roda rápido, `SIM.resultado()` devolve números e `SIM.dossie()` devolve tudo (marcos, logs, linhas do tempo, votações). `SIM.tela=false` desliga o desenho. Os scripts `testar.js` e `rodadas.js` fazem isso por você.

Pra gravar (é o que `scripts/gravar.js` usa): `SIM.velocidade('20min')`, `SIM.camera('seguir',{papel:'A super',rad:22,el:.7})` (ou `'cinema'`, `'geral'`) e `SIM.quadros(n,fps)` avança n quadros com tempo fixo, sem depender do relógio do computador.

Campo visual: `p._alt` (0 a ~3) levanta a pessoa do chão, pra quem voa. A sombra fica no chão e a câmera de seguir sobe junto.

Efeitos de cena (veja `super_imortal.js`): no gancho `visual(e,now)` crie objetos com `THREE` e `scene` (fogo, fumaça, raios, brilho) e posicione com `posV(p)` e `altV(p)`, que devolvem a posição **desenhada** (no momento decisivo a cidade anda de 2 em 2 min e a tela desliza entre um passo e outro). Efeitos disparados pela simulação (um raio na hora de uma morte) vão numa fila e ganham o relógio `now` na primeira vez que `visual` roda; não crie nada quando `SIM.tela===false`. Efeito nunca sorteia com `rnd()`.

Para uma cena de ação que vai ser filmada (um resgate, um confronto): decida o resultado no dia (com `rnd()`), marque a hora em `e`, e faça o trecho virar momento decisivo em `rapidoAte`. Quem participa fica parado no lugar pelo gancho `agir(p,dt,e)` (devolva `true`), e o que acontece minuto a minuto vai no gancho `passo(e)`, que roda a cada passo de tempo; chame o mesmo `passo` dentro de `dia` pra que o modo rápido também resolva.

A mesma semente repete a mesma história: o sorteio da simulação (`rnd`) é separado do sorteio visual (câmera e carros). Por isso, **dentro dos cartuchos, nunca use `Math.random`**. E nunca chame `rnd()` dentro da comparação de um `sort`: sorteie a nota de cada item antes (`const nota=new Map(lista.map(p=>[p,p.fe+rnd()*20]))`) e ordene por ela (`lista.sort((a,b)=>nota.get(b)-nota.get(a))`).
