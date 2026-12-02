# 📊 SaaS Core — Dashboard Financeiro & Gestão de Clientes

Aplicação web front-end desenvolvida em **React**, **TypeScript**, **Vite** e **Tailwind CSS** para acompanhamento financeiro SaaS, gestão de assinaturas, controle de transações e visão 360° de clientes.

🔗 **Acesse a versão live:** [https://dashboard-gestao-zeta.vercel.app](https://dashboard-gestao-zeta.vercel.app)

---

## 🚀 Sobre o Projeto

Este projeto faz parte da minha evolução prática no ecossistema moderno de front-end (**React**, **TypeScript** e **Tailwind CSS**). O objetivo foi construir um painel de gestão SaaS com métricas dinâmicas, fluxo completo de clientes e cobranças, rotas protegidas e persistência local com preparação para integração futura com APIs HTTP.

---

## ✨ Funcionalidades

- 📊 **Visão Geral (Dashboard):** KPIs financeiros, gráfico de receita, distribuição de planos e transações recentes em layout responsivo em tema escuro.
- 👥 **Gestão de Clientes (`/customers`):** Listagem de clientes, acesso rápido ao perfil detalhado, criação, edição e remoção de registros.
- 🔎 **Perfil 360° do Cliente (`/customers/:email`):**
  - Cálculo dinâmico de **Total Pago (LTV)**, **Status da Assinatura** (`Ativo`, `Trial` ou `Inativo`) e **Próximo Vencimento**.
  - Histórico individual de faturas com busca por mês, plano, ID ou vencimento e filtro por status (`paid`, `pending`, `overdue`).
  - Modal de **Nova Cobrança** pré-preenchido com planos (`Enterprise`, `Pro`, `Starter`, `Trial 15 Dias`, `Cobrança Avulsa`), valores padrão e cálculo automático de vencimento.
  - Alternância rápida de status das faturas com recálculo imediato dos indicadores.
- 💳 **Transações & Faturas (`/transactions`):** Consolidação de valores recebidos, pendentes e em atraso, busca, filtro por status e registro de novas transações.
- 🔐 **Autenticação e Navegação:** Rotas protegidas por contexto de autenticação (`AuthContext`), alternância de tema (`ThemeContext`), roteamento SPA com `React Router DOM` e layout estruturado (`AppLayout`).

---

## 🧠 Arquitetura e React

- **Hooks nativos (`useState`, `useEffect`, `useCallback`, `useMemo`):** Controle de estados locais, sincronização de dados, memorização de callbacks e cálculos derivados.
- **Custom Hook (`useTransactions`):** Isolamento da regra de negócio, sanitização de valores monetários e operações de leitura/escrita em `localStorage`.
- **Context API (`AuthContext`, `ThemeContext`):** Compartilhamento global de sessão/autenticação e tema da aplicação.
- **Componentização:** Separação entre layout (`AppLayout`), componentes reutilizáveis de UI (`Card`, `Button`, `Badge`, `Input`), seções do dashboard e páginas por rota.

---

## 🌐 APIs e Persistência de Dados

- **Web Storage API (`localStorage`):** Persistência das transações na chave `saas_transactions`, com suporte a reset para dados iniciais (`INITIAL_TRANSACTIONS`) e tratamento seguro de valores formatados em `BRL` (`R$`).
- **DiceBear API:** Geração dinâmica de avatares de clientes por URL (`[https://api.dicebear.com/7.x/avataaars/svg?seed=](https://api.dicebear.com/7.x/avataaars/svg?seed=)...`).
- **Preparação para Backend/REST:** Camada de dados organizada em hooks e contextos para facilitar a troca ou integração com endpoints HTTP e webhooks de pagamento.

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Uso |
| :--- | :--- |
| **React** | Construção da interface SPA e componentização |
| **TypeScript** | Tipagem estática e segurança no código |
| **Vite** | Build tool e servidor de desenvolvimento |
| **Tailwind CSS** | Estilização utilitária e design system responsivo |
| **React Router DOM** | Navegação declarativa e rotas dinâmicas |
| **Recharts** | Gráficos e visualização de métricas |
| **Lucide React** | Ícones da interface |
| **Web Storage API / DiceBear** | Persistência local (`localStorage`) e avatares dinâmicos |

---

## 📁 Estrutura do Projeto

```text
src/
├── components/
│   ├── dashboard/   # MetricsGrid, RevenueChart e RecentTransactions
│   ├── layout/      # AppLayout, Sidebar e Header
│   └── ui/          # Componentes reutilizáveis (Card, Button, Badge, Input, etc.)
├── context/         # AuthContext e ThemeContext
├── hooks/           # Hook customizado useTransactions
├── pages/           # Páginas das rotas (Dashboard, Customers, CustomerDetails, Transactions, Analytics, etc.)
├── types/           # Tipagens TypeScript da aplicação
├── utils/           # Funções utilitárias (ex.: cn)
├── App.tsx          # Rotas principais e providers
└── main.tsx         # Ponto de entrada da aplicação
```

## 📦 Como Executar o Projeto Localmente

### Pré-requisitos
- **Node.js** (versão 18 ou superior)
- **Git**

### Passo a passo

```bash
# 1. Clone o repositório
git clone [https://github.com/felipecostta94/dashboard-gestao.git](https://github.com/felipecostta94/dashboard-gestao.git)

# 2. Acesse a pasta do projeto
cd dashboard-gestao

# 3. Instale as dependências
npm install

# 4. Execute o servidor de desenvolvimento
npm run dev

# 5. Gere o build de produção
npm run build
