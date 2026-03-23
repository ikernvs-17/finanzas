import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, ArrowLeftRight, Target, Wallet, PiggyBank, TrendingUp, Repeat } from 'lucide-react';
import { FinanceProvider } from './context/FinanceContext';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Budgets from './components/Budgets';
import Goals from './components/Goals';
import Prediction from './components/Prediction';
import FixedExpenses from './components/FixedExpenses';
import './App.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
  { id: 'transactions', label: 'Movimientos', icon: ArrowLeftRight },
  { id: 'budgets', label: 'Presupuestos', icon: Target },
  { id: 'goals', label: 'Objetivos', icon: PiggyBank },
  { id: 'fixed', label: 'Fijos', icon: Repeat },
  { id: 'prediction', label: 'Predicción', icon: TrendingUp },
];

const PAGES = {
  dashboard: Dashboard,
  transactions: Transactions,
  budgets: Budgets,
  goals: Goals,
  fixed: FixedExpenses,
  prediction: Prediction,
};

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -12 },
};

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const PageComponent = PAGES[activePage];

  return (
    <FinanceProvider>
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar__brand">
            <div className="brand-icon"><Wallet size={20} /></div>
            <span className="brand-name">Finanzas</span>
          </div>
          <nav className="sidebar__nav">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <motion.button
                key={id}
                className={`nav-item ${activePage === id ? 'active' : ''}`}
                onClick={() => setActivePage(id)}
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.97 }}
              >
                <Icon size={18} />
                <span>{label}</span>
                {activePage === id && (
                  <motion.div
                    className="nav-item__indicator"
                    layoutId="nav-indicator"
                    transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                  />
                )}
              </motion.button>
            ))}
          </nav>
          <div className="sidebar__footer">
            <p className="sidebar__footer-text">Datos guardados localmente</p>
          </div>
        </aside>

        <main className="main-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              variants={pageVariants}
              initial="initial"
              animate="in"
              exit="out"
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="page-wrapper"
            >
              <PageComponent />
            </motion.div>
          </AnimatePresence>
        </main>

        <nav className="bottom-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`bottom-nav__item ${activePage === id ? 'active' : ''}`}
              onClick={() => setActivePage(id)}
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
    </FinanceProvider>
  );
}

export default App;
