# KDu9 Voz Viva Muse

Extensão para o Firefox do computador, do **Projeto Linux KDu**, que dá autoplay nas falas da IA no Muse, sem você ter que clicar em nada.

Cada resposta nova toca sozinha, em fila, sem repetir áudios antigos e sem retomar pausa manual. Ao abrir ou recarregar a página, as falas antigas não tocam: só as novas.

Funciona somente em [muse.ai](https://muse.ai), sem rede e sem ler a conversa.

## Instalar

Instale pela loja oficial da Mozilla, num clique:
**https://addons.mozilla.org/pt-BR/firefox/addon/kdu9-voz-viva-muse/**

Depois abra o Muse e converse: a voz toca sozinha.

## Observações

- É só para o **Firefox do computador** (Windows, Mac ou Linux). No celular não funciona.
- A extensão reconhece o botão **"Reproduzir"**, então o Muse precisa estar em português.
- Para funcionar em janela privativa, permita em `about:addons` → KDu9 Voz Viva Muse → "Funcionar em janelas privativas" → Permitir.

## Como funciona

A extensão observa a página do Muse e, quando uma fala nova da IA aparece, dá autoplay nela. Se chegarem duas respostas seguidas, elas tocam em fila, uma depois da outra. Pausa manual é respeitada: ela não retoma sozinha. O código é aberto e pequeno: `manifest.json` e `ponte.js`, sem nenhuma chamada de rede.

## Versões

- **1.6.6** — Versão listada publicamente na loja da Mozilla (ícone e licença MIT).
- **1.6.3** — Ao abrir ou recarregar a página, as falas antigas não tocam mais sozinhas.
- **1.6.2** — Nome oficial KDu9 Voz Viva Muse.
- **1.6.1** — Primeira versão assinada pela Mozilla (distribuição própria, não listada na loja).

---

Projeto Linux KDu — implementar sempre e distribuir para eternizar. 🐧
