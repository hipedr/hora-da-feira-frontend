# Hora da Feira — Plano do site

Marketplace digital que conecta produtores rurais a consumidores: "o iFood do
orgânico", com entrega feita pelo próprio produtor, por entregadores da
plataforma ou retirada na fazenda.

**Stack:** HTML + Tailwind CSS + Vue 3 (Vite), ícones Font Awesome 6 Free,
design system baseado no **Figma Simple Design System (SDS)**.

**Idioma:** português do Brasil (pt-BR), moeda BRL.

**Escopo:** somente frontend. Nenhuma função de backend: dados mockados,
persistência em `localStorage`, pagamento e mapa simulados. As páginas existem
e funcionam de ponta a ponta com dados falsos, prontas para trocar o cliente
de API depois.

---

## 1. Decisões de produto

| Tema          | Decisão                                                        |
| ------------- | -------------------------------------------------------------- |
| Perfis        | Comprador, Produtor, Entregador, Admin                          |
| Entrega       | Produtor entrega, entregador da plataforma, ou retirada na fazenda |
| Design system | Figma Simple Design System, tokens mapeados para Tailwind       |
| Cores         | Esmeralda (primária) + vermelho tomate (destaque)               |
| Ícones        | Font Awesome 6 Free                                             |
| Idioma        | pt-BR apenas (sem i18n na v1)                                   |
| Backend       | Nenhum — dados mockados e `localStorage`                        |
| Pagamento     | Pix + cartão, fluxo simulado (QR fake, sem gateway)             |
| Cestas        | Assinatura semanal (CSA) com pausar/cancelar                    |
| Mapa          | Leaflet + Esri Light Gray (fundo branco, ruas cinza, detalhes esmeralda). O CARTO Positron passou a exigir chave de API, então usamos o Esri Light Gray, visual equivalente |
| Notificações  | Somente no site (sino + central de notificações)                |
| Logo          | Wordmark SVG próprio (tomate + broto), em esmeralda e tomate     |
| Fotos         | Fotos reais de bancos livres (Unsplash, Wikimedia, StockSnap), salvas em `public/photos` (40 imagens) |

### Paleta

- **Esmeralda** — marca, CTAs primários, estados de sucesso, indicadores de
  "fresco/orgânico".
- **Tomate** — ofertas, preços promocionais, badges, destaques editoriais e
  ações destrutivas (com ícone + confirmação).
- **Neutros** — escala de cinza do SDS para texto, bordas e fundos.

> Nota de acessibilidade: verde e vermelho não podem ser o único indicador de
> status. Todo estado leva ícone ou texto além da cor (ex.: "Esgotado" com
> ícone, não só texto vermelho).

---

## 2. Perfis e permissões

| Perfil      | Pode                                                              |
| ----------- | ----------------------------------------------------------------- |
| Visitante   | Navegar, buscar, ver produtos e produtores, montar carrinho        |
| Comprador   | Comprar, acompanhar pedidos, favoritar, avaliar, gerenciar endereços |
| Produtor    | Cadastrar produtos, gerenciar estoque/disponibilidade, aceitar pedidos, ver ganhos |
| Entregador  | Aceitar corridas, seguir rota, confirmar coleta/entrega, ver ganhos |
| Admin       | Aprovar produtores, moderar usuários, ver pedidos, taxas e repasses |

---

## 3. Mapa de páginas

Legenda de fase: **F1** MVP · **F2** entregadores · **F3** admin/back-office.

### 3.1 Público e comprador

| Rota                  | Página                 | Objetivo                                                        | Fase |
| --------------------- | ---------------------- | --------------------------------------------------------------- | ---- |
| `/`                   | Home                   | Hero, categorias, produtores em destaque, como funciona, CTA     | F1   |
| `/mercado`            | Mercado                | Listagem com busca e filtros (categoria, orgânico, distância, preço, safra) | F1   |
| `/produtores/:slug`   | Perfil do produtor     | História da fazenda, fotos, certificações, produtos, avaliações  | F1   |
| `/produto/:slug`      | Produto                | Preço/unidade, estoque, safra, produtor, avaliações, adicionar ao carrinho | F1   |
| `/cestas`             | Cestas (CSA)           | Planos de cesta semanal: tamanhos, frequência, produtores        | F1   |
| `/cestas/:slug`       | Detalhe da cesta       | O que vem na semana, possíveis trocas, assinar                   | F1   |
| `/carrinho`           | Carrinho               | Itens agrupados por produtor, taxas de entrega, cupom            | F1   |
| `/checkout`           | Checkout               | Endereço, tipo de entrega (entrega/retirada), janela, pagamento  | F1   |
| `/pedido/:id/confirmacao` | Pedido confirmado  | Resumo, prazo, próximos passos                                   | F1   |
| `/pedido/:id`         | Acompanhamento         | Linha do tempo do pedido, mapa do entregador, contato            | F1   |
| `/conta`              | Minha conta            | Abas: pedidos, endereços, favoritos, dados                        | F1   |
| `/conta/assinatura`   | Minha assinatura       | Plano ativo, pausar/retomar, trocar, histórico de cestas          | F1   |
| `/favoritos`          | Favoritos              | Produtos e produtores salvos                                     | F1   |
| `/notificacoes`       | Notificações           | Central no site, marcar como lida                                | F1   |
| `/entrar`             | Login                  | E-mail/senha, recuperação, login social (fase 2)                 | F1   |
| `/cadastrar`          | Cadastro               | Comprador (produtor vai para `/seja-produtor`)                   | F1   |
| `/recuperar-senha`    | Recuperar senha        | Solicitar link e redefinir                                       | F1   |

