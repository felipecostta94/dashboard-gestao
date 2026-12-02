import { useState } from 'react';
import {
  Search,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  DollarSign,
  X,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useTransactions, type Transaction } from '../hooks/useTransactions';

export function Transactions() {
  const { transactions, addTransaction, toggleTransactionStatus } = useTransactions();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');

  // Estado do modal de nova cobrança / transação
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [plan, setPlan] = useState('Pro (Mensal)');
  const [amount, setAmount] = useState('899.40');

  const getCalculatedDate = (daysToAdd: number = 30, addYears: number = 0) => {
    const d = new Date();
    if (addYears > 0) d.setFullYear(d.getFullYear() + addYears);
    else d.setDate(d.getDate() + daysToAdd);
    return d.toISOString().split('T')[0];
  };

  const [dueDate, setDueDate] = useState(getCalculatedDate(30));

  const planDefaultPrices: Record<string, string> = {
    'Enterprise (Anual)': '14500.00',
    'Pro (Mensal)': '899.40',
    'Starter (Mensal)': '299.00',
    'Starter (Trial 15 Dias)': '0.00',
    'Cobrança Avulsa': '150.00',
  };

  const handlePlanChange = (selectedPlan: string) => {
    setPlan(selectedPlan);
    setAmount(planDefaultPrices[selectedPlan] || '0.00');
    if (selectedPlan.includes('Enterprise')) setDueDate(getCalculatedDate(0, 1));
    else if (selectedPlan.includes('Trial')) setDueDate(getCalculatedDate(15));
    else if (selectedPlan.includes('Avulsa')) setDueDate(getCalculatedDate(10));
    else setDueDate(getCalculatedDate(30));
  };

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim() || !dueDate) return;

    const today = new Date();
    const dueDateObj = new Date(`${dueDate}T00:00:00`);
    const finalAmount = plan.includes('Trial') ? 0.0 : parseFloat(amount) || 0;

    const newTx: Transaction = {
      id: `tx_${Date.now().toString().slice(-4)}`,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      plan,
      amount: finalAmount,
      status: 'pending',
      date: today.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      dueDate: dueDateObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    addTransaction(newTx);
    setCustomerName('');
    setCustomerEmail('');
    setIsModalOpen(false);
  };

  const formatCurrency = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch =
      tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.plan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.date.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPaid = transactions
    .filter((tx) => tx.status === 'paid')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const totalPending = transactions
    .filter((tx) => tx.status === 'pending')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const totalOverdue = transactions
    .filter((tx) => tx.status === 'overdue')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const getStatusBadge = (status: Transaction['status'], id: string) => {
    switch (status) {
      case 'paid':
        return (
          <button
            type="button"
            onClick={() => toggleTransactionStatus(id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/20 transition-colors cursor-pointer"
            title="Clique para alternar status"
          >
            <CheckCircle2 className="w-3 h-3" /> Pago
          </button>
        );
      case 'pending':
        return (
          <button
            type="button"
            onClick={() => toggleTransactionStatus(id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/25 hover:bg-amber-500/20 transition-colors cursor-pointer"
            title="Clique para marcar como Pago"
          >
            <Clock className="w-3 h-3" /> Pendente
          </button>
        );
      case 'overdue':
        return (
          <button
            type="button"
            onClick={() => toggleTransactionStatus(id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-red-500/10 text-red-400 border border-red-500/25 hover:bg-red-500/20 transition-colors cursor-pointer"
            title="Clique para marcar como Pago"
          >
            <AlertCircle className="w-3 h-3" /> Atrasado
          </button>
        );
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Transações & Faturas</h1>
          <p className="text-xs text-slate-400">
            Acompanhe cobranças, pagamentos confirmados e faturas em aberto
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 text-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Nova Transação
        </Button>
      </div>

      {/* Resumo Financeiro Rápido */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between border-slate-800 bg-slate-900/40">
          <div>
            <p className="text-xs text-slate-400">Recebido (Pago)</p>
            <h3 className="text-lg font-bold text-emerald-400 mt-1">
              {formatCurrency(totalPaid)}
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between border-slate-800 bg-slate-900/40">
          <div>
            <p className="text-xs text-slate-400">A Receber (Pendente)</p>
            <h3 className="text-lg font-bold text-amber-400 mt-1">
              {formatCurrency(totalPending)}
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between border-slate-800 bg-slate-900/40">
          <div>
            <p className="text-xs text-slate-400">Em Atraso</p>
            <h3 className="text-lg font-bold text-red-400 mt-1">
              {formatCurrency(totalOverdue)}
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
            <AlertCircle className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Filtros e Tabela */}
      <Card className="overflow-hidden border-slate-800 bg-slate-900/40">
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/50">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por cliente, e-mail, plano ou ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="all">Todos os Status ({transactions.length})</option>
              <option value="paid">Pagos</option>
              <option value="pending">Pendentes</option>
              <option value="overdue">Atrasados</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/30">
                <th className="py-3 px-4 font-semibold">ID</th>
                <th className="py-3 px-4 font-semibold">Cliente</th>
                <th className="py-3 px-4 font-semibold">Plano</th>
                <th className="py-3 px-4 font-semibold">Data</th>
                <th className="py-3 px-4 font-semibold">Vencimento</th>
                <th className="py-3 px-4 font-semibold">Valor</th>
                <th className="py-3 px-4 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    Nenhuma transação encontrada para os filtros atuais.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-indigo-400 font-medium">{tx.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-white">{tx.customerName}</div>
                      <div className="text-[11px] text-slate-400">{tx.customerEmail}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-200">{tx.plan}</td>
                    <td className="py-3.5 px-4 text-slate-400">{tx.date}</td>
                    <td className="py-3.5 px-4 text-slate-400">{tx.dueDate}</td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-right">{getStatusBadge(tx.status, tx.id)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Nova Transação */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-indigo-400" /> Nova Transação
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTransaction} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Nome do Cliente *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex: Lucas Almeida"
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  E-mail do Cliente *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="lucas@empresa.com"
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Plano *</label>
                <select
                  value={plan}
                  onChange={(e) => handlePlanChange(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Enterprise (Anual)">Enterprise (Anual)</option>
                  <option value="Pro (Mensal)">Pro (Mensal)</option>
                  <option value="Starter (Mensal)">Starter (Mensal)</option>
                  <option value="Starter (Trial 15 Dias)">Starter (Trial 15 Dias)</option>
                  <option value="Cobrança Avulsa">Cobrança Avulsa</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Valor (R$) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  disabled={plan.includes('Trial')}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Vencimento *
                </label>
                <input
                  type="date"
                  required
                  disabled={plan.includes('Trial')}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs border-slate-700 text-slate-300"
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" className="text-xs">
                  Salvar Transação
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;