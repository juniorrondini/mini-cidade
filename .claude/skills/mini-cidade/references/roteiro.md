# Do resultado ao roteiro do vídeo

Use depois que o cartucho estiver testado. Leia antes `formato-canal.md` (estrutura e estilo). Regra fixa: **todo número e todo nome do roteiro sai dos arquivos da simulação**. Não invente, não arredonde para "dar história". Se a simulação não gerou uma virada boa, mude o cartucho e rode de novo.

## 1. Rodar as 10 cidades

```bash
node scripts/verificar.js <id> 2a                       # zero falhas antes de gastar tempo com o roteiro
node scripts/rodadas.js <id> <duração> 10               # ex.: meteoro_aviso 11a 10, renda_basica 10a 10
```
Os scripts ligam o servidor sozinhos. Pra gravar, ligue `node serve.js` em segundo plano.
- Duração: `30` (dias), `6m` (meses) ou `10a` (anos). Rode um pouco além do momento decisivo (ex.: 10 anos de aviso → `11a`).
- `--p id=valor` muda um parâmetro, `--pop 500` muda a população, `--semente 21` começa de outra semente.
- Se o cartucho tem o parâmetro `controle`, cada cidade roda também a **gêmea** (mesma semente, sem a intervenção).
- 1.000 pessoas por 11 anos: cerca de 1 minuto e meio para 10 cidades mais 10 gêmeas.

A saída tem a tabela (média, menor, maior, gêmea, "com > gêmea em X de 10") e a pasta `resultados/<id>-<data>/`:
- `resumo.json`: todos os números de todas as cidades.
- `rodada-<semente>.json` e `gemea-<semente>.json`: o **dossiê** de cada cidade. Tem `marcos` (as viradas em ordem), `linhas_do_tempo` (cada personagem-chave com história, traços e tudo o que viveu), `votacoes` (candidatos, promessas e %), `prefeitura` e `logs`.

## 2. Escolher a cidade que vai ser contada

O vídeo conta **uma** cidade em detalhe e depois resume as outras nove. Escolha a cidade que:
1. tem o resultado perto da média (assim a história representa o experimento), **ou** é a mais dramática, desde que o vídeo diga isso;
2. tem mais marcos com nomes do elenco e pelo menos uma ironia (quem avisou morre, o cético sobrevive, o herdeiro vira prefeito);
3. tem o elenco vivo por bastante tempo, ou passando a história para herdeiros.

Leia os `marcos` de 3 ou 4 candidatas e escolha. Diga ao usuário qual escolheu e por quê.

## 3. Montar a linha do tempo

Do dossiê escolhido, separe de 12 a 20 **batidas**. Cada uma tem data, quem, o quê e um número:
- de `marcos`: as viradas (aviso, primeiro abrigo, falso profeta, alarme falso, sinal, lista, impacto, herdeiros);
- de `linhas_do_tempo`: o que aconteceu com cada personagem (mudou de ideia, comprou vaga, perdeu o emprego, morreu);
- de `votacoes`: quem ganhou, com quantos % e prometendo o quê;
- da `serie` do evento: a curva (crença 70% → 8% → 94%).

Para cada 2 ou 3 batidas, encaixe **um fato real** com ano e lugar, de preferência os que estão no comentário do topo do cartucho ou numa pesquisa nova. Escreva "aproximado" quando for.

## 4. Escrever a narração

Siga a estrutura de `formato-canal.md` §3 e o estilo de §4. Modelo pra preencher (troque tudo entre colchetes pelos dados da simulação):

```
[GANCHO] Eu [verbo: avisei/soltei/proibi] [N] pessoas [premissa com número e prazo].
[Resultado chocante sem a resposta]. Então, [PERGUNTA]?

[REGRAS] Cada bonequinho desses tem casa, emprego, família e um jeito de pensar.
Eu não programei [quem acredita / quem vota em quem / ...]. [Dado real 1, com fonte].
E eu rodei a mesma cidade, com as mesmas pessoas, [sem a intervenção]. E rodei isso 10 vezes.

[ELENCO] Vou acompanhar [3–5 pessoas]: [Nome], [idade], [traço]. ... Guarda esse nome.

[LINHA DO TEMPO] Dia zero. [batida]. [número].
[Data]. [batida] ... E isso não é coisa só de cidade simulada. [fato real com ano e lugar].
... Será que [pergunta do meio]?
... A história dele continua com [herdeiro], de [idade].

[DESFECHO] [Data do momento decisivo]. [O que acontece]. [Total].
Dos [mortos/afetados], [recorte 1]. [recorte 2]. E [personagem]? [destino]. [ironia].

[GÊMEA] Agora, e se [sem a intervenção]? Na mesma cidade, [número da gêmea]. [A intervenção salvou/custou X].

[10 CIDADES] Mas uma simulação só pode ser sorte. Nas outras nove: na melhor, [..]; na pior, [..].
Na média das 10, [manchete] contra [gêmea]. Em todas as 10, sem exceção, [padrão].
E aqui tem uma coisa que eu não esperava: [achado].

[LIÇÃO] Então, [PERGUNTA]? [Resposta em 1 frase]. [Frase de efeito com inversão].
Lembrando: isso é uma simulação baseada em dados reais. Não é previsão nem conselho.
E você, [pergunta pessoal ao espectador]? Comenta aqui embaixo.
```

