import { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';

export function useTransactions(filters = {}) {
  const { state, dispatch } = useFinance();

  const filtered = useMemo(() => {
    let txs = [...state.transactions];
    if (filters.type) txs = txs.filter(t => t.type === filters.type);
    if (filters.category) txs = txs.filter(t => t.category === filters.category);
    if (filters.month) {
      txs = txs.filter(t => t.date.startsWith(filters.month));
    }
    return txs.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [state.transactions, filters.type, filters.category, filters.month]);

  const addTransaction = (tx) => dispatch({ type: 'ADD_TRANSACTION', payload: tx });
  const deleteTransaction = (id) => dispatch({ type: 'DELETE_TRANSACTION', payload: id });

  return { transactions: filtered, addTransaction, deleteTransaction };
}

export function useBalance() {
  const { state } = useFinance();

  return useMemo(() => {
    const totalIncome = state.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = state.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpenses;

    const byMonth = {};
    state.transactions.forEach(t => {
      const month = t.date.substring(0, 7);
      if (!byMonth[month]) byMonth[month] = { income: 0, expenses: 0, month };
      if (t.type === 'income') byMonth[month].income += t.amount;
      else byMonth[month].expenses += t.amount;
    });

    const monthlyData = Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month));

    return { totalIncome, totalExpenses, balance, monthlyData };
  }, [state.transactions]);
}

export function useBudgets() {
  const { state, dispatch } = useFinance();

  const budgetStatus = useMemo(() => {
    const currentMonth = new Date().toISOString().substring(0, 7);
    const expensesByCategory = {};

    state.transactions
      .filter(t => t.type === 'expense' && t.date.startsWith(currentMonth))
      .forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
      });

    return Object.entries(state.budgets).map(([category, budget]) => {
      const spent = expensesByCategory[category] || 0;
      const percentage = Math.min((spent / budget) * 100, 100);
      return { category, budget, spent, percentage, isOver: spent > budget };
    });
  }, [state.transactions, state.budgets]);

  const categoryExpenses = useMemo(() => {
    const map = {};
    state.transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [state.transactions]);

  const updateBudget = (category, amount) =>
    dispatch({ type: 'UPDATE_BUDGET', payload: { category, amount } });

  return { budgetStatus, categoryExpenses, updateBudget };
}

export function useFormatCurrency() {
  const { state } = useFinance();
  return (amount) =>
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: state.currency }).format(amount);
}
