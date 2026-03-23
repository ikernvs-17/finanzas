import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, X, Power, RefreshCw, ChevronDown } from 'lucide-react';
import { useFixedExpenses } from '../hooks/useFixedExpenses';
import { useFormatCurrency } from '../hooks/useFinanceHooks';

const CATEGORIES = ['Ocio', 'Tecnología', 'Salud', 'Transporte', 'Vivienda', 'Alimentación', 'Educación', 'Otros'];

const CATEGORY_COLORS = {
  Ocio: '#6366f1', Tecnología: '#06b6d4', Salud: '#10b981',
  Transporte: '#f59e0b', Vivienda: '#8b5cf6', Alimentación: '#ec4899',
  Educación: '#3b82f6', Otros: '#6b7280',
};

const PRESETS = [
  { name: 'Netflix', amount: 17.99, category: 'Ocio' },
  { name: 'Spotify', amount: 10.99, category: 'Ocio' },
  { name: 'HBO Max', amount: 9.99, category: 'Ocio' },
  { name: 'Disney+', amount: 8.99, category: 'Ocio' },
  { name: 'Amazon Prime', amount: 4.99, category: 'Ocio' },
  { name: 'YouTube Premium', amount: 13.99, category: 'Ocio' },
  { name: 'iCloud+', amount: 3.49, category: 'Tecnología' },
  { name: 'Google One', amount: 2.99, category: 'Tecnología' },
  { name: 'Adobe CC', amount: 54.99, category: 'Tecnología' },
  { name: 'GitHub Copilot', amount: 10.00, category: 'Tecnología' },
  { name: 'ChatGPT Plus', amount: 20.00, category: 'Tecnología' },
  { name: 'Gym', amount: 39.90, category: 'Salud' },
];

function CategoryBar({ categories, fmt }) {
  const max = categories[0]?.total || 1;
  return (
    <div className="fx-cat-breakdown">
      {categories.map((cat, i) => (
        <motion.div key={cat.category} className="fx-cat-row"
          initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.06 + 0.15 }}
        >
          <div className="fx-cat-row__label">
            <span className="fx-cat-dot" style={{ background: CATEGORY_COLORS[cat.category] || '#6b7280' }} />
            <span className="fx-cat-name">{cat.category}</span>
            <span className="fx-cat-count">{cat.items.length}</span>
          </div>
          <div className="fx-cat-row__bar">
            <motion.div className="fx-cat-row__fill"
              style={{ background: CATEGORY_COLORS[cat.category] || '#6b7280' }}
              initial={{ width: 0 }}
              animate={{ width: `${(cat.total / max) * 100}%` }}
              transition={{ duration: 0.7, ease: 'easeOut', delay: i * 0.06 + 0.25 }}
            />
          </div>
          <span className="fx-cat-row__amount">{fmt(cat.total)}</span>
        </motion.div>
      ))}
    </div>
  );
}