### 3.2 Produtor

| Rota                              | Página              | Objetivo                                                     | Fase |
| --------------------------------- | ------------------- | ------------------------------------------------------------ | ---- |
| `/seja-produtor`                  | Seja produtor       | Formulário multi-etapas: dados, propriedade, documentos, entrega | F1   |
| `/produtor`                       | Painel              | Resumo: pedidos do dia, faturamento, alertas de estoque       | F1   |
| `/produtor/produtos`              | Meus produtos       | Tabela com busca, status, estoque e ações em lote             | F1   |
| `/produtor/produtos/novo`         | Novo produto        | Formulário: fotos, categoria, preço, unidade, estoque, safra  | F1   |
| `/produtor/produtos/:id/editar`   | Editar produto      | Mesmo formulário, com histórico de preço                      | F1   |
| `/produtor/cestas`                | Cestas              | Planos ativos, assinantes, pausas da semana                   | F1   |
| `/produtor/cestas/nova`           | Nova cesta          | Montar cesta, itens, frequência, preço, limite de assinantes  | F1   |
| `/produtor/pedidos`               | Pedidos             | Fila por status, aceitar/recusar, marcar como pronto          | F1   |
| `/produtor/pedidos/:id`           | Detalhe do pedido   | Itens, comprador, entrega, etiqueta, timeline                 | F1   |
| `/produtor/disponibilidade`       | Agenda              | Janelas de entrega, dias de colheita, férias                  | F2   |
| `/produtor/ganhos`                | Ganhos              | Extrato, repasses, taxas, exportação CSV                      | F2   |
| `/produtor/perfil`                | Perfil da fazenda   | Fotos, descrição, certificações, raio de entrega              | F1   |

### 3.3 Entregador

| Rota                          | Página            | Objetivo                                              | Fase |
| ----------------------------- | ----------------- | ----------------------------------------------------- | ---- |
| `/seja-entregador`            | Seja entregador   | Cadastro, veículo, documentos, aprovação              | F2   |
| `/entregador`                 | Painel            | Corridas disponíveis, corrida ativa, ganhos do dia    | F2   |
| `/entregador/entrega/:id`     | Corrida           | Mapa, coleta, rota, entrega, comprovante com foto     | F2   |
| `/entregador/ganhos`          | Ganhos            | Extrato e repasses                                    | F2   |
| `/entregador/perfil`          | Perfil            | Dados, veículo, documentos, disponibilidade           | F2   |

### 3.4 Admin

| Rota                    | Página              | Objetivo                                                   | Fase |
| ----------------------- | ------------------- | ---------------------------------------------------------- | ---- |
| `/admin`                | Dashboard           | KPIs: GMV, pedidos, produtores ativos, tempo de entrega     | F3   |
| `/admin/produtores`     | Produtores          | Aprovar/reprovar cadastros, ver documentos                  | F3   |
| `/admin/usuarios`       | Usuários            | Busca, bloqueio, histórico                                  | F3   |
| `/admin/pedidos`        | Pedidos             | Lista com filtros e detalhe completo                        | F3   |
| `/admin/entregadores`   | Entregadores        | Aprovação e desempenho                                      | F3   |
| `/admin/categorias`     | Categorias          | CRUD de categorias e banners                                | F3   |
| `/admin/cestas`         | Cestas              | Planos, assinantes, pausas e cancelamentos                    | F3   |
| `/admin/financeiro`     | Financeiro          | Taxas, repasses, estornos, disputas                         | F3   |
| `/admin/configuracoes`  | Configurações       | Regras de entrega, raios, comissões                         | F3   |

### 3.5 Conteúdo e sistema

