import { useState, useEffect, useCallback } from 'react';

export interface Transaction {
  id: string;
  customerName: string;
  customerEmail: string;
  plan: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  date: string;
  dueDate: string;
}

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_101',
    customerName: 'Ana Beatris',
    customerEmail: 'ana.beatris@techsolucoes.com',
    plan: 'Enterprise (Anual)',
    amount: 14500.00,
    status: 'paid',
    date: '15 Jan 2026',
    dueDate: '15 Jan 2026',
  },
  {
    id: 'tx_102',
    customerName: 'Carlos Eduardo',
    customerEmail: 'carlos@inovacaodigital.io',
    plan: 'Pro (Mensal)',
    amount: 899.40,
    status: 'paid',
    date: '02 Fev 2026',
    dueDate: '02 Fev 2026',
  },
  {
    id: 'tx_103',
    customerName: 'Fernanda Lima',
    customerEmail: 'nanda.lima@designstudio.br',
    plan: 'Starter (Trial 15 Dias)',
    amount: 0.00,
    status: 'pending',
    date: '01 Nov 2026',
    dueDate: '16 Nov 2026',
  },
  {
    id: 'tx_104',
    customerName: 'Ricardo Mendes',
    customerEmail: 'ricardo@mendesconsultoria.com',
    plan: 'Pro (Mensal)',
    amount: 899.40,
    status: 'overdue',
    date: '10 Mar 2026',
    dueDate: '10 Abr 2026',
  },
];

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const loadTransactions = useCallback(() => {
    const saved = localStorage.getItem('saas_transactions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const sanitized: Transaction[] = parsed.map((tx: any) => ({
          ...tx,
          amount:
            typeof tx.amount === 'string'
              ? parseFloat(tx.amount.replace('R$', '').replace(/\./g, '').replace(',', '.')) || 0
              : Number(tx.amount) || 0,
        }));
        setTransactions(sanitized);
      } catch {
        setTransactions(INITIAL_TRANSACTIONS);
        localStorage.setItem('saas_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
      }
    } else {
      setTransactions(INITIAL_TRANSACTIONS);
      localStorage.setItem('saas_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const saveTransactions = (updated: Transaction[]) => {
    setTransactions(updated);
    localStorage.setItem('saas_transactions', JSON.stringify(updated));
  };

  const addTransaction = (newTx: Transaction) => {
    saveTransactions([newTx, ...transactions]);
  };

  const toggleTransactionStatus = (id: string) => {
    const updated = transactions.map((tx) => {
      if (tx.id === id) {
        const nextStatus: Transaction['status'] = tx.status === 'paid' ? 'pending' : 'paid';
        return { ...tx, status: nextStatus };
      }
      return tx;
    });
    saveTransactions(updated);
  };

  const deleteCustomerTransactions = (email: string) => {
    const filtered = transactions.filter(
      (tx) => tx.customerEmail.toLowerCase() !== email.toLowerCase()
    );
    saveTransactions(filtered);
  };

  const resetDemoData = () => {
    saveTransactions(INITIAL_TRANSACTIONS);
  };

  return {
    transactions,
    addTransaction,
    toggleTransactionStatus,
    deleteCustomerTransactions,
    resetDemoData,
  };
}