Tamanho: 1.700 a 2.100 palavras dão 12 a 14 minutos.

## 5. Conferir antes de entregar

- [ ] Cada número e nome do roteiro aparece no dossiê ou no `resumo.json` (cite a fonte ao lado, em comentário, na primeira versão).
- [ ] O gancho faz a pergunta e o fim responde a mesma pergunta.
- [ ] Há cidade gêmea e "as outras nove", com melhor, pior, média e um "em X de 10".
- [ ] Há pelo menos 4 fatos reais com fonte, e "aproximado" quando for estimativa.
- [ ] O elenco tem nome e idade na primeira aparição, e cada um tem um destino no fim.
- [ ] Tem a frase "não é previsão nem conselho".

## 6. O que entregar ao usuário

1. O **roteiro** com marcações de tempo aproximadas (`[0:00]`, `[0:30]`…).
2. A **lista de cenas pra gravar**: para cada bloco, a data da simulação, o que mostrar (visão geral, seguir fulano, letreiro) e o link da cidade: `http://localhost:2800/#cenario=<id>&semente=<n>&pop=<pop>` (mais `&param=valor` se mudou algum, `&controle=1` pra gêmea).
3. **Três títulos** nos padrões do canal e o **texto da capa** (2 a 4 palavras + número).

## Como gravar a mesma história que está no roteiro

- Abra o link da cidade escolhida (mesma semente, população e parâmetros). Ela começa pausada.
- Use **só velocidades de 1 dia/s pra cima** até o momento decisivo. Ali a cidade desacelera sozinha ("MOMENTO DECISIVO") e depois volta a acelerar. Desse jeito a tela repete exatamente o que os scripts calcularam.
- Velocidades em minutos (2 min/s, 20 min/s, 1 h/s) fora do momento decisivo mudam a história dali pra frente. Para closes, **pause** (Espaço), gire a câmera, use "Seguir alguém" e grave: pausado, nada muda.
- "H" esconde a interface. Nos vídeos do canal a interface aparece, então normalmente deixe ligada.

## Gravar sozinho (scripts/gravar.js)

Grava o vídeo sem abrir janela (usa a placa de vídeo, a máquina continua livre) a partir de uma lista de cenas:

```
node scripts/gravar.js resultados/videos/<nome>/cenas.json
```

```json
{ "cenario":"super_imortal", "semente":2, "pop":1000, "params":{}, "largura":1280, "altura":720, "fps":30, "saida":".",
  "cenas":[
    {"dia":3, "hora":7.8, "segundos":8, "velocidade":"2min", "camera":"seguir", "papel":"A super", "zoom":22, "altura":.7,
     "legenda":"Frases da narração. Uma de cada vez na tela.", "audio":"narracao/01.mp3"} ] }
```

- Cada cena recomeça a cidade com a mesma semente, roda rápido até o dia e grava a partir da `hora` (7.5 = 7h30). Prefira `"data":"24/12/2051"` (a data do marco no dossiê) a `"dia"`: o calendário da cidade não tem 29 de fevereiro, então contar dias pelo calendário de verdade erra alguns dias depois de décadas.
- Em velocidade de dias, comece **3 dias antes** do marco: ele aparece perto de 1,5 s de cena (o gravador aquece 1,5 s antes de gravar).
- `velocidade`: `2min`, `20min`, `1h`, `5h`, `1dia`, `1mes`, `1ano`, ou qualquer valor em minutos por segundo, como `6min` (bom pra cenas de ação dentro de um momento decisivo: 3 passos de 2 min por segundo). `camera`: `seguir` (com `papel`, igual ao personagem-chave, ou `id`), `cinema` ou `geral`. `zoom` é a distância da câmera e `altura` o ângulo (0.3 rasante, 1.2 de cima).
- A cena bate com o relatório quando começa num dia inteiro rodado rápido e grava em velocidade de dias, ou quando cai num **momento decisivo** (`rapidoAte`). Por isso, um evento que vai ser filmado de perto deve marcar esse trecho como momento decisivo.
- Com `audio`, a cena dura o tempo da narração (no mínimo `segundos`). Sem áudio, sai muda, só com a legenda. No fim tudo vira `video.mp4` na pasta `saida`.
- Velocidade: uns 2 a 4 segundos de trabalho por segundo de vídeo (720p, 30 fps).

### Narração

- **ElevenLabs** (melhor voz; precisa do plugin `elevenlabs` conectado com `/mcp`): gere a fala de cada cena com `creative_generate_speech` (uma geração por cena, `generations_count: 1`, modelo `eleven_multilingual_v2`, a voz escolhida pelo usuário ou uma pt-BR de `creative_list_voices`). Antes, calcule o custo com `estimate_only` (cerca de 1 crédito por letra) e confira o saldo com `account_get_usage`. Baixe cada `download_url` para `narracao-eleven/01.mp3`, `02.mp3`... ao lado do `cenas.json` e ponha `"audio"` em cada cena.
- **Voz do Windows** (grátis, sem internet, mais robótica): `node scripts/narrar.js <cenas.json>` narra as legendas com a voz "Maria" e liga os áudios às cenas.
- Depois é só rodar `node scripts/gravar.js <cenas.json>`: cada cena dura o tempo da fala (ou `segundos`, se for maior). Deixe `segundos` grande o bastante para a ação da cena acontecer.
