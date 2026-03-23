import React, { createContext, useContext, useReducer, useEffect } from 'react';

const FinanceContext = createContext(null);

const INITIAL_STATE = {
  fixedExpenses: [
    { id: 'f1', name: 'Netflix', amount: 17.99, category: 'Ocio', active: true },
    { id: 'f2', name: 'Spotify', amount: 10.99, category: 'Ocio', active: true },
    { id: 'f3', name: 'Gym', amount: 39.90, category: 'Salud', active: true },
    { id: 'f4', name: 'iCloud 200GB', amount: 3.49, category: 'Tecnología', active: true },
    { id: 'f5', name: 'Adobe Creative', amount: 54.99, category: 'Tecnología', active: false },
    { id: 'f6', name: 'Seguro coche', amount: 68.00, category: 'Transporte', active: true },
  ],
  goals: [
    { id: 'g1', name: 'Fondo de emergencia', target: 5000, saved: 1200, emoji: '🛡️', color: '#6366f1', deadline: '2024-12-31' },
    { id: 'g2', name: 'Viaje a Japón', target: 2500, saved: 800, emoji: '✈️', color: '#10b981', deadline: '2024-09-01' },
    { id: 'g3', name: 'MacBook Pro', target: 2000, saved: 350, emoji: '💻', color: '#f59e0b', deadline: '2024-06-30' },
  ],
  transactions: [
    { id: '1', type: 'income', category: 'Salario', amount: 2800, description: 'Nómina enero', date: '2024-01-31' },
    { id: '2', type: 'expense', category: 'Alimentación', amount: 320, description: 'Supermercado', date: '2024-02-02' },
    { id: '3', type: 'expense', category: 'Transporte', amount: 80, description: 'Transporte público', date: '2024-02-03' },
    { id: '4', type: 'expense', category: 'Ocio', amount: 65, description: 'Netflix + Spotify', date: '2024-02-05' },
    { id: '5', type: 'income', category: 'Freelance', amount: 450, description: 'Proyecto web', date: '2024-02-08' },
    { id: '6', type: 'expense', category: 'Vivienda', amount: 750, description: 'Alquiler', date: '2024-02-10' },
    { id: '7', type: 'expense', category: 'Salud', amount: 45, description: 'Farmacia', date: '2024-02-12' },
    { id: '8', type: 'expense', category: 'Restaurantes', amount: 120, description: 'Cenas fuera', date: '2024-02-14' },
    { id: '9', type: 'income', category: 'Salario', amount: 2800, description: 'Nómina febrero', date: '2024-02-28' },
    { id: '10', type: 'expense', category: 'Tecnología', amount: 200, description: 'Auriculares', date: '2024-03-01' },
    { id: '11', type: 'expense', category: 'Alimentación', amount: 280, description: 'Compra semanal', date: '2024-03-05' },
    { id: '12', type: 'expense', category: 'Transporte', amount: 60, description: 'Gasolina', date: '2024-03-08' },
  ],
  budgets: {
    'Alimentación': 350,
    'Transporte': 150,
    'Ocio': 100,
    'Vivienda': 800,
    'Salud': 80,
    'Restaurantes': 150,
    'Tecnología': 100,
  },
  currency: 'EUR',
};

function financeReducer(state, action) {
  switch (action.type) {
    case 'ADD_FIXED_EXPENSE': {
      const newFx = { ...action.payload, id: 'f' + Date.now(), active: true };
      return { ...state, fixedExpenses: [...(state.fixedExpenses || []), newFx] };
    }
    case 'DELETE_FIXED_EXPENSE': {
      return { ...state, fixedExpenses: (state.fixedExpenses || []).filter(f => f.id !== action.payload) };
    }
    case 'TOGGLE_FIXED_EXPENSE': {
      return {
        ...state,
        fixedExpenses: (state.fixedExpenses || []).map(f =>
          f.id === action.payload ? { ...f, active: !f.active } : f
        ),
      };
    }
    case 'ADD_TRANSACTION': {
      const newTx = { ...action.payload, id: Date.now().toString() };
      return { ...state, transactions: [newTx, ...state.transactions] };
    }
    case 'DELETE_TRANSACTION': {
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };
    }
    case 'UPDATE_BUDGET': {
      return { ...state, budgets: { ...state.budgets, [action.payload.category]: action.payload.amount } };
    }
    case 'ADD_GOAL': {
      const newGoal = { ...action.payload, id: 'g' + Date.now() };
      return { ...state, goals: [...(state.goals || []), newGoal] };
    }
    case 'DELETE_GOAL': {
      return { ...state, goals: (state.goals || []).filter(g => g.id !== action.payload) };
    }
    case 'UPDATE_GOAL_SAVED': {
      return {
        ...state,
        goals: (state.goals || []).map(g =>
          g.id === action.payload.id
            ? { ...g, saved: Math.min(g.saved + action.payload.amount, g.target) }
            : g
        ),
      };
    }
    case 'LOAD_STATE': {
      return action.payload;
    }
    default:
      return state;
  }
}

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(financeReducer, INITIAL_STATE, (initial) => {
    try {
      const saved = localStorage.getItem('finance-app-state');
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    localStorage.setItem('finance-app-state', JSON.stringify(state));
  }, [state]);

  return (
    <FinanceContext.Provider value={{ state, dispatch }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider');
  return ctx;
}
