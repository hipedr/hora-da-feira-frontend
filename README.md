# Hora da Feira

Protótipo de frontend de um mercado digital de produtores locais. O comprador
encontra produtos frescos, cestas semanais e produtores da região, monta o
carrinho e finaliza com Pix ou cartão simulados.

**Demo:** rode localmente com `npm run dev` (veja abaixo).

## Stack

- **Vue 3** com `<script setup>` + TypeScript
- **Vite** + **Vue Router** + **Pinia**
- **Tailwind CSS v4** com tokens próprios (esmeralda + tomate)
- **Font Awesome** (ícones via componentes)
- **Leaflet** (mapas com tiles Carto Positron) e **qrcode** (Pix simulado)
- Fotos reais em `public/photos` para funcionar offline

> Frontend only: sem backend, sem API real. Catálogo em mocks, carrinho, sessão
> e assinaturas em `localStorage`. Pagamento e mapa são simulações.

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # vue-tsc + build de produção
npm run preview  # serve o build
```

Requisitos: Node 20+.

## Contas de demonstração

Senha para todas: `demo123`

| Perfil | E-mail |
| --- | --- |
| Comprador | `comprador@horadafeira.test` |
| Produtor | `produtor@horadafeira.test` |
| Entregador | `entregador@horadafeira.test` |
| Admin | `admin@horadafeira.test` |

## Páginas implementadas

- `/` — home com destaques, categorias, cestas e produtores
- `/mercado` — catálogo com busca, filtros e ordenação
- `/produto/:slug` — detalhe do produto e adição ao carrinho
- `/produtores/:slug` — perfil do produtor
- `/cestas` — planos de assinatura semanal (assinar/pausar)
- `/carrinho` — itens, quantidades, entrega ou retirada
- `/checkout` — dados, entrega, Pix (QR code) ou cartão, confirmação
- `/entrar` — login fake com contas de demonstração
- `*` — página 404

O sitemap completo (49 rotas, fases F1–F3) está em [`project.md`](./project.md).

## Estrutura

```
src/
  assets/brand/      logo e símbolo em SVG
  components/        UI, layout e cards
  layouts/           PublicLayout
  mocks/             dados de produtores, produtos, cestas e fotos
  pages/             páginas da aplicação
  router/            rotas e títulos
  services/          formatação (BRL, distância)
  stores/            catálogo, carrinho, sessão, notificações
  styles/            tokens Tailwind e utilitários
  types/             tipos de domínio
public/photos/       fotos locais + CREDITS.md
```

## Fotos

Imagens de Unsplash, Wikimedia Commons, StockSnap e Rawpixel. Créditos,
licenças e links por arquivo em [`public/photos/CREDITS.md`](./public/photos/CREDITS.md).

## Próximos passos

Conforme `project.md`: acompanhamento do pedido com mapa, conta e notificações,
painel do produtor, cadastro de produtor e páginas institucionais. Depois,
logística do entregador (F2) e back-office admin (F3).
