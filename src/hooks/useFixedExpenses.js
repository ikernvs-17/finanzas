import { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';

export function useFixedExpenses() {
  const { state, dispatch } = useFinance();
  const fixedExpenses = state.fixedExpenses || [];

  const stats = useMemo(() => {
    const active = fixedExpenses.filter(f => f.active);
    const paused = fixedExpenses.filter(f => !f.active);
    const monthlyTotal = active.reduce((s, f) => s + f.amount, 0);
    const yearlyTotal = monthlyTotal * 12;

    const byCategory = {};
    active.forEach(f => {
      if (!byCategory[f.category]) byCategory[f.category] = { category: f.category, items: [], total: 0 };
      byCategory[f.category].items.push(f);
      byCategory[f.category].total += f.amount;
    });
    const categories = Object.values(byCategory).sort((a, b) => b.total - a.total);

    return { active, paused, monthlyTotal, yearlyTotal, categories };
  }, [fixedExpenses]);

  const unpaidThisMonth = useMemo(() => {
    const currentMonth = new Date().toISOString().substring(0, 7);
    const paidDescriptions = state.transactions
      .filter(t => t.type === 'expense' && t.date.startsWith(currentMonth))
      .map(t => t.description.toLowerCase());
    return stats.active.filter(
      f => !paidDescriptions.some(d => d.includes(f.name.toLowerCase()))
    );
  }, [stats.active, state.transactions]);

  const addFixedExpense = (fx) => dispatch({ type: 'ADD_FIXED_EXPENSE', payload: fx });
  const deleteFixedExpense = (id) => dispatch({ type: 'DELETE_FIXED_EXPENSE', payload: id });
  const toggleFixedExpense = (id) => dispatch({ type: 'TOGGLE_FIXED_EXPENSE', payload: id });

  return { fixedExpenses, ...stats, unpaidThisMonth, addFixedExpense, deleteFixedExpense, toggleFixedExpense };
}
