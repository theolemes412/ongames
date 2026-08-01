COMO ADICIONAR UM JOGO
======================

1. Crie uma pasta aqui com o id do jogo, por exemplo:
   public/jogos/snake-attack/

2. Coloque os arquivos do jogo dentro dela (index.html, js, css, assets...).

3. Em src/data/games.ts, ajuste a entrada correspondente:
   entry: "/jogos/snake-attack/index.html"

Pronto, o card vira jogável em /jogar/snake-attack.

EMULADORES
==========
Mesma ideia, mas dentro de public/emuladores/<id>/index.html
e a entrada fica na lista `emuladores` em src/data/games.ts.
