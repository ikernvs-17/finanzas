import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, X, Trophy, Target } from 'lucide-react';
import { useGoals } from '../hooks/useGoals';
import { useFormatCurrency } from '../hooks/useFinanceHooks';

const GOAL_EMOJIS = ['🛡️', '✈️', '💻', '🏠', '🚗', '🎓', '💍', '🏋️', '📱', '🌍'];
const GOAL_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899'];

function GoalCard({ goal, onDelete, onAdd, index }) {
  const fmt = useFormatCurrency();
  const [addAmount, setAddAmount] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const handleAdd = () => {
    const n = parseFloat(addAmount);
    if (!isNaN(n) && n > 0) {
      onAdd(goal.id, n);
      setAddAmount('');
      setShowAdd(false);
    }
  };

  return (
    <motion.div
      className="goal-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      style={{ '--goal-color': goal.color }}
    >
      <div className="goal-card__top">
        <div className="goal-emoji">{goal.emoji}</div>
        <div className="goal-info">
          <span className="goal-name">{goal.name}</span>
          {goal.isCompleted ? (
            <span className="goal-badge goal-badge--done"><Trophy size={10} /> Completado</span>
          ) : goal.isExpired ? (
            <span className="goal-badge goal-badge--expired">Plazo vencido</span>
          ) : (
            <span className="goal-badge goal-badge--active">{goal.daysLeft}d restantes</span>
          )}
        </div>
        <button className="icon-btn" onClick={() => onDelete(goal.id)}>
          <Trash2 size={13} />
        </button>
      </div>

      <div className="goal-amounts">
        <span className="goal-saved">{fmt(goal.saved)}</span>
        <span className="goal-sep">de</span>
        <span className="goal-target">{fmt(goal.target)}</span>
      </div>

      <div className="goal-bar__track">
        <motion.div
          className="goal-bar__fill"
          style={{ background: goal.isCompleted ? '#10b981' : goal.color }}
          initial={{ width: 0 }}
          animate={{ width: `${goal.percentage}%` }}
          transition={{ duration: 0.9, ease: 'easeOut', delay: index * 0.08 + 0.2 }}
        />
      </div>

      <div className="goal-footer">
        <span className="goal-pct">{Math.round(goal.percentage)}%</span>
        {!goal.isCompleted && (
          <span className="goal-monthly">
            {fmt(Math.round(goal.monthlyNeeded))}/mes necesario
          </span>
        )}
      </div>

      {!goal.isCompleted && (
        <AnimatePresence>
          {showAdd ? (
            <motion.div
              className="goal-add-row"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <input
                className="form-input goal-add-input"
                type="number"
                placeholder="Importe €"
                value={addAmount}
                onChange={e => setAddAmount(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setShowAdd(false); }}
                autoFocus
              />
              <button className="goal-add-confirm" onClick={handleAdd}>Añadir</button>
              <button className="icon-btn" onClick={() => setShowAdd(false)}><X size={13} /></button>
            </motion.div>
          ) : (
            <motion.button
              className="goal-add-btn"
              onClick={() => setShowAdd(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ '--goal-color': goal.color }}
            >
              + Añadir aportación
            </motion.button>
          )}
        </AnimatePresence>
      )}
    </motion.div>
  );
}

function NewGoalModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: '', target: '', saved: '0', emoji: '🎯',
    color: '#6366f1',
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180).toISOString().substring(0, 10),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.target) return;
    onAdd({ ...form, target: parseFloat(form.target), saved: parseFloat(form.saved) || 0 });
    onClose();
  };

  return (
    <motion.div className="modal-overlay"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div className="modal"
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      >
        <div className="modal__header">
          <h2 className="modal__title">Nuevo objetivo</h2>
          <button className="modal__close" onClick={onClose}><X size={18} /></button>
        </div>

        <form className="modal__form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nombre</label>
            <input className="form-input" type="text" placeholder="Ej: Viaje a Nueva York"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>

          <div className="form-group">
            <label className="form-label">Emoji</label>
            <div className="emoji-picker">
              {GOAL_EMOJIS.map(e => (
                <button key={e} type="button"
                  className={`emoji-btn ${form.emoji === e ? 'active' : ''}`}
                  onClick={() => setForm(f => ({ ...f, emoji: e }))}
                >{e}</button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Color</label>
            <div className="color-picker">
              {GOAL_COLORS.map(c => (
                <button key={c} type="button"
                  className={`color-btn ${form.color === c ? 'active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setForm(f => ({ ...f, color: c }))}
                />
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Objetivo (€)</label>
              <input className="form-input" type="number" placeholder="2500" min="1"
                value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Ya ahorrado (€)</label>
              <input className="form-input" type="number" placeholder="0" min="0"
                value={form.saved} onChange={e => setForm(f => ({ ...f, saved: e.target.value }))} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Fecha límite</label>
            <input className="form-input" type="date" value={form.deadline}
              onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} required />
          </div>

          <motion.button type="submit" className="submit-btn submit-btn--goal"
            style={{ background: form.color }}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            Crear objetivo
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function Goals() {
  const [showModal, setShowModal] = useState(false);
  const { goals, totalSaved, totalTarget, completedCount, addGoal, deleteGoal, addToGoal } = useGoals();
  const fmt = useFormatCurrency();
  const totalPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  return (
    <div className="goals-page">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <h1 className="page-title">Objetivos</h1>
          <p className="page-subtitle">{completedCount} de {goals.length} completados · {fmt(totalSaved)} ahorrados de {fmt(totalTarget)} ({totalPct}%)</p>
        </div>
        <motion.button className="btn-primary" onClick={() => setShowModal(true)}
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Plus size={16} /> Nuevo
        </motion.button>
      </motion.div>

      {goals.length === 0 ? (
        <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Target size={40} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
          <p>Aún no tienes objetivos de ahorro.</p>
          <p className="empty-state__sub">Crea uno para empezar a seguir tu progreso.</p>
        </motion.div>
      ) : (
        <div className="goals-grid">
          {goals.map((goal, i) => (
            <GoalCard key={goal.id} goal={goal} index={i} onDelete={deleteGoal} onAdd={addToGoal} />
          ))}
        </div>
      )}

      <AnimatePresence>
        {showModal && <NewGoalModal onClose={() => setShowModal(false)} onAdd={addGoal} />}
      </AnimatePresence>
    </div>
  );
}