| Rota              | Página            | Objetivo                                        | Fase |
| ----------------- | ----------------- | ----------------------------------------------- | ---- |
| `/sobre`          | Sobre             | Missão, time, impacto                           | F1   |
| `/como-funciona`  | Como funciona     | Passo a passo para comprador e produtor         | F1   |
| `/contato`        | Contato / FAQ     | Perguntas frequentes + formulário                | F1   |
| `/termos`         | Termos de uso     | Jurídico                                        | F1   |
| `/privacidade`    | Privacidade       | LGPD                                            | F1   |
| `/404`            | Não encontrado    | Busca + sugestões                               | F1   |

**Total:** 49 rotas. F1 = 33, F2 = 7, F3 = 9.

### 3.6 Dados mockados e simulações

Como não há backend, cada tela funciona com dados locais:

| Área            | Simulação                                                          |
| --------------- | ------------------------------------------------------------------ |
| Catálogo        | JSON em `src/mocks/`: 12 produtores, 60 produtos, 6 cestas; fotos reais em `public/photos` (40 imagens, 9 MB) |
| Autenticação    | Login fake (qualquer e-mail/senha válidos); botões "entrar como comprador/produtor/entregador/admin" |
| Sessão          | Usuário e carrinho em `localStorage`; logout limpa tudo             |
| Pedidos         | Criados no checkout e salvos; status evoluem por ações manuais (aceitar, sair para entrega, entregue) |
| Pagamento Pix   | QR code placeholder + código copia-e-cola + contador de expiração; botão "simular pagamento" |
| Pagamento cartão| Validação de número (Luhn), validade e CVV; sem cobrança real; estados pago/recusado para testar telas |
| Mapa            | Leaflet + tiles OpenStreetMap, marcadores fixos e rota desenhada com pontos mockados |
| Notificações    | Geradas pelas ações (pedido aceito, saiu para entrega, cesta da semana) |
| Latência        | Atraso artificial de 300–600 ms nas stores para exercitar skeletons |

Contas de demonstração:

```
comprador@horadafeira.test  ·  senha: demo123
produtor@horadafeira.test   ·  senha: demo123
entregador@horadafeira.test ·  senha: demo123
admin@horadafeira.test      ·  senha: demo123
```

---

## 4. Estados de página (não são rotas)

Toda listagem precisa de: **carregando** (skeleton), **vazio** (ilustração +
CTA), **erro** (mensagem + tentar de novo). Todo formulário precisa de:
validação inline, estado de envio e confirmação.

---

## 5. Design system

Base: Figma **Simple Design System** (SDS) — Inter, escala de 4px, raios de 4/8/12/16px,
componentes atômicos.

### 5.1 Tokens

| Token SDS              | Valor Hora da Feira                    |
| ---------------------- | -------------------------------------- |
| `color/brand`          | Esmeralda 600 `#059669`                |
| `color/brand-hover`    | Esmeralda 700 `#047857`                |
| `color/brand-subtle`   | Esmeralda 50 `#ecfdf5`                 |
| `color/accent`         | Tomate 500 `#ff6347`                   |
| `color/accent-hover`   | Tomate 600 `#ed4a2c`                   |
| `color/accent-subtle`  | Tomate 50 `#fff1ee`                    |
| `color/text`           | Cinza 900 `#111827`                    |
| `color/text-muted`     | Cinza 600 `#4b5563`                    |
| `color/border`         | Cinza 200 `#e5e7eb`                    |
| `color/background`     | Branco / Cinza 50 `#f9fafb`            |
| `font/family`          | Inter                                  |
| `spacing`              | 4px base (1,2,3,4,6,8,12,16,24 → 4–96px) |
| `radius`               | 8px padrão · 12px cards · full pílulas |
| `shadow`               | suave, 1 nível (SDS)                   |

Escalas completas em `tailwind.config`:
- **esmeralda:** 50 `#ecfdf5` · 100 `#d1fae5` · 200 `#a7f3d0` · 300 `#6ee7b7`
  · 400 `#34d399` · 500 `#10b981` · 600 `#059669` · 700 `#047857` · 800
  `#065f46` · 900 `#064e3b` · 950 `#022c22`
- **tomate:** 50 `#fff1ee` · 100 `#ffe0d9` · 200 `#ffc2b3` · 300 `#ff9c85` ·
  400 `#ff7a5c` · 500 `#ff6347` · 600 `#ed4a2c` · 700 `#c43a20` · 800 `#9c2f1b`
  · 900 `#7a2716`

### 5.2 Componentes compartilhados

Botão (primário/secundário/terciário/perigo), Input, Select, Textarea, Checkbox,
Radio, Switch, Card, Badge, Avatar, Tabs, Modal, Drawer (carrinho), Toast,
Breadcrumb, Paginação, Accordion (FAQ), Empty state, Skeleton, Rating (estrelas),
Price tag, Quantity stepper, Stepper (checkout), Timeline (pedido), Map wrapper,
Upload de imagem, Data table (painéis).

### 5.3 Ícones

