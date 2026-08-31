# ETERNAL — LORAC

Experiência visual de aniversário feita com React, Canvas e CSS 3D.

## Site publicado

https://danones2.github.io/Happy-birthday-Lorac/

## Rodar no computador

Requer Node.js 22 ou mais recente.

```bash
npm install
npm run dev
```

Depois, abra o endereço exibido no terminal.

## Alterar o conteúdo

- Interface e tempos: `app/page.tsx`
- Visual, cores e animações: `app/globals.css`
- Fotos e vídeos: `public/memories/`

Para trocar uma memória sem editar o código, substitua o arquivo mantendo o mesmo nome.

## Gerar a versão final

```bash
npm run build
```

Para gerar exatamente a versão estática usada no GitHub Pages:

```bash
npm run build:pages
```