function FixedItem({ item, onDelete, onToggle, fmt, index }) {
  const color = CATEGORY_COLORS[item.category] || '#6b7280';
  return (
    <motion.div layout
      className={`fx-item ${!item.active ? 'fx-item--paused' : ''}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 24, transition: { duration: 0.18 } }}
      transition={{ delay: index * 0.04, duration: 0.28 }}
    >
      <div className="fx-item__indicator" style={{ background: item.active ? color : 'var(--bg-elevated)' }} />
      <div className="fx-item__body">
        <span className="fx-item__name">{item.name}</span>
        <span className="fx-item__cat" style={{ color: item.active ? color : 'var(--text-muted)' }}>
          {item.category}
        </span>
      </div>
      <span className={`fx-item__amount ${!item.active ? 'fx-item__amount--paused' : ''}`}>
        {fmt(item.amount)}<span className="fx-item__period">/mes</span>
      </span>
      <div className="fx-item__actions">
        <motion.button
          className={`icon-btn ${item.active ? 'icon-btn--power-on' : 'icon-btn--power-off'}`}
          onClick={() => onToggle(item.id)}
          whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.88 }}
          title={item.active ? 'Pausar' : 'Activar'}
        >
          <Power size={13} />
        </motion.button>
        <motion.button className="icon-btn icon-btn--danger-hover"
          onClick={() => onDelete(item.id)}
          whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.88 }}>
          <Trash2 size={13} />
        </motion.button>
      </div>
    </motion.div>
  );
}

function NewFixedModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', amount: '', category: 'Ocio' });
  const [showPresets, setShowPresets] = useState(true);

  const applyPreset = (p) => {
    setForm({ name: p.name, amount: p.amount.toString(), category: p.category });
    setShowPresets(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.amount) return;
    onAdd({ ...form, amount: parseFloat(form.amount) });
    onClose();
  };

  return (
    <motion.div className="modal-overlay"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div className="modal"
        initial={{ scale: 0.92, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', damping: 22, stiffness: 320 }}
      >
        <div className="modal__header">
          <h2 className="modal__title">Nuevo gasto fijo</h2>
          <button className="modal__close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="presets-section">
          <button className="presets-toggle" onClick={() => setShowPresets(v => !v)}>
            <RefreshCw size={12} />
            Suscripciones populares
            <ChevronDown size={12} style={{ transform: showPresets ? 'rotate(180deg)' : 'none', transition: 'transform .2s', marginLeft: 'auto' }} />
          </button>
          <AnimatePresence>
            {showPresets && (
              <motion.div className="presets-grid"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden' }}
              >
                {PRESETS.map(p => (
                  <button key={p.name} className="preset-chip" onClick={() => applyPreset(p)}>
                    {p.name}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <form className="modal__form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nombre</label>
            <input className="form-input" type="text" placeholder="Ej: Disney+, Seguro médico..."
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Importe mensual (€)</label>
              <input className="form-input" type="number" placeholder="0.00" min="0.01" step="0.01"
                value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Categoría</label>
              <select className="form-input" value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <motion.button type="submit" className="submit-btn"
            style={{ background: 'var(--accent)', color: '#fff' }}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            Añadir suscripción
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function FixedExpenses() {
  const [showModal, setShowModal] = useState(false);
  const [showPaused, setShowPaused] = useState(false);
  const fmt = useFormatCurrency();
  const { monthlyTotal, yearlyTotal, categories, active, paused, addFixedExpense, deleteFixedExpense, toggleFixedExpense } = useFixedExpenses();

  return (
    <div className="fx-page">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <h1 className="page-title">Gastos fijos</h1>
          <p className="page-subtitle">
            {active.length} activo{active.length !== 1 ? 's' : ''}
            {paused.length > 0 ? ` · ${paused.length} pausado${paused.length !== 1 ? 's' : ''}` : ''}
          </p>
        </div>
        <motion.button className="btn-primary" onClick={() => setShowModal(true)}
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Plus size={16} /> Nueva
        </motion.button>
      </motion.div>

      {/* Summary totals */}
      <motion.div className="fx-totals"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="fx-total-block">
          <span className="fx-total-label">Al mes</span>
          <span className="fx-total-value">{fmt(monthlyTotal)}</span>
        </div>
        <div className="fx-total-divider" />
        <div className="fx-total-block">
          <span className="fx-total-label">Al año</span>
          <span className="fx-total-value fx-total-value--muted">{fmt(yearlyTotal)}</span>
        </div>
        {active.length > 1 && (
          <>
            <div className="fx-total-divider" />
            <div className="fx-total-block">
              <span className="fx-total-label">Media por suscripción</span>
              <span className="fx-total-value fx-total-value--muted">{fmt(parseFloat((monthlyTotal / active.length).toFixed(2)))}</span>
            </div>
          </>
        )}
      </motion.div>

      <div className="fx-layout">
        <div className="fx-list-col">
          <div className="fx-section-label"><RefreshCw size={11} /> Activos ({active.length})</div>
          <div className="fx-list">
            <AnimatePresence mode="popLayout">
              {active.map((item, i) => (
                <FixedItem key={item.id} item={item} index={i} fmt={fmt}
                  onDelete={deleteFixedExpense} onToggle={toggleFixedExpense} />
              ))}
            </AnimatePresence>
            {active.length === 0 && (
              <p className="fx-empty">Sin suscripciones activas. Pulsa "Nueva" para añadir una.</p>
            )}
          </div>

          {paused.length > 0 && (
            <button className="fx-paused-toggle" onClick={() => setShowPaused(v => !v)}>
              <Power size={11} />
              {showPaused ? 'Ocultar' : 'Mostrar'} pausados ({paused.length})
              <ChevronDown size={11} style={{ transform: showPaused ? 'rotate(180deg)' : 'none', transition: 'transform .2s', marginLeft: 'auto' }} />
            </button>
          )}
          <AnimatePresence>
            {showPaused && (
              <motion.div className="fx-list"
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }} style={{ marginTop: 4, overflow: 'hidden' }}>
                {paused.map((item, i) => (
                  <FixedItem key={item.id} item={item} index={i} fmt={fmt}
                    onDelete={deleteFixedExpense} onToggle={toggleFixedExpense} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {categories.length > 0 && (
          <motion.div className="fx-sidebar"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
            <div className="fx-section-label" style={{ marginBottom: 14 }}>Por categoría</div>
            <CategoryBar categories={categories} fmt={fmt} />
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showModal && <NewFixedModal onClose={() => setShowModal(false)} onAdd={addFixedExpense} />}
      </AnimatePresence>
    </div>
  );
}
