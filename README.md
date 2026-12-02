# SaaS Core — Dashboard Financeiro & Gestão de Clientes

Aplicação web front-end desenvolvida em **React**, **TypeScript** e **Tailwind CSS** para acompanhamento financeiro SaaS, gestão de assinaturas, controle de transações e visão 360° de clientes.

## Funcionalidades

- **Visão Geral (Dashboard):** KPIs financeiros, gráfico de receita e distribuição de planos em um layout responsivo em tema escuro.
- **Gestão de Clientes (`/customers`):** Listagem de clientes, acesso rápido ao perfil detalhado, criação/edição e remoção de registros.
- **Perfil 360° do Cliente (`/customers/:email`):**
  - Cálculo dinâmico de **Total Pago (LTV)**, **Status da Assinatura** (`Ativo`, `Trial` ou `Inativo`) e **Próximo Vencimento**.
  - Histórico individual de faturas com busca por mês, plano, ID ou vencimento e filtro por status (`paid`, `pending`, `overdue`).
  - Modal de **Nova Cobrança** pré-preenchido com planos (`Enterprise`, `Pro`, `Starter`, `Trial 15 Dias`, `Cobrança Avulsa`), valores padrão e cálculo automático de vencimento.
  - Alternância rápida de status das faturas com recálculo imediato dos indicadores.
- **Transações & Faturas (`/transactions`):** Consolidação de valores recebidos, pendentes e em atraso, busca, filtro por status e registro de novas transações.
- **Autenticação e Navegação:** Rotas protegidas por contexto de autenticação (`AuthContext`), suporte a tema (`ThemeContext`) e layout estruturado (`AppLayout`).

## O Que Foi Usado de React

- **Hooks nativos (`useState`, `useEffect`, `useCallback`):** Gerenciamento de estados locais (filtros, busca, modais e formulários), sincronização de efeitos colaterais e memorização de callbacks para evitar recriações desnecessárias.
- **Custom Hook (`useTransactions`):** Extração da regra de negócio, sanitização de valores e operações de leitura/escrita de transações para um hook reutilizável, mantendo a camada de UI mais limpa.
- **Context API (`AuthContext`, `ThemeContext`):** Compartilhamento de estado global (autenticação/sessão e tema da aplicação) entre rotas e componentes sem *prop drilling* excessivo.
- **Componentização e Reuso:** Separação clara entre layout (`AppLayout`), componentes de UI (`Card`, `Button`), blocos do dashboard (`MetricsGrid`, `RevenueChart`, `RecentTransactions`) e páginas de rota (`Customers`, `CustomerDetails`, `Transactions`, etc.).
- **React Router DOM:** Roteamento declarativo, rotas protegidas/condicionais por estado de autenticação e rotas dinâmicas com parâmetros (`/customers/:email`, `/customers/edit/:id`) usando `useParams` e `useNavigate`.

## Uso de APIs e Persistência de Dados

- **Persistência local via Web Storage API (`localStorage`):** As transações são persistidas sob a chave `saas_transactions`, com leitura, gravação, reset de dados de demonstração (`INITIAL_TRANSACTIONS`) e sanitização de valores monetários (convertendo strings formatadas como `R$` ou números inválidos com segurança).
- **API externa de avatares (DiceBear):** Geração dinâmica de avatares de clientes via URL (`https://api.dicebear.com/7.x/avataaars/svg?seed=...`) a partir do nome do cliente.
- **Preparação para API HTTP / Backend:** A camada de acesso a dados foi isolada em hooks e contextos, facilitando a substituição ou complementação do `localStorage` por requisições assíncronas (`fetch` ou `axios`) para endpoints REST/GraphQL de clientes, cobranças e webhooks de pagamento no futuro.

## Stack Utilizada

- **React** + **TypeScript**
- **React Router DOM**
- **Tailwind CSS**
- **Lucide React**
- **Web Storage API (`localStorage`)** & **DiceBear API**

## Como Executar Localmente

```bash
# Clone o repositório
git clone [https://github.com/felipecostta94/dashboard-gestao.git](https://github.com/felipecostta94/dashboard-gestao.git)

# Acesse a pasta do projeto
cd dashboard-gestao

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
