import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Edit3, Check, X } from 'lucide-react';
import { useBudgets, useFormatCurrency } from '../hooks/useFinanceHooks';

function BudgetCard({ item, onUpdate, index }) {
  const fmt = useFormatCurrency();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(item.budget.toString());

  const handleSave = () => {
    const num = parseFloat(value);
    if (!isNaN(num) && num > 0) onUpdate(item.category, num);
    setEditing(false);
  };

  const handleCancel = () => {
    setValue(item.budget.toString());
    setEditing(false);
  };

  const barColor = item.isOver ? '#ef4444' : item.percentage > 75 ? '#f59e0b' : '#10b981';

  return (
    <motion.div
      className="budget-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
    >
      <div className="budget-card__header">
        <span className="budget-card__category">{item.category}</span>
        <div className="budget-card__actions">
          {editing ? (
            <>
              <button className="icon-btn icon-btn--success" onClick={handleSave}><Check size={14} /></button>
              <button className="icon-btn icon-btn--danger" onClick={handleCancel}><X size={14} /></button>
            </>
          ) : (
            <button className="icon-btn" onClick={() => setEditing(true)}><Edit3 size={14} /></button>
          )}
        </div>
      </div>

      <div className="budget-card__amounts">
        <span className="budget-spent">{fmt(item.spent)}</span>
        <span className="budget-separator">de</span>
        {editing ? (
          <input
            className="budget-input"
            type="number"
            value={value}
            onChange={e => setValue(e.target.value)}
            autoFocus
            onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') handleCancel(); }}
          />
        ) : (
          <span className="budget-limit">{fmt(item.budget)}</span>
        )}
      </div>

      <div className="budget-bar__track">
        <motion.div
          className="budget-bar__fill"
          style={{ background: barColor }}
          initial={{ width: 0 }}
          animate={{ width: `${item.percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: index * 0.08 + 0.2 }}
        />
      </div>

      <div className="budget-card__footer">
        <span className={`budget-badge budget-badge--${item.isOver ? 'over' : item.percentage > 75 ? 'warning' : 'ok'}`}>
          {item.isOver
            ? `Excedido ${fmt(item.spent - item.budget)}`
            : `Disponible ${fmt(item.budget - item.spent)}`}
        </span>
        <span className="budget-percentage">{Math.round(item.percentage)}%</span>
      </div>
    </motion.div>
  );
}

export default function Budgets() {
  const { budgetStatus, updateBudget } = useBudgets();
  const overBudget = budgetStatus.filter(b => b.isOver).length;

  return (
    <div className="budgets-page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="page-title">Presupuestos</h1>
          <p className="page-subtitle">
            {overBudget > 0
              ? `${overBudget} categoría${overBudget > 1 ? 's' : ''} excedida${overBudget > 1 ? 's' : ''} este mes`
              : 'Todo en orden este mes'}
          </p>
        </div>
      </motion.div>

      <div className="budgets-grid">
        {budgetStatus.map((item, i) => (
          <BudgetCard key={item.category} item={item} onUpdate={updateBudget} index={i} />
        ))}
      </div>

      <motion.div
        className="budgets-tip"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <p>💡 Haz clic en el lápiz para editar el límite de cada categoría. Los cambios se guardan automáticamente.</p>
      </motion.div>
    </div>
  );
}
