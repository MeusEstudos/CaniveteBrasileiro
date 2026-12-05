# 🧰 Canivete Brasileiro

> O jeitinho brasileiro de resolver problemas: um catálogo pessoal e inteligente de ferramentas, métodos e soluções.

![Canivete Brasileiro](og-image.png)

PWA instalável, **mobile-first** e **100% offline**, feito em HTML, CSS e JavaScript puros (sem build e sem dependências).

## Funcionalidades

- **Catálogo inicial** com 48 ferramentas em 5 categorias (Estratégia, Produtividade, UX e Produto, Ágil e Projetos, Qualidade e Operações), cada uma com descrição, tags e link de referência.
- **CRUD completo**: adicionar, editar e excluir ferramentas (com confirmação de segurança).
- **Busca inteligente por tags**: digite um problema ou escolha uma ou mais tags; os resultados aparecem na hora, ordenados pelas ferramentas que mais combinam. A busca também olha nome, descrição, categoria e o seu diário.
- **Favoritas**: marque com a estrela e acesse pela aba dedicada.
- **Diário de soluções**: em cada ferramenta, o botão *“Registre como você usou”* guarda qual problema foi resolvido e como ela ajudou. Há também uma visão geral de todo o diário.
- **Compartilhamento**: Web Share API no celular; no computador, janela com *copiar texto*, WhatsApp e e-mail. A mensagem traz os detalhes da ferramenta e um convite para conhecer o Canivete Brasileiro.
- **Offline**: Service Worker com cache do app e dados em IndexedDB (com reserva automática em LocalStorage). Selo discreto de “Modo offline” e confirmações de salvamento local.
- **Backup**: exportar e importar tudo em JSON; restaurar o catálogo inicial.

## Onde os dados ficam salvos

Tudo o que você cadastra (ferramentas, edições, favoritas e registros do diário) fica salvo **somente no navegador do aparelho que você está usando**. Não existe servidor nem conta: nada é enviado para a internet.

- **Onde exatamente:** no banco **IndexedDB** do navegador, chamado `canivete-brasileiro`, com três tabelas: `tools` (ferramentas e favoritas), `uses` (diário de soluções) e `meta` (controle interno, como a versão do catálogo inicial).
- **Reserva:** se o navegador não oferecer IndexedDB (por exemplo, em algumas janelas anônimas), o app usa o **LocalStorage**, nas chaves `canivete-brasileiro:tools`, `canivete-brasileiro:uses` e `canivete-brasileiro:meta`.
- **O catálogo inicial** vem do arquivo `js/seed.js` e é copiado para o IndexedDB na primeira vez que o app abre. Depois disso, o que vale é a cópia salva no aparelho.
- **Cache do Service Worker:** guarda apenas os arquivos do app (HTML, CSS, JS, fontes e ícones) para funcionar offline. Ele não guarda seus cadastros.

**Cuidados importantes**

- Os dados **não sincronizam** entre aparelhos ou navegadores: o celular e o computador têm catálogos separados.
- **Limpar os dados de navegação/do site**, desinstalar o app em alguns sistemas ou usar janela anônima **apaga os cadastros**.
- Para guardar uma cópia ou levar os dados para outro aparelho, use **Ajustes → Exportar backup** (gera um arquivo `.json`) e depois **Importar backup** no outro aparelho.
- Para ver os dados no computador: abra as ferramentas do desenvolvedor (F12) → aba *Application* (Chrome/Edge) ou *Armazenamento* (Firefox) → *IndexedDB* → `canivete-brasileiro`.

## Estrutura

```
index.html            página única (rotas por hash: #/, #/favoritas, #/diario, #/nova, #/ferramenta/:id…)
manifest.json         manifesto PWA
sw.js                 service worker (cache offline)
css/styles.css        estilos (paleta Brasil terrosa, textura de papel)
js/seed.js            catálogo inicial
js/db.js              armazenamento local (IndexedDB, com reserva em LocalStorage)
js/app.js             interface e lógica
fonts/                Fraunces e Nunito (SIL Open Font License)
icons/                logotipo SVG e ícones PWA (192, 512 e maskable)
favicon.ico/.svg, apple-touch-icon.png, og-image.png (1200×630)
screenshots/          capturas usadas no manifesto
```

## Rodar localmente

Qualquer servidor estático serve. Por exemplo:

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

O Service Worker só funciona em `https://` ou `localhost`.

## Publicar no GitHub Pages

Em **Settings → Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`. O app ficará em `https://meusestudos.github.io/canivete-brasileiro/`.
Se publicar em outro endereço, atualize as URLs absolutas de `og:url`, `og:image` e `twitter:image` no `index.html` (as redes sociais exigem URL absoluta para a prévia).

Ao alterar arquivos do app, aumente `VERSION` em `sw.js` para que os usuários recebam a atualização (o app mostra o aviso “Nova versão disponível”).

## Paleta

| Cor | Hex |
| --- | --- |
| Verde-musgo | `#2D4F3E` / `#3A6351` |
| Ocre | `#D99B26` / `#E0A938` |
| Azul-anil | `#264653` / `#2B5B6C` |
| Areia | `#F7F5F0` / `#EAE5D9` |
