# Site — Ohana Estúdio

Site estático (HTML, CSS e JS puros, sem build nem dependências). Para ver localmente:

```
python -m http.server 8765
# abra http://localhost:8765
```

Publicado pelo GitHub Pages (branch `main`, pasta raiz). Também funciona em qualquer hospedagem estática com HTTPS
(Netlify, Cloudflare Pages, GitHub Pages, Vercel…). O arquivo `_headers` já traz
os cabeçalhos de segurança no formato Netlify/Cloudflare.

## PWA (app instalável)

- `manifest.webmanifest`, ícones em `assets/icons/` e capturas em `assets/screenshots/`.
- `sw.js` guarda só arquivos do próprio site e mostra `offline.html` sem internet.
- **Ao alterar qualquer arquivo do site, aumente `VERSION` em `sw.js`** (ex.: `ohana-v2`)
  para os visitantes receberem a versão nova.
- `404.html` usa `<base href="/Ohana-Estudio/">`; com domínio próprio, troque por `/`.

## Antes de publicar (obrigatório)

1. **`js/config.js`** — preencha `whatsapp` e/ou `email`. Opcional: `youtubeVideoId`
   (vídeo em destaque) e `gaId` (Google Analytics 4; deixe vazio se não for usar).
2. **Páginas legais** — procure por `class="todo"` (aparece com fundo amarelo) e
   preencha: razão social/nome, CNPJ/CPF, endereço, e-mail de privacidade,
   provedor de hospedagem, prazos de retenção e as regras de remarcação/cancelamento.
   Revise com um(a) advogado(a): os textos foram escritos para as funções reais
   do site, mas não substituem orientação jurídica.
3. **Confirme os serviços** listados em `index.html` (seção "O que a gente faz").
   Eles foram deduzidos do Instagram do estúdio.
4. **Imagens** — o site usa composições gráficas próprias no lugar de fotos.
   Para usar fotos reais, coloque-as em `assets/img/` e siga os comentários no
   `index.html`. Use só imagens com autorização por escrito das pessoas
   retratadas (e dos responsáveis, no caso de menores) e sempre preencha o `alt`.
5. **Logotipo** — o wordmark "OHANA" foi recriado com a fonte Bowlby One.
   Se houver o arquivo oficial em SVG, ele pode substituir o texto.

## Privacidade, por design

- Nada opcional carrega antes do consentimento. Aceitar, recusar e personalizar
  têm o mesmo destaque; a escolha vale por 12 meses e pode ser alterada no rodapé.
- Analytics só carrega com consentimento **e** com `gaId` preenchido; sinais de
  publicidade desligados; cookies limitados a 13 meses; revogar apaga os cookies.
- YouTube só carrega após clique e consentimento de "Mídia externa", via
  `youtube-nocookie.com`.
- Fontes servidas do próprio domínio (sem Google Fonts externo).
- O formulário não envia dados a servidor: abre a mensagem no WhatsApp, e-mail
  ou Instagram do visitante. Coleta só nome, assunto e mensagem.
- CSP restritiva sem scripts ou estilos inline.

Se adicionar qualquer nova ferramenta (pixel, chat, formulário com backend),
atualize as Políticas de Privacidade e de Cookies e o aviso de consentimento.
