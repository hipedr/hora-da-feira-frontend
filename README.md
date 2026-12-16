# Hora da Feira

Protótipo de frontend de um marketplace digital de produtores locais: o comprador
encontra produtos frescos, cestas semanais e produtores da região, monta o
carrinho e finaliza com Pix ou cartão simulados. Produtores, entregadores e a
equipe administrativa têm áreas próprias, com fluxos de ponta a ponta.

> **Status:** fases F1, F2 e F3 concluídas, mais as evoluções desta rodada:
> autopreenchimento fictício, tema escuro, Mercado com localização e produtores,
> foto real de produto, publicação imediata no catálogo, busca sem resultados com
> recomendações, vitrines de descobertas por produtor e recomendações calculadas
> em **SQLite no navegador**. São 44 rotas navegáveis, 43 delas previstas no
> sitemap original, mais o detalhe de pedido do admin. O projeto é **somente
> frontend**: não há backend, API real, cobrança ou envio de e-mail.

**Repositório:** [github.com/hipedr/hora-da-feira-frontend](https://github.com/hipedr/hora-da-feira-frontend)

<p>
  <img src="./docs/screenshots/01-home.webp" alt="Home do Hora da Feira com busca e destaque de produto" width="49%">
  <img src="./docs/screenshots/02-mercado.webp" alt="Mercado com filtros de categoria, orgânicos e ordenação" width="49%">
</p>

---

## Sumário

- [Stack](#stack)
- [Telas](#telas)
- [Como rodar](#como-roda)
- [Contas de demonstração](#contas-de-demonstração)
- [Planejamento](#planejamento)
- [Resultados](#resultados)
- [Rotas implementadas](#rotas-implementadas)
- [Dados e persistência](#dados-e-persistência)
- [Estrutura](#estrutura)
- [Qualidade e verificação](#qualidade-e-verificação)
- [O que ficou fora](#o-que-ficou-fora)
- [Fotos e créditos](#fotos-e-créditos)

---

## Stack

- **Vue 3.5** com `<script setup>` + TypeScript
- **Vite 8** + **Vue Router 5** + **Pinia 4**
- **Tailwind CSS v4** com tokens próprios em CSS (`@theme`)
- **Font Awesome 7** (ícones via componentes)
- **Leaflet 1.9** com basemap **Esri Light Gray** e camada de referência
- **sql.js** (SQLite compilado para WebAssembly) para histórico e recomendações
- **qrcode** para o Pix simulado
- Fotos reais em `public/photos`, servidas localmente para funcionar offline

### Identidade visual

- **Esmeralda** (`#059669` na escala 600): marca, CTAs, sucesso e indicadores de
  produto fresco/orgânico.
- **Tomate** (`#FF6347` na escala 500): ofertas, destaques editoriais, badges e
  ações destrutivas.
- Neutros do Figma **Simple Design System**, tipografia Inter, raios e sombras
  suaves.
- Logo próprio em SVG (lockup, símbolo e favicon) em `src/assets/brand/`.

Acessibilidade: estados nunca dependem só da cor; todo badge leva texto e/ou
ícone, inputs têm label e os controles principais são navegáveis por teclado.

---

## Telas

Capturas reais do protótipo em **1280×900**, com dados de demonstração, salvas em
[`docs/screenshots`](./docs/screenshots). Todas foram geradas pelo próprio
projeto com `npm run screenshots` — veja [Como rodar](#como-roda).

### Recursos desta fase

<p>
  <img src="./docs/screenshots/27-produtor-novo-produto.webp" alt="Novo produto com envio de foto real e prévia do anúncio" width="49%">
  <img src="./docs/screenshots/28-checkout-dados-ficticios.webp" alt="Checkout preenchido com dados fictícios em um clique" width="49%">
  <img src="./docs/screenshots/29-cadastro-dados-ficticios.webp" alt="Cadastro com nome, e-mail e senha fictícios" width="49%">
  <img src="./docs/screenshots/30-mercado-busca-vazia.webp" alt="Busca sem resultados com produtos recomendados" width="49%">
  <img src="./docs/screenshots/31-mercado-produto-criado.webp" alt="Produto recém-criado aparecendo na busca do Mercado" width="49%">
  <img src="./docs/screenshots/36-mercado-descobertas.webp" alt="Descobertas do mercado em vitrines arrastáveis por produtor" width="49%">
  <img src="./docs/screenshots/37-mobile-mercado-descobertas.webp" alt="Descobertas por produtor no mobile, com uma vitrine por linha" width="49%">
  <img src="./docs/screenshots/35-mercado-compras-recentes.webp" alt="Mercado com compras recentes do comprador" width="49%">
  <img src="./docs/screenshots/32-home-modo-escuro.webp" alt="Home no modo escuro" width="49%">
  <img src="./docs/screenshots/33-mercado-modo-escuro.webp" alt="Mercado no modo escuro" width="49%">
  <img src="./docs/screenshots/34-produtor-produtos-modo-escuro.webp" alt="Meus produtos no modo escuro" width="49%">
</p>

### Comprador

Home, mercado, produto, produtor, cestas e carrinho:

<p>
  <img src="./docs/screenshots/01-home.webp" alt="Home: hero, busca, categorias e destaques" width="49%">
  <img src="./docs/screenshots/02-mercado.webp" alt="Mercado: grade de produtos com filtros laterais" width="49%">
  <img src="./docs/screenshots/03-produto.webp" alt="Página de produto com produtor, preço e estoque" width="49%">
  <img src="./docs/screenshots/04-produtor-publico.webp" alt="Perfil público do produtor Sítio Boa Terra" width="49%">
  <img src="./docs/screenshots/05-cestas.webp" alt="Cestas semanais com planos de assinatura" width="49%">
  <img src="./docs/screenshots/06-carrinho.webp" alt="Carrinho agrupado por produtor com resumo de valores" width="49%">
</p>

Checkout com Pix ou cartão, confirmação, acompanhamento com mapa e conta:

<p>
  <img src="./docs/screenshots/07-checkout.webp" alt="Checkout em três passos com resumo do pedido" width="49%">
  <img src="./docs/screenshots/08-acompanhamento.webp" alt="Acompanhamento do pedido com mapa e timeline" width="49%">
  <img src="./docs/screenshots/09-conta.webp" alt="Minha conta com pedidos, endereços e favoritos" width="49%">
</p>

### Produtor

Painel, pedidos, catálogo, agenda, ganhos e perfil da fazenda:

<p>
  <img src="./docs/screenshots/10-produtor-painel.webp" alt="Painel do produtor com pedidos do dia e indicadores" width="49%">
  <img src="./docs/screenshots/11-produtor-pedidos.webp" alt="Fila de pedidos do produtor com status" width="49%">
  <img src="./docs/screenshots/12-produtor-produtos.webp" alt="Meus produtos com edição de preço e estoque" width="49%">
  <img src="./docs/screenshots/13-produtor-agenda.webp" alt="Agenda de entregas, colheita e capacidade" width="49%">
  <img src="./docs/screenshots/14-produtor-ganhos.webp" alt="Ganhos com extrato, taxas e repasses" width="49%">
</p>

### Entregador

Cadastro público, painel de corridas, corrida em andamento e ganhos:

<p>
  <img src="./docs/screenshots/15-entregador-painel.webp" alt="Painel do entregador com corrida ativa e disponíveis" width="49%">
  <img src="./docs/screenshots/16-entregador-corrida.webp" alt="Corrida com rota no mapa, código de entrega e repasse" width="49%">
  <img src="./docs/screenshots/17-entregador-ganhos.webp" alt="Ganhos do entregador por período" width="49%">
</p>

### Admin

Visão geral, moderação, pedidos, financeiro e configurações:

<p>
  <img src="./docs/screenshots/18-admin-painel.webp" alt="Central de operações com GMV, pedidos e gráfico de 7 dias" width="49%">
  <img src="./docs/screenshots/19-admin-produtores.webp" alt="Fila de aprovação de produtores" width="49%">
  <img src="./docs/screenshots/20-admin-pedidos.webp" alt="Pedidos da plataforma com filtros por status" width="49%">
  <img src="./docs/screenshots/21-admin-financeiro.webp" alt="Financeiro com comissões, repasses e disputas" width="49%">
  <img src="./docs/screenshots/22-admin-configuracoes.webp" alt="Configurações da plataforma" width="49%">
</p>

### Menu mobile por perfil

O drawer muda conforme quem está logado: comprador mantém a navegação de compra;
entregador ganha **Entregas**; produtor ganha **Loja** e **Vendas**; admin ganha
**Dashboard**. Abaixo, o menu de cada perfil em 390×844.

<p>
  <img src="./docs/screenshots/23-mobile-menu-produtor.webp" alt="Menu mobile de produtor com Loja e Vendas" width="24%">
  <img src="./docs/screenshots/24-mobile-menu-entregador.webp" alt="Menu mobile de entregador com Entregas" width="24%">
  <img src="./docs/screenshots/25-mobile-menu-admin.webp" alt="Menu mobile de admin com Dashboard" width="24%">
  <img src="./docs/screenshots/26-mobile-menu-comprador.webp" alt="Menu mobile de comprador com a navegação de compra" width="24%">
</p>

---

## Como rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # vue-tsc --noEmit
npm run build      # typecheck + build de produção
npm run preview    # serve o build
```

Para regerar as capturas de [`docs/screenshots`](./docs/screenshots), com o
servidor de dev no ar:

```bash
npm run screenshots                       # todas as telas
npm run screenshots -- 01-home 18-admin-painel   # apenas algumas
```

O script usa o Chrome instalado (ou `CHROME_PATH`), abre as rotas, injeta dados
de demonstração no `localStorage` e salva os arquivos em WebP. As capturas de
menu mobile usam viewport de 390×844 e abrem o drawer antes de fotografar; as de
tema escuro injetam a preferência `dark` antes de carregar a página.

> **Sempre que a interface mudar, rode `npm run screenshots` e versione as
> imagens junto com o código.** Elas são a documentação visual do projeto e
> precisam refletir o estado atual da `main`.

### Abrir em outro dispositivo

Para mostrar o protótipo no celular ou em outra máquina da mesma rede:

```bash
npm run dev -- --host
```

O Vite imprime o endereço de **Network** (ex.: `http://192.168.15.106:5173`);
basta abrir esse endereço no outro aparelho. Se a página não carregar, libere o
`node.exe` no firewall do Windows. É um servidor de dev: qualquer pessoa na rede
vê o app, e os dados ficam no navegador de cada aparelho.

Para acesso fora da rede local, o caminho é um túnel temporário — por exemplo
`npx cloudflared tunnel --url http://localhost:5173`, que devolve uma URL
pública `trycloudflare.com` enquanto o comando estiver rodando.

Requisitos: **Node 20+**.

---

## Contas de demonstração

Senha para todas: `demo123`

| Perfil     | E-mail                        | Área inicial   |
| ---------- | ----------------------------- | -------------- |
| Comprador  | `comprador@horadafeira.test`  | `/conta`       |
| Produtor   | `produtor@horadafeira.test`   | `/produtor`    |
| Entregador | `entregador@horadafeira.test` | `/entregador`  |
| Admin      | `admin@horadafeira.test`      | `/admin`       |

A tela de login preenche qualquer conta com um clique. O cadastro de comprador
também cria uma sessão local simulada. As rotas de produtor, entregador e admin
têm guards por perfil.

---

## Planejamento

O plano completo, com decisões de produto, sitemap e design system, está em
[`project.md`](./project.md). Resumo:

### Escopo

| Tema          | Decisão                                                              |
| ------------- | -------------------------------------------------------------------- |
| Perfis        | Comprador, Produtor, Entregador e Admin                               |
| Entrega       | Entrega pelo produtor, entregador da plataforma ou retirada na fazenda |
| Backend       | Nenhum — dados mockados e `localStorage`                              |
| Pagamento     | Pix + cartão, fluxo simulado (QR code fake, sem gateway)              |
| Cestas        | Assinatura semanal (CSA) com pausa, retomada e cancelamento           |
| Mapa          | Leaflet + Esri Light Gray (fundo claro, ruas cinza, detalhes esmeralda) |
| Notificações  | Central no site, sem push/e-mail                                      |
| Idioma/moeda  | pt-BR e BRL                                                           |

### Fases

| Fase | Escopo | Situação |
| ---- | ------ | -------- |
| **F1** | Comprador + produtor: home, mercado, produto, produtor, cestas, carrinho, checkout, confirmação, acompanhamento com mapa, conta, assinatura, notificações, auth, seja-produtor e painel do produtor | Concluída (27 de 33 rotas planejadas) |
| **F2** | Logística: cadastro e painel do entregador, corrida com mapa, agenda do produtor e ganhos | Concluída (7 de 7) |
| **F3** | Back-office: admin completo, moderação, cestas, financeiro e configurações | Concluída (9 de 9 + detalhe de pedido) |

As seis rotas F1 não implementadas são páginas institucionais e o detalhe de
cesta; veja [O que ficou fora](#o-que-ficou-fora).

---

## Resultados

### Comprador

- Home com hero, categorias, destaques, cestas, produtores e “como funciona”.
- Mercado com busca, filtros por categoria/orgânico/preço e ordenação. O painel
  de filtros pode ser recolhido e expandido, com contador de filtros ativos.
- Localização de entrega com bairro salvo e opção “usar minha localização”.
- Compras recentes compactas em cartões menores, com adição ao carrinho em um
  clique.
- Descobertas do mercado separadas por produtor: cada vitrine mostra de 1 a 3
  produtos na horizontal conforme a tela e até 2 linhas por produtor. Dá para
  arrastar a vitrine (ou usar as setas) para revelar o restante, clicar no card
  para abrir a loja e descer para ver mais produtores e seus produtos.
- Mercado com produtores próximos, compras recentes e recomendações calculadas
  por afinidade de categoria/produtor, compras recentes e popularidade.
- Histórico do usuário (pedidos, favoritos, endereços, buscas e visualizações)
  salvo em SQLite no navegador e usado como sinal das recomendações.
- Busca sem correspondências mostra “nenhum resultado” e, logo abaixo, produtos
  recomendados — sem beco sem saída.
- Checkout com botão de dados fictícios para contato, endereço e cartão.
- Tema claro/escuro persistido, com toggle no header e nas áreas internas.
- Página de produto com produtor, safra, avaliações, estoque e adição ao carrinho.
- Perfil de produtor com história, certificações, produtos e avaliações.
- Cestas semanais com assinatura, pausa e retomada.
- Carrinho agrupado por produtor, entrega ou retirada e taxa calculada.
- Checkout com dados, endereço, janela, Pix (QR code e copia-e-cola) e cartão
  com validação simulada.
- Confirmação do pedido e acompanhamento com timeline, mapa e ações de demo.
- Minha conta com pedidos, endereços, favoritos e dados.
- Minhas assinaturas, central de notificações, login, cadastro e recuperação de
  senha. Cadastro aceita preenchimento fictício de nome, e-mail, senha e termos.

### Produtor

- Painel com pedidos do dia, faturamento, alertas de estoque e atalhos.
- Fila de pedidos com avanço de status e detalhe completo.
- Produtos com busca, edição inline de preço/estoque, pausa/reativação e ações
  em lote.
- Cadastro e edição de produto com categoria, preço, unidade, estoque, safra,
  foto real, descrição e prévia do anúncio.
- Foto obrigatória no cadastro: JPG, PNG ou WebP até 12 MB, redimensionada no
  navegador e salva como data URL. A edição preserva a foto enviada.
- Produto criado entra na hora no Mercado, na busca, na página do produtor e nos
  filtros, inclusive após recarregar a página.
- Cestas com criação, pausa e retomada.
- Agenda com dias de entrega, janelas, dias de colheita, capacidade e pausa de
  férias.
- Ganhos com extrato, taxa da plataforma, repasses e exportação CSV.
- Perfil da fazenda com fotos, descrição, certificações e raio de entrega.

As alterações do produtor são aplicadas ao catálogo público na inicialização do
app — preço, estoque, status, produtos e cestas criados e dados do perfil.

### Entregador

- Cadastro em três etapas (dados, veículo e documentos) com validação e revisão.
- Painel com KPIs, corrida ativa, corridas disponíveis e explicação do fluxo.
- Corrida com mapa, aceite, confirmação de coleta e entrega, código de entrega,
  detalhamento do repasse e timeline.
- Ganhos com período, gráfico de 7 dias e histórico.
- Perfil com dados pessoais, veículo, placa, raio de atuação e documentos.
- Disponibilidade (online/offline) e persistência do estado da corrida.

### Admin

- Visão geral com GMV, pedidos do dia, produtores ativos, tempo médio de entrega,
  gráfico de 7 dias, top produtores, estoque baixo e pedidos recentes.
- Produtores: fila de aprovação, documentos, recusa, suspensão e reativação.
- Usuários: busca, filtro por perfil e bloqueio/desbloqueio.
- Pedidos: filtros por status, busca e detalhe com itens, cliente, endereço,
  pagamento, timeline, comissão e repasse.
- Entregadores: aprovação, suspensão, entregas, pontualidade e ganhos.
- Categorias: ativar/ocultar, destacar, editar nome/descrição/banner, criar e
  remover categorias próprias.
- Cestas: planos, assinantes, capacidade, receita recorrente, pausa,
  cancelamento e reativação.
- Financeiro: comissões, repasses pendentes/pagos, estornos, disputas com
  resolução e exportação CSV.
- Configurações: comissão, pedido mínimo, frete grátis, taxa base, raio máximo,
  dia de repasse, aprovações automáticas e e-mail de suporte.

### Transversal

- Quatro layouts: público, produtor, entregador e admin.
- Guards por perfil e redirecionamento para login com `redirect`.
- Menu adaptado ao perfil, no drawer mobile e no menu da conta: comprador mantém
  a navegação de compra; entregador vê **Entregas**; produtor vê **Loja** e
  **Vendas**; admin vê **Dashboard**.
- Notificações geradas pelas ações do fluxo.
- Componentes reutilizáveis: botões, badges, cards de produto/produtor, rating,
  timeline de pedido e mapa de entrega.
- Layout responsivo, com tabelas roláveis e navegação adaptada para mobile.
- Acessibilidade: link “Pular para o conteúdo”, foco visível em todos os
  controles, `Esc` fecha os menus, tabelas com `scope="col"`, rótulos em ícones,
  contagem anunciada no carrinho e respeito a `prefers-reduced-motion`.

---

## Rotas implementadas

### Público e comprador

| Rota | Página |
| ---- | ------ |
| `/` | Home |
| `/mercado` | Mercado |
| `/produto/:slug` | Produto |
| `/produtores/:slug` | Perfil do produtor |
| `/cestas` | Cestas semanais |
| `/carrinho` | Carrinho |
| `/checkout` | Checkout |
| `/pedido/:id/confirmacao` | Pedido confirmado |
| `/pedido/:id` | Acompanhamento do pedido |
| `/conta` | Minha conta |
| `/conta/assinatura` | Minhas assinaturas |
| `/favoritos` | Redireciona para a aba de favoritos da conta |
| `/notificacoes` | Central de notificações |
| `/entrar` | Login |
| `/cadastrar` | Cadastro |
| `/recuperar-senha` | Recuperar senha |
| `/seja-produtor` | Cadastro de produtor |
| `/seja-entregador` | Cadastro de entregador |

### Produtor

| Rota | Página |
| ---- | ------ |
| `/produtor` | Painel |
| `/produtor/pedidos` | Pedidos |
| `/produtor/pedidos/:id` | Detalhe do pedido |
| `/produtor/produtos` | Meus produtos |
| `/produtor/produtos/novo` | Novo produto |
| `/produtor/produtos/:id/editar` | Editar produto |
| `/produtor/cestas` | Cestas |
| `/produtor/cestas/nova` | Nova cesta |
| `/produtor/disponibilidade` | Agenda e disponibilidade |
| `/produtor/ganhos` | Ganhos e repasses |
| `/produtor/perfil` | Perfil da fazenda |

### Entregador

| Rota | Página |
| ---- | ------ |
| `/entregador` | Painel |
| `/entregador/entrega/:id` | Corrida |
| `/entregador/ganhos` | Ganhos |
| `/entregador/perfil` | Perfil |

### Admin

| Rota | Página |
| ---- | ------ |
| `/admin` | Visão geral |
| `/admin/produtores` | Produtores |
| `/admin/usuarios` | Usuários |
| `/admin/pedidos` | Pedidos |
| `/admin/pedidos/:id` | Detalhe do pedido (extra) |
| `/admin/entregadores` | Entregadores |
| `/admin/categorias` | Categorias |
| `/admin/cestas` | Cestas e assinaturas |
| `/admin/financeiro` | Financeiro |
| `/admin/configuracoes` | Configurações |

### Sistema

| Rota | Página |
| ---- | ------ |
| `*` | 404 |

---

## Dados e persistência

Não há backend. Cada navegador guarda seu próprio estado, e o histórico usado
nas recomendações fica em um banco **SQLite real** rodando no navegador via
WebAssembly (`sql.js`). O banco é exportado como snapshot binário e salvo em
base64 no `localStorage`:

| Chave | Conteúdo |
| ----- | -------- |
| `hdf.sqlite.v1` | Snapshot do SQLite: usuários, endereços, favoritos, pedidos, itens, buscas e eventos |
| `hdf.session.v1` | Sessão do usuário logado |
| `hdf.cart.v1` | Carrinho |
| `hdf.orders.v1` | Pedidos criados no checkout |
| `hdf.producer.v1` | Produtos, cestas, perfil, agenda e pedidos do produtor |
| `hdf.courier.v1` | Corrida ativa, corridas concluídas e perfil do entregador |
| `hdf.admin.v1` | Aprovações, usuários, categorias, cestas, disputas e configurações |
| `hdf.baskets.v1` | Assinaturas de cestas do comprador |
| `hdf.profile.v1` | Dados e endereços do comprador |
| `hdf.notifications.v1` | Notificações e leituras |
| `hdf.theme.v1` | Preferência de tema (`light` ou `dark`) |
| `hdf.location.v1` | Bairro de entrega e localização do dispositivo |

O banco tem as tabelas `users`, `addresses`, `favorites`, `orders`,
`order_items`, `searches` e `events` (visualizações e adições ao carrinho). Na
primeira carga, os dados já existentes no `localStorage` são importados; depois
disso, checkout, favoritos, endereços, buscas e visitas de produto alimentam o
SQLite. As recomendações consultam esse histórico por SQL — afinidade de
categoria e de produtor, compras recentes e popularidade global — e combinam o
resultado com nota e número de avaliações. Se o WebAssembly ainda não estiver
pronto, o Mercado usa uma heurística equivalente em JavaScript.

Para voltar ao estado inicial da demonstração, limpe o `localStorage` do site e
recarregue a página — isso também apaga o snapshot do SQLite.

Dados mockados: **12 produtores**, **60 produtos**, **6 cestas**, categorias e
**40 fotos** locais. O produtor demo é o **Sítio Boa Terra** (`f01`, Marina
Alves, Atibaia/SP). Os pedidos do entregador derivam de pedidos semeados do
produtor.

---

## Estrutura

```text
src/
  assets/brand/       logo, símbolo e favicon em SVG
  components/
    layout/           SiteHeader, SiteFooter, PublicLayout
    marketplace/      ProductCard, ProducerCard, ProducerShelf,
                      DiscoveryProductCard, RecentPurchaseCard
    orders/           OrderTimeline
    tracking/         DeliveryMap
    ui/               BaseButton, BaseBadge, StarRating
  layouts/            PublicLayout, ProducerLayout, CourierLayout, AdminLayout
  mocks/              produtores, produtos, cestas, categorias, fotos e geo
  pages/              comprador, produtor/, courier/ e admin/
  router/             rotas, títulos e guards por perfil
  services/           BRL, CEP, distância, status de pedido, ícones,
                      dados fictícios, compressão de foto, SQLite
                      (sql.js) e ranking de recomendações
  stores/             auth, cart, catalog, orders, producer, courier, admin,
                      theme, location, insights (SQLite) etc.
  styles/             tokens Tailwind v4 e utilitários
  types/              tipos de domínio
docs/screenshots/     37 capturas de tela do protótipo (WebP)
scripts/screenshots.mjs  gera as capturas a partir do dev server
public/photos/        fotos locais + CREDITS.md
```

---

## Qualidade e verificação

- `npm run typecheck` e `npm run build` passam sem erros.
- Fluxos verificados no navegador, em viewport mobile e desktop:
  - compra completa com Pix e cartão, confirmação e acompanhamento;
  - checkout e cadastro com dados fictícios de um clique;
  - tema escuro em home, mercado, painel do produtor e drawer mobile;
  - criação de produto com upload de foto, publicação no Mercado e busca;
  - busca sem resultados com recomendações;
  - descobertas por produtor: vitrines arrastáveis, 1–3 colunas e 1–2 linhas,
    clique no card abrindo a loja e rolagem vertical entre produtores;
  - filtros recolhíveis no Mercado (com contador de filtros ativos) e compras
    recentes compactas;
  - SQLite no navegador: importação do histórico, buscas e visualizações
    registradas e recomendações lidas do banco;
  - painel do produtor: pedidos, estoque, produtos, cestas, agenda, ganhos e
    perfil;
  - entregador: cadastro, aceite de corrida, coleta, entrega, ganhos e perfil;
  - admin: aprovações, bloqueios, pedidos, categorias, cestas, disputas,
    financeiro e configurações.
- Sem erros de console nos fluxos testados.
- As 37 capturas em [`docs/screenshots`](./docs/screenshots) foram conferidas uma
  a uma, com dados de demonstração, em 1280×900 (desktop) e 390×844 (mobile).
- Build de produção gera chunks por rota e mapa carregado sob demanda.

---

## O que ficou fora

Planejado em `project.md`, mas não implementado nesta versão:

- `/cestas/:slug` — detalhe dedicado da cesta (a assinatura acontece em
  `/cestas`).
- `/sobre`, `/como-funciona`, `/contato`, `/termos` e `/privacidade` — páginas
  institucionais (a home cobre parte do conteúdo de “como funciona”).
- Backend real, autenticação de verdade, gateway de pagamento, upload de
  imagens, rastreamento em tempo real e envio de e-mail/push.
- SEO com prerender/SSR.

---

## Fotos e créditos

Imagens de Unsplash, Wikimedia Commons, StockSnap e Rawpixel, salvas em
`public/photos`. Créditos, licenças e links por arquivo estão em
[`public/photos/CREDITS.md`](./public/photos/CREDITS.md).

---

Projeto de demonstração. Preços, disponibilidade, pagamentos e repasses são
fictícios.
