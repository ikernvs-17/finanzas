import { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';

export function usePrediction() {
  const { state } = useFinance();

  return useMemo(() => {
    const today = new Date();
    const currentMonth = today.toISOString().substring(0, 7);
    const dayOfMonth = today.getDate();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const daysRemaining = daysInMonth - dayOfMonth;

    const thisMonthTxs = state.transactions.filter(t => t.date.startsWith(currentMonth));

    const incomeThisMonth = thisMonthTxs
      .filter(t => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);

    const expensesThisMonth = thisMonthTxs
      .filter(t => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    // --- Fixed expenses pending this month ---
    const activeFixed = (state.fixedExpenses || []).filter(f => f.active);
    const paidDescriptions = thisMonthTxs
      .filter(t => t.type === 'expense')
      .map(t => t.description.toLowerCase());
    const pendingFixed = activeFixed.filter(
      f => !paidDescriptions.some(d => d.includes(f.name.toLowerCase()))
    );
    const pendingFixedTotal = pendingFixed.reduce((s, f) => s + f.amount, 0);

    // --- Variable burn rate (what we spend day-to-day, excluding identifiable fixed) ---
    // We consider all transactions as variable for the burn rate — simpler and more accurate
    const dailyBurnRate = dayOfMonth > 0 ? expensesThisMonth / dayOfMonth : 0;
    const projectedVariableExtra = dailyBurnRate * daysRemaining;

    // Total = actual so far + projected variable spending + pending fixed
    const projectedTotalExpenses = expensesThisMonth + projectedVariableExtra + pendingFixedTotal;

    // --- Projected income from past average ---
    const pastByMonth = {};
    state.transactions
      .filter(t => t.type === 'income' && !t.date.startsWith(currentMonth))
      .forEach(t => {
        const m = t.date.substring(0, 7);
        pastByMonth[m] = (pastByMonth[m] || 0) + t.amount;
      });
    const pastValues = Object.values(pastByMonth);
    const avgMonthlyIncome = pastValues.length > 0
      ? pastValues.reduce((s, v) => s + v, 0) / pastValues.length
      : incomeThisMonth;
    const projectedTotalIncome = Math.max(incomeThisMonth, avgMonthlyIncome);
    const projectedBalance = projectedTotalIncome - projectedTotalExpenses;

    // --- Category projections ---
    // Step 1: actual spend per category this month
    const categoryActual = {};
    thisMonthTxs.filter(t => t.type === 'expense').forEach(t => {
      categoryActual[t.category] = (categoryActual[t.category] || 0) + t.amount;
    });

    // Step 2: add pending fixed to their categories
    const categoryWithFixed = { ...categoryActual };
    pendingFixed.forEach(f => {
      categoryWithFixed[f.category] = (categoryWithFixed[f.category] || 0) + f.amount;
    });

    // Step 3: project variable portion of each category to end of month
    const categoryProjections = Object.entries(categoryWithFixed).map(([cat, total]) => {
      const fixedInCat = pendingFixed
        .filter(f => f.category === cat)
        .reduce((s, f) => s + f.amount, 0);
      const variableInCat = (categoryActual[cat] || 0);
      const projectedVariable = dayOfMonth > 0
        ? (variableInCat / dayOfMonth) * daysInMonth
        : variableInCat;
      const projected = Math.round(projectedVariable + fixedInCat);
      const budget = state.budgets[cat] || null;
      return {
        category: cat,
        spent: categoryActual[cat] || 0,
        projected,
        budget,
        willExceed: budget ? projected > budget : false,
      };
    }).sort((a, b) => b.projected - a.projected);

    // --- Fixed expenses breakdown for display in prediction ---
    const fixedMonthlyTotal = activeFixed.reduce((s, f) => s + f.amount, 0);
    const fixedAsPctOfProjected = projectedTotalExpenses > 0
      ? Math.round((fixedMonthlyTotal / projectedTotalExpenses) * 100)
      : 0;

    // --- Savings rate & trend ---
    const savingsRate = projectedTotalIncome > 0
      ? Math.round(((projectedTotalIncome - projectedTotalExpenses) / projectedTotalIncome) * 100)
      : 0;

    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
      .toISOString().substring(0, 7);
    const lastMonthExpenses = state.transactions
      .filter(t => t.type === 'expense' && t.date.startsWith(lastMonth))
      .reduce((s, t) => s + t.amount, 0);
    const trendVsLastMonth = lastMonthExpenses > 0
      ? Math.round(((projectedTotalExpenses - lastMonthExpenses) / lastMonthExpenses) * 100)
      : 0;

    return {
      today,
      dayOfMonth,
      daysInMonth,
      daysRemaining,
      dailyBurnRate,
      incomeThisMonth,
      expensesThisMonth,
      projectedTotalExpenses: Math.round(projectedTotalExpenses),
      projectedTotalIncome: Math.round(projectedTotalIncome),
      projectedBalance: Math.round(projectedBalance),
      categoryProjections,
      savingsRate,
      trendVsLastMonth,
      pendingFixed,
      pendingFixedTotal: Math.round(pendingFixedTotal),
      fixedMonthlyTotal: Math.round(fixedMonthlyTotal),
      fixedAsPctOfProjected,
    };
  }, [state.transactions, state.budgets, state.fixedExpenses]);
}
