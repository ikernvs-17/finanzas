import { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';

export function useGoals() {
  const { state, dispatch } = useFinance();
  const goals = state.goals || [];

  const goalsWithStats = useMemo(() =>
    goals.map(goal => {
      const percentage = Math.min((goal.saved / goal.target) * 100, 100);
      const remaining = goal.target - goal.saved;
      const today = new Date();
      const deadline = new Date(goal.deadline);
      const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
      const monthsLeft = Math.max(daysLeft / 30, 0);
      const monthlyNeeded = monthsLeft > 0 ? remaining / monthsLeft : remaining;
      const isCompleted = goal.saved >= goal.target;
      const isExpired = daysLeft < 0 && !isCompleted;

      return {
        ...goal,
        percentage,
        remaining,
        daysLeft,
        monthlyNeeded,
        isCompleted,
        isExpired,
      };
    }), [goals]);

  const totalSaved = useMemo(() => goals.reduce((s, g) => s + g.saved, 0), [goals]);
  const totalTarget = useMemo(() => goals.reduce((s, g) => s + g.target, 0), [goals]);
  const completedCount = useMemo(() => goals.filter(g => g.saved >= g.target).length, [goals]);

  const addGoal = (goal) => dispatch({ type: 'ADD_GOAL', payload: goal });
  const deleteGoal = (id) => dispatch({ type: 'DELETE_GOAL', payload: id });
  const addToGoal = (id, amount) => dispatch({ type: 'UPDATE_GOAL_SAVED', payload: { id, amount } });

  return { goals: goalsWithStats, totalSaved, totalTarget, completedCount, addGoal, deleteGoal, addToGoal };
}
