# Mini cidade

Simulador de cidade 3D com moradores de personalidade sorteada. Antes de qualquer pedido sobre a cidade, eventos ou simulações, use a skill `mini-cidade` (em `.claude/skills/mini-cidade/`): ela explica o motor, a API dos cartuchos, como usar dados reais e traz sete exemplos testados.

- Rodar: `node serve.js`, depois abra http://localhost:2800 (cidade) e http://localhost:2800/#painel (painel).
- Scripts (`npm install` uma vez): `node scripts/verificar.js <id>` confere um cartucho; `node scripts/rodadas.js <id> 10a 10` roda 10 cidades com as gêmeas. Eles ligam o servidor sozinhos.
- Eventos novos são arquivos em `cartuchos/`, ligados no fim do `index.html`.
- Responda ao usuário em português do Brasil, de forma simples: ele não é programador.
