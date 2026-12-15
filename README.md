# Hora da Feira

Protótipo de frontend de um marketplace digital de produtores locais: o comprador
encontra produtos frescos, cestas semanais e produtores da região, monta o
carrinho e finaliza com Pix ou cartão simulados. Produtores, entregadores e a
equipe administrativa têm áreas próprias, com fluxos de ponta a ponta.

> **Status:** fases F1, F2 e F3 concluídas. São 44 rotas navegáveis, 43 delas
> previstas no sitemap original, mais o detalhe de pedido do admin. O projeto é
> **somente frontend**: não há backend, API real, cobrança ou envio de e-mail.

**Repositório:** [github.com/hipedr/hora-da-feira-frontend](https://github.com/hipedr/hora-da-feira-frontend)

---

## Sumário

- [Stack](#stack)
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

## Como rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # vue-tsc --noEmit
npm run build      # typecheck + build de produção
npm run preview    # serve o build
```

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
- Mercado com busca, filtros por categoria/orgânico/preço e ordenação.
- Página de produto com produtor, safra, avaliações, estoque e adição ao carrinho.
- Perfil de produtor com história, certificações, produtos e avaliações.
- Cestas semanais com assinatura, pausa e retomada.
- Carrinho agrupado por produtor, entrega ou retirada e taxa calculada.
- Checkout com dados, endereço, janela, Pix (QR code e copia-e-cola) e cartão
  com validação simulada.
- Confirmação do pedido e acompanhamento com timeline, mapa e ações de demo.
- Minha conta com pedidos, endereços, favoritos e dados.
- Minhas assinaturas, central de notificações, login, cadastro e recuperação de
  senha.

### Produtor

- Painel com pedidos do dia, faturamento, alertas de estoque e atalhos.
- Fila de pedidos com avanço de status e detalhe completo.
- Produtos com busca, edição inline de preço/estoque, pausa/reativação e ações
  em lote.
- Cadastro e edição de produto com categoria, preço, unidade, estoque, safra,
  foto e descrição.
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
- Notificações geradas pelas ações do fluxo.
- Componentes reutilizáveis: botões, badges, cards de produto/produtor, rating,
  timeline de pedido e mapa de entrega.
- Layout responsivo, com tabelas roláveis e navegação adaptada para mobile.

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

Não há banco de dados. Cada navegador guarda seu próprio estado:

| Chave | Conteúdo |
| ----- | -------- |
| `hdf.session.v1` | Sessão do usuário logado |
| `hdf.cart.v1` | Carrinho |
| `hdf.orders.v1` | Pedidos criados no checkout |
| `hdf.producer.v1` | Produtos, cestas, perfil, agenda e pedidos do produtor |
| `hdf.courier.v1` | Corrida ativa, corridas concluídas e perfil do entregador |
| `hdf.admin.v1` | Aprovações, usuários, categorias, cestas, disputas e configurações |
| `hdf.baskets.v1` | Assinaturas de cestas do comprador |
| `hdf.profile.v1` | Dados e endereços do comprador |
| `hdf.notifications.v1` | Notificações e leituras |

Para voltar ao estado inicial da demonstração, limpe o `localStorage` do site e
recarregue a página.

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
    marketplace/      ProductCard, ProducerCard
    orders/           OrderTimeline
    tracking/         DeliveryMap
    ui/               BaseButton, BaseBadge, StarRating
  layouts/            PublicLayout, ProducerLayout, CourierLayout, AdminLayout
  mocks/              produtores, produtos, cestas, categorias, fotos e geo
  pages/              comprador, produtor/, courier/ e admin/
  router/             rotas, títulos e guards por perfil
  services/           BRL, CEP, distância, status de pedido e ícones
  stores/             auth, cart, catalog, orders, producer, courier, admin etc.
  styles/             tokens Tailwind v4 e utilitários
  types/              tipos de domínio
public/photos/        fotos locais + CREDITS.md
```

---

## Qualidade e verificação

- `npm run typecheck` e `npm run build` passam sem erros.
- Fluxos verificados no navegador, em viewport mobile:
  - compra completa com Pix e cartão, confirmação e acompanhamento;
  - painel do produtor: pedidos, estoque, produtos, cestas, agenda, ganhos e
    perfil;
  - entregador: cadastro, aceite de corrida, coleta, entrega, ganhos e perfil;
  - admin: aprovações, bloqueios, pedidos, categorias, cestas, disputas,
    financeiro e configurações.
- Sem erros de console nos fluxos testados.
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