Font Awesome 6 Free (via `@fortawesome` npm, tree-shaken):

| Uso             | Ícone                        |
| --------------- | ---------------------------- |
| Marca / logo    | `fa-seedling`                |
| Busca           | `fa-magnifying-glass`        |
| Carrinho        | `fa-cart-shopping`           |
| Favorito        | `fa-heart` / `fa-heart` (solid/regular) |
| Entrega         | `fa-truck-fast`              |
| Retirada        | `fa-store`                   |
| Orgânico        | `fa-leaf`                    |
| Avaliação       | `fa-star`                    |
| Localização     | `fa-location-dot`            |
| Produtor        | `fa-tractor`                 |
| Pagamento       | `fa-credit-card` / `fa-pix` (marca) |
| Sucesso / Erro  | `fa-circle-check` / `fa-circle-exclamation` |

---

## 6. Stack e estrutura de pastas

```
src/
  assets/            # imagens, ícones locais
  components/
    ui/              # átomos SDS (Button, Input, Card...)
    layout/          # Header, Footer, Shells por perfil
    marketplace/     # ProductCard, FarmCard, FilterSidebar...
    checkout/        # CartLine, DeliveryPicker, PaymentForm
    producer/        # ProductForm, OrderQueue...
  composables/       # useCart, useAuth, useDelivery, useToast
  layouts/           # PublicLayout, BuyerLayout, ProducerLayout...
  mocks/             # JSON e geradores de dados falsos
  pages/             # uma pasta por rota
  router/
  stores/            # Pinia: auth, cart, catalog, orders, notifications
  services/          # mock client, formatting (BRL, CEP, CPF/CNPJ)
  styles/            # tailwind.css, tokens
```

- **Vue 3** com `<script setup>` + TypeScript.
- **Vue Router** com guards por perfil (`meta.requiresAuth`, `meta.role`).
- **Pinia** para carrinho, sessão e catálogo.
- **Tailwind** com os tokens acima; sem CSS solto além de `@layer components`.
- **Font Awesome** via componentes, nunca `<i class>` solto.
- **Leaflet** para mapas (tiles OSM), usado no acompanhamento e na corrida.
- **QR code** gerado localmente para o Pix simulado (lib leve, ex. `qrcode`).
- Dinâmico via SPA com dados mockados; **nenhuma chamada de API**. Meta tags
  por rota para SEO; prerender opcional depois.

---

## 7. Modelo de dados (rascunho)

Tipos em `src/types/`; os registros vivem nos mocks e nas stores (sem banco).

`users` (role) · `addresses` · `producers` · `products` · `categories` ·
`product_images` · `orders` · `order_items` · `deliveries` · `delivery_slots` ·
`reviews` · `favorites` · `coupons` · `payouts` · `documents` · `notifications`

Regras centrais:
- Pedido pode ter itens de **vários produtores** (subpedidos por produtor).
- Cada subpedido escolhe: entrega pelo produtor, entregador da plataforma ou retirada.
- Taxa de entrega calculada por distância + janela; retirada é grátis.
- Estoque decrementado ao confirmar pagamento; reserva temporária no checkout.

---

## 8. Convenções

- Preços em `R$ 0,00` com `Intl.NumberFormat('pt-BR')`.
- Máscaras: CEP `00000-000`, CPF `000.000.000-00`, CNPJ, telefone `(00) 00000-0000`.
- Unidades de venda: kg, g, unidade, dúzia, maço, cesta.
- Copy curta, direta, sem jargão; botões no imperativo ("Adicionar", "Finalizar").
- Acessibilidade: foco visível, contraste AA, labels em todos os inputs,
  navegação por teclado em modais e drawers.

---

## 9. Fases

1. **F1 — Comprador + Produtor:** home, mercado, produtor, produto, cestas,
   carrinho, checkout simulado (Pix/cartão), confirmação e acompanhamento com
   mapa, auth fake, conta, assinatura, notificações, seja-produtor, painel do
   produtor e páginas institucionais.
2. **F2 — Logística:** cadastro e painel do entregador, corrida com mapa,
   agenda do produtor, ganhos, avaliações.
3. **F3 — Back-office:** admin completo, cestas, financeiro, moderação,
   relatórios.

---

## 10. Decidido na v1

- Fotos reais de bancos livres (Unsplash, Wikimedia Commons, StockSnap), com
  créditos e licenças em `public/photos/CREDITS.md`.
- Logo em SVG, entregue em `src/assets/brand/` (lockup horizontal, símbolo e favicon).
- Mapa Carto Positron (`light_all`) com marcadores, rota e controles em esmeralda;
  ruas cinza, fundo branco. Se precisar de verde nas áreas verdes do mapa,
  trocar por MapLibre com estilo customizado na fase 2.
