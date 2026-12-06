![Canivete Brasileiro: o jeitinho brasileiro de resolver problemas](og-image.png)

# 🧰 Canivete Brasileiro

[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-nc-sa/4.0/)

> O jeitinho brasileiro de resolver problemas: um catálogo pessoal e inteligente de ferramentas, métodos e soluções.

O nome reflete a criatividade, a versatilidade e o famoso "jeitinho" brasileiro de encontrar soluções práticas e engenhosas para problemas do dia a dia. O app é um PWA instalável, **mobile-first** e **100% offline**, feito em HTML, CSS e JavaScript puros: não tem etapa de build, não tem framework e não tem dependências para rodar.

- **Endereço previsto:** https://meusestudos.github.io/CaniveteBrasileiro/ (após ativar o GitHub Pages, veja [Publicação](#publicação-no-github-pages))
- **Versão atual:** 1.0.3
- **Repositório:** https://github.com/MeusEstudos/CaniveteBrasileiro

## Sumário

1. [Funcionalidades](#funcionalidades)
2. [Onde os dados ficam salvos](#onde-os-dados-ficam-salvos)
3. [Estrutura de arquivos](#estrutura-de-arquivos)
4. [Como funciona por dentro](#como-funciona-por-dentro)
5. [Rodar localmente](#rodar-localmente)
6. [Publicação no GitHub Pages](#publicação-no-github-pages)
7. [Manutenção manual (passo a passo)](#manutenção-manual-passo-a-passo)
8. [Identidade visual](#identidade-visual)
9. [Créditos](#créditos)
10. [Licença](#licença)

## Funcionalidades

| Funcionalidade | Como funciona |
| --- | --- |
| **Catálogo inicial** | 48 ferramentas em 5 categorias (Estratégia, Produtividade, UX e Produto, Ágil e Projetos, Qualidade e Operações), cada uma com descrição, tags e link de referência. |
| **Cadastro completo (CRUD)** | Adicionar (botão **Nova**), editar e excluir ferramentas. A exclusão pede confirmação e também apaga os registros do diário daquela ferramenta. |
| **Busca inteligente por tags** | Digite um problema ou escolha tags. Os filtros se somam: a lista mostra só as ferramentas que têm **todas** as tags escolhidas, na categoria escolhida e com as palavras digitadas. A nuvem de tags mostra **apenas as tags que existem nas ferramentas exibidas no momento**, então qualquer tag clicada sempre filtra e nunca deixa a lista vazia. A busca por texto também olha nome, descrição, categoria e o diário. |
| **Favoritas** | Estrela em cada ferramenta e aba **Favoritas** dedicada (com os mesmos filtros). |
| **Diário de soluções** | Na página de cada ferramenta, o botão **"Registre como você usou"** guarda qual problema foi resolvido, como ela ajudou e quando. A aba **Diário** mostra todos os registros, com busca. |
| **Compartilhamento** | No celular, abre o compartilhamento nativo (Web Share API). No computador, abre uma janela com **Copiar texto**, WhatsApp e e-mail. A mensagem traz nome, descrição, categoria, tags, link, o último uso registrado e um convite para conhecer o Canivete Brasileiro com o link do app. |
| **Offline** | Service Worker guarda os arquivos do app; os dados ficam no IndexedDB. Selo "Modo offline" no topo e avisos de salvamento local. |
| **Backup** | Em **Ajustes**: exportar e importar tudo em JSON e restaurar ferramentas iniciais que foram excluídas. |
| **Instalação** | Em **Ajustes** há o botão de instalar (Chrome/Edge/Android) ou a instrução para iPhone/iPad. |
| **Prévia ao compartilhar o link** | Metatags Open Graph e Twitter com a imagem `og-image.png` (1200×630). |

## Onde os dados ficam salvos

Tudo o que você cadastra (ferramentas, edições, favoritas e registros do diário) fica salvo **somente no navegador do aparelho que você está usando**. Não existe servidor nem conta: nada é enviado para a internet. A mesma explicação aparece no app, em **Ajustes → Onde seus dados ficam salvos**.

- **Onde exatamente:** no banco **IndexedDB** do navegador, chamado `canivete-brasileiro`, com três tabelas:
  - `tools`: ferramentas `{ id, name, description, link, category, tags[], favorite, createdAt, updatedAt }`
  - `uses`: diário de soluções `{ id, toolId, problem, how, date, createdAt }`
  - `meta`: controle interno `{ key, value }` (por exemplo, `seedVersion`, que indica que o catálogo inicial já foi carregado)
- **Reserva:** se o navegador não oferecer IndexedDB (por exemplo, em algumas janelas anônimas), o app usa o **LocalStorage**, nas chaves `canivete-brasileiro:tools`, `canivete-brasileiro:uses` e `canivete-brasileiro:meta`.
- **Catálogo inicial:** vem do arquivo `js/seed.js` e é copiado para o IndexedDB na primeira vez que o app abre. Depois disso, o que vale é a cópia salva no aparelho.
- **Cache do Service Worker:** guarda apenas os arquivos do app (HTML, CSS, JS, fontes e ícones) para funcionar offline. Ele não guarda seus cadastros.

**Cuidados importantes**

- Os dados **não sincronizam** entre aparelhos ou navegadores: o celular e o computador têm catálogos separados.
- **Limpar os dados de navegação/do site**, desinstalar o app em alguns sistemas ou usar janela anônima **apaga os cadastros**.
- Para guardar uma cópia ou levar os dados para outro aparelho, use **Ajustes → Exportar backup** (gera um arquivo `.json`) e depois **Importar backup** no outro aparelho.
- Para ver os dados no computador: abra as ferramentas do desenvolvedor (F12) → aba *Application* (Chrome/Edge) ou *Armazenamento* (Firefox) → *IndexedDB* → `canivete-brasileiro`.

## Estrutura de arquivos

```
CaniveteBrasileiro/
├── index.html               Página única: topo, navegação, rodapé (autoria e badge da licença), diálogo e metatags
├── LICENSE.md               Licença CC BY-NC-SA 4.0 (cabeçalho de autoria e texto legal oficial)
├── manifest.json            Manifesto do PWA (nome, cores, ícones, atalhos e capturas de tela)
├── sw.js                    Service Worker: cache dos arquivos para uso offline
├── css/
│   └── styles.css           Todos os estilos (variáveis de cor/fonte em :root, mobile-first)
├── js/
│   ├── seed.js              Catálogo inicial (48 ferramentas) e nomes das categorias
│   ├── db.js                Armazenamento local (IndexedDB, com reserva em LocalStorage)
│   └── app.js               Telas, busca, favoritas, diário, compartilhamento, rotas e PWA
├── fonts/                   Fraunces (títulos) e Nunito (textos), com as licenças OFL
├── icons/
│   ├── logo.svg             Logotipo vetorial (fonte de todos os ícones)
│   ├── badge-cc-by-nc-sa.svg  Badge da licença usado no rodapé (local, para funcionar offline)
│   ├── icon-192.png         Ícone PWA 192×192
│   ├── icon-512.png         Ícone PWA 512×512
│   ├── icon-maskable-192.png  Ícone "maskable" 192×192 (Android recorta no formato do sistema)
│   └── icon-maskable-512.png  Ícone "maskable" 512×512
├── favicon.svg              Favicon vetorial simplificado
├── favicon.ico              Favicon 16, 32 e 48 px
├── apple-touch-icon.png     Ícone 180×180 para iPhone/iPad
├── og-image.png             Imagem de compartilhamento 1200×630 (thumbnail)
├── screenshots/             Capturas usadas pelo manifesto na tela de instalação
├── scripts/
│   ├── gerar-assets.js      Regera ícones, favicon e og-image a partir do logo
│   └── og-template.html     Layout da og-image
└── .nojekyll                Faz o GitHub Pages servir os arquivos sem processá-los
```

## Como funciona por dentro

**Rotas (por hash, em `js/app.js`):**

| Rota | Tela |
| --- | --- |
| `#/` | Catálogo com busca, tags e categorias |
| `#/favoritas` | Só as favoritas |
| `#/ferramenta/<id>` | Detalhe da ferramenta, compartilhar, editar, excluir e diário |
| `#/nova` | Cadastrar ferramenta |
| `#/editar/<id>` | Editar ferramenta |
| `#/diario` | Todos os registros do diário |
| `#/ajustes` | Instalação, onde os dados ficam, backup, restaurar catálogo e informações |

**Fluxo de inicialização:** `app.js` abre o armazenamento (`CaniveteDB`), carrega o catálogo inicial na primeira vez (`seedIfNeeded`), lê ferramentas e diário para a memória (`state`), desenha a tela da rota atual e registra o Service Worker.

**Busca (`search` em `js/app.js`):** aplica, nesta ordem, o escopo (favoritas), a categoria, as tags selecionadas (todas precisam estar na ferramenta) e as palavras digitadas (todas precisam aparecer no nome, nas tags, na categoria, na descrição ou no diário). A pontuação só define a ordem em "Mais relevantes". Comparações ignoram acentos e maiúsculas.

**Nuvem de tags (`renderTagArea`):** é montada a partir das ferramentas que estão na lista naquele momento, sem as tags já selecionadas. Tags de ferramentas excluídas ou editadas somem sozinhas, e tags selecionadas que deixaram de existir são removidas do filtro.

**Service Worker (`sw.js`):** na instalação, baixa os arquivos listados em `SHELL`. Páginas são buscadas primeiro na rede e, sem internet, no cache. Os demais arquivos saem do cache e são atualizados em segundo plano. Quando há versão nova, o app mostra "Nova versão disponível" com o botão **Atualizar**.

## Rodar localmente

Qualquer servidor estático serve. Por exemplo:

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

Abrir o `index.html` direto do disco (`file://`) não funciona bem, e o Service Worker só funciona em `https://` ou em `localhost`. Para testar o modo offline: abra o app, espere o aviso "Pronto para usar offline", desligue a rede (F12 → *Network* → *Offline*) e recarregue.

## Publicação no GitHub Pages

1. No GitHub, abra **Settings → Pages**.
2. Em *Build and deployment*, escolha **Deploy from a branch**, branch **`main`** e pasta **`/ (root)`**, e salve.
3. Em alguns minutos o app fica em `https://meusestudos.github.io/CaniveteBrasileiro/`.

Se publicar em outro endereço, atualize as URLs absolutas de `og:url`, `og:image`, `og:image:secure_url`, `twitter:image` e `canonical` no `index.html`. As redes sociais exigem URL absoluta para mostrar a prévia.

## Manutenção manual (passo a passo)

> Regra de ouro: **depois de alterar qualquer arquivo do app, aumente `VERSION` em `sw.js`** (ex.: `v1.0.2` → `v1.0.3`) e, se quiser, `APP_VERSION` em `js/app.js` (aparece em Ajustes → Sobre). Sem isso, quem já usa o app continua vendo a versão antiga guardada no cache.

**Adicionar ou alterar ferramentas do catálogo inicial**

1. Edite o vetor `RAW` em `js/seed.js`. Cada linha é `[id, nome, descrição, categoria, tags, link]`; o `id` precisa ser único e não deve mudar depois de publicado.
2. O catálogo inicial só é copiado na **primeira** abertura. Quem já usa o app recebe ferramentas novas pelo botão **Ajustes → Restaurar ferramentas iniciais** (ele adiciona só as que faltam e não altera as existentes).
3. Para criar uma categoria nova, adicione-a em `C`, `CATEGORY_INFO` e `SHORT` (nome curto exibido nos filtros) em `js/seed.js`. Categorias digitadas pelo usuário no formulário funcionam sem nenhuma alteração no código.

**Mudar cores, fontes ou espaçamentos:** edite as variáveis em `:root` no início de `css/styles.css`. As cores das categorias ficam nas classes `.cat-verde`, `.cat-ocre` etc.

**Mudar textos da interface:** os textos estão nos modelos HTML dentro das funções de tela em `js/app.js` (`viewCatalog`, `viewDetail`, `viewForm`, `viewDiary`, `viewSettings`). O texto da mensagem compartilhada fica em `shareText`. O rodapé (autoria e badge da licença) está no `index.html`; o resumo da licença em Ajustes → Sobre fica em `viewSettings`.

**Adicionar um arquivo novo** (CSS, JS, imagem) que precise funcionar offline: inclua o caminho em `SHELL` no `sw.js`.

**Mudar a estrutura dos dados:** aumente `DB_VERSION` em `js/db.js` e trate a migração em `onupgradeneeded`. O formato do backup (`exportAll`/`importAll`) usa as mesmas tabelas.

**Regerar ícones, favicon e og-image** (após alterar `icons/logo.svg`, `favicon.svg` ou `scripts/og-template.html`):

```bash
npm install --no-save playwright
npx playwright install chromium
node scripts/gerar-assets.js
```

Depois, comprima o `og-image.png` (por exemplo, no TinyPNG) para ficar abaixo de 300 KB, limite que o WhatsApp tolera bem.

**Conferir a prévia de compartilhamento (thumbnail):** depois de publicar, cole o link do app no [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) ou no [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/). Eles também servem para forçar a atualização da prévia quando a imagem mudar. O WhatsApp guarda a prévia em cache; para testar uma imagem nova, envie o link com um parâmetro, como `?v=2`.

**Atualizar as capturas do manifesto:** substitua `screenshots/mobile.png` (780×1688) e `screenshots/desktop.png` (1440×900) mantendo os tamanhos, ou ajuste `sizes` no `manifest.json`.

**Checklist antes de publicar:**

- [ ] O app abre sem erros no console (F12).
- [ ] Criar, editar, excluir, favoritar, registrar uso e compartilhar funcionam.
- [ ] Clicar em tags filtra e a nuvem só mostra tags das ferramentas exibidas.
- [ ] Recarregar sem internet continua funcionando.
- [ ] `VERSION` do `sw.js` foi aumentada.

## Identidade visual

| Cor | Hex | Uso |
| --- | --- | --- |
| Verde-musgo | `#2D4F3E` / `#3A6351` | Cor principal, títulos, botões e barra de navegação |
| Ocre | `#D99B26` / `#E0A938` | Destaques, botão "Nova", favoritas e diário |
| Azul-anil | `#264653` / `#2B5B6C` | Botões secundários, selo offline e detalhes |
| Areia | `#F7F5F0` / `#EAE5D9` | Fundos com textura de papel |

O logotipo é um canivete que cruza o losango e o círculo da bandeira, como a faixa branca, em tons terrosos.

## Créditos

- Fontes [Fraunces](https://github.com/undercasetype/Fraunces) e [Nunito](https://github.com/googlefonts/nunito), sob a SIL Open Font License (arquivos em `fonts/`). São a única parte do projeto com licença própria.

## Licença

Copyright © 2026 Marina Micas Jardim | marinamicas

Este projeto está licenciado sob a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0).

- ✅ **Compartilhar e adaptar:** você pode copiar, redistribuir e criar modificações a partir deste código.
- 📌 **Dar os devidos créditos:** atribua a autoria a Marina Micas Jardim | marinamicas, indique se houve alterações e inclua um link para https://github.com/MeusEstudos/CaniveteBrasileiro.
- 🚫 **Uso não comercial:** não é permitido usar este material ou suas modificações para fins comerciais.
- 🔄 **Compartilha igual:** modificações devem ser distribuídas sob esta mesma licença.

Consulte o arquivo [LICENSE](./LICENSE.md) ou o [texto oficial da licença](https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode).

---

© 2026 Desenvolvido por [Marina Micas Jardim](https://www.linkedin.com/in/marinamicas/).
