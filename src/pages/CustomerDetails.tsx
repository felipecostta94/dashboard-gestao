import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  Plus,
  X,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useTransactions, type Transaction } from '../hooks/useTransactions';

export function CustomerDetails() {
  const { email } = useParams<{ email: string }>();
  const navigate = useNavigate();
  const { transactions, addTransaction, toggleTransactionStatus } = useTransactions();

  const decodedEmail = decodeURIComponent(email || '').toLowerCase();

  // Filtra apenas as transações deste cliente
  const customerTransactions = transactions.filter(
    (tx) => tx.customerEmail.toLowerCase() === decodedEmail
  );

  // Estados de filtro local da tabela do cliente
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');

  // Estados do modal de Nova Cobrança rápida para este cliente
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPlan, setNewPlan] = useState('Pro (Mensal)');
  const [newAmount, setNewAmount] = useState('899.40');

  const getCalculatedDate = (daysToAdd: number = 30, addYears: number = 0) => {
    const d = new Date();
    if (addYears > 0) d.setFullYear(d.getFullYear() + addYears);
    else d.setDate(d.getDate() + daysToAdd);
    return d.toISOString().split('T')[0];
  };

  const [newDueDate, setNewDueDate] = useState(getCalculatedDate(30));

  const planDefaultPrices: Record<string, string> = {
    'Enterprise (Anual)': '14500.00',
    'Pro (Mensal)': '899.40',
    'Starter (Mensal)': '299.00',
    'Starter (Trial 15 Dias)': '0.00',
    'Cobrança Avulsa': '150.00',
  };

  // Se o cliente não existir (ex: URL digitada errada ou excluído)
  if (customerTransactions.length === 0) {
    return (
      <div className="space-y-6 pb-10">
        <Button
          variant="outline"
          onClick={() => navigate('/customers')}
          className="flex items-center gap-2 text-xs border-slate-700 text-slate-300"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para Clientes
        </Button>
        <Card className="p-12 text-center border-slate-800 bg-slate-900/40">
          <p className="text-slate-400 text-sm">Cliente não encontrado ou sem histórico de transações.</p>
        </Card>
      </div>
    );
  }

  // Dados consolidados do cliente
  const latestTx = customerTransactions[0];
  const customerName = latestTx.customerName;
  const customerEmail = latestTx.customerEmail;
  const currentPlan = latestTx.plan.split(' ')[0];
  const joinedDate = customerTransactions[customerTransactions.length - 1].date;

  // Cálculo dos KPIs do cliente
  const totalLTV = customerTransactions
    .filter((tx) => tx.status === 'paid')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const hasPaid = customerTransactions.some((tx) => tx.status === 'paid');
  const isTrial = latestTx.plan.toLowerCase().includes('trial');
  const customerStatus = hasPaid ? 'Ativo' : isTrial ? 'Trial' : 'Inativo';

  const pendingOrOverdue = customerTransactions.find(
    (tx) => tx.status === 'pending' || tx.status === 'overdue'
  );
  const nextDueDate = pendingOrOverdue ? pendingOrOverdue.dueDate : 'Em dia';

  // Filtragem de busca (por mês, plano, ID ou valor) e status
  const filteredHistory = customerTransactions.filter((tx) => {
    const matchesSearch =
      tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.plan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.date.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.dueDate.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handlePlanChange = (planValue: string) => {
    setNewPlan(planValue);
    setNewAmount(planDefaultPrices[planValue] || '0.00');
    if (planValue.includes('Enterprise')) setNewDueDate(getCalculatedDate(0, 1));
    else if (planValue.includes('Trial')) setNewDueDate(getCalculatedDate(15));
    else if (planValue.includes('Avulsa')) setNewDueDate(getCalculatedDate(10));
    else setNewDueDate(getCalculatedDate(30));
  };

  const handleCreateCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDueDate) return;

    const today = new Date();
    const dueDateObj = new Date(newDueDate + 'T00:00:00');
    const finalAmount = newPlan.includes('Trial') ? 0.0 : parseFloat(newAmount) || 0;

    const newTx: Transaction = {
      id: `tx_${Date.now().toString().slice(-4)}`,
      customerName,
      customerEmail,
      plan: newPlan,
      amount: finalAmount,
      status: 'pending',
      date: today.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }),
      dueDate: dueDateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }),
    };

    addTransaction(newTx);
    setIsModalOpen(false);
  };

  const formatCurrency = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const getStatusBadge = (status: Transaction['status'], id: string) => {
    switch (status) {
      case 'paid':
        return (
          <button
            onClick={() => toggleTransactionStatus(id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/20 transition-colors cursor-pointer"
            title="Clique para alterar status"
          >
            <CheckCircle2 className="w-3 h-3" /> Pago
          </button>
        );
      case 'pending':
        return (
          <button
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
      {/* Cabeçalho e Ações */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/customers')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
            title="Voltar"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(customerName)}`}
            alt={customerName}
            className="w-12 h-12 rounded-full border border-slate-700 bg-slate-800"
          />
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-white">{customerName}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Plano {currentPlan}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400 mt-1">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> {customerEmail}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Cliente desde {joinedDate}
              </span>
            </div>
          </div>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 text-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Nova Cobrança para {customerName.split(' ')[0]}
        </Button>
      </div>

      {/* 3 Mini-Cards de Resumo do Cliente */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between border-slate-800 bg-slate-900/40">
          <div>
            <p className="text-xs text-slate-400">Total Pago (LTV)</p>
            <h3 className="text-lg font-bold text-emerald-400 mt-1">{formatCurrency(totalLTV)}</h3>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <DollarSign className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between border-slate-800 bg-slate-900/40">
          <div>
            <p className="text-xs text-slate-400">Status da Assinatura</p>
            <h3 className="text-lg font-bold text-white mt-1">{customerStatus}</h3>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between border-slate-800 bg-slate-900/40">
          <div>
            <p className="text-xs text-slate-400">Próximo Vencimento</p>
            <h3 className="text-lg font-bold text-amber-400 mt-1">{nextDueDate}</h3>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Calendar className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Histórico de Faturas do Cliente */}
      <Card className="overflow-hidden border-slate-800 bg-slate-900/40">
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/50">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por mês (ex: Jan, Fev), plano ou ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="all">Todas as Faturas ({customerTransactions.length})</option>
              <option value="paid">Pagas</option>
              <option value="pending">Pendentes</option>
              <option value="overdue">Atrasadas</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/30">
                <th className="py-3 px-4 font-semibold">ID Fatura</th>
                <th className="py-3 px-4 font-semibold">Plano / Descrição</th>
                <th className="py-3 px-4 font-semibold">Emissão</th>
                <th className="py-3 px-4 font-semibold">Vencimento</th>
                <th className="py-3 px-4 font-semibold">Valor</th>
                <th className="py-3 px-4 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Nenhuma fatura encontrada para o filtro selecionado.
                  </td>
                </tr>
              ) : (
                filteredHistory.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-indigo-400 font-medium">{tx.id}</td>
                    <td className="py-3.5 px-4 text-slate-200 font-medium">{tx.plan}</td>
                    <td className="py-3.5 px-4 text-slate-400">{tx.date}</td>
                    <td className="py-3.5 px-4 text-slate-400">{tx.dueDate}</td>
                    <td className="py-3.5 px-4 font-semibold text-white">{formatCurrency(tx.amount)}</td>
                    <td className="py-3.5 px-4 text-right">{getStatusBadge(tx.status, tx.id)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal de Nova Cobrança Pré-preenchida */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-indigo-400" /> Nova Fatura — {customerName}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCharge} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Plano / Descrição *</label>
                <select
                  value={newPlan}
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
                  disabled={newPlan.includes('Trial')}
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Data de Vencimento *</label>
                <input
                  type="date"
                  required
                  disabled={newPlan.includes('Trial')}
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs border-slate-700 text-slate-300"
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" className="text-xs">
                  Gerar Cobrança
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}