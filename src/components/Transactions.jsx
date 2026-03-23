import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ArrowUpCircle, ArrowDownCircle, X, Download, FileText } from 'lucide-react';
import { useTransactions, useFormatCurrency } from '../hooks/useFinanceHooks';
import { useExport } from '../hooks/useExport';

const CATEGORIES_INCOME = ['Salario', 'Freelance', 'Inversiones', 'Otros ingresos'];
const CATEGORIES_EXPENSE = ['Alimentación', 'Transporte', 'Vivienda', 'Salud', 'Ocio', 'Restaurantes', 'Tecnología', 'Otros gastos'];

const listItemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, x: 20, transition: { duration: 0.2 } },
};

function TransactionItem({ tx, onDelete }) {
  const fmt = useFormatCurrency();
  const isIncome = tx.type === 'income';

  return (
    <motion.div
      layout
      variants={listItemVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="transaction-item"
    >
      <div className={`tx-icon tx-icon--${isIncome ? 'income' : 'expense'}`}>
        {isIncome ? <ArrowUpCircle size={18} /> : <ArrowDownCircle size={18} />}
      </div>
      <div className="tx-info">
        <span className="tx-description">{tx.description}</span>
        <span className="tx-meta">{tx.category} · {new Date(tx.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
      </div>
      <div className={`tx-amount tx-amount--${isIncome ? 'income' : 'expense'}`}>
        {isIncome ? '+' : '-'}{fmt(tx.amount)}
      </div>
      <motion.button
        className="tx-delete"
        onClick={() => onDelete(tx.id)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Eliminar transacción"
      >
        <Trash2 size={14} />
      </motion.button>
    </motion.div>
  );
}

function AddTransactionModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    type: 'expense',
    category: 'Alimentación',
    amount: '',
    description: '',
    date: new Date().toISOString().substring(0, 10),
  });

  const categories = form.type === 'income' ? CATEGORIES_INCOME : CATEGORIES_EXPENSE;

  const handleTypeChange = (type) => {
    const defaultCat = type === 'income' ? CATEGORIES_INCOME[0] : CATEGORIES_EXPENSE[0];
    setForm(f => ({ ...f, type, category: defaultCat }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.amount || !form.description) return;
    onAdd({ ...form, amount: parseFloat(form.amount) });
    onClose();
  };

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="modal"
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      >
        <div className="modal__header">
          <h2 className="modal__title">Nueva transacción</h2>
          <button className="modal__close" onClick={onClose}><X size={18} /></button>
        </div>

        <form className="modal__form" onSubmit={handleSubmit}>
          <div className="type-toggle">
            {['expense', 'income'].map(t => (
              <button
                key={t}
                type="button"
                className={`type-btn type-btn--${t} ${form.type === t ? 'active' : ''}`}
                onClick={() => handleTypeChange(t)}
              >
                {t === 'expense' ? 'Gasto' : 'Ingreso'}
              </button>
            ))}
          </div>

          <div className="form-group">
            <label className="form-label">Descripción</label>
            <input
              className="form-input"
              type="text"
              placeholder="Ej: Supermercado Mercadona"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Importe (€)</label>
              <input
                className="form-input"
                type="number"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Fecha</label>
              <input
                className="form-input"
                type="date"
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Categoría</label>
            <select
              className="form-input"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <motion.button
            type="submit"
            className={`submit-btn submit-btn--${form.type}`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Añadir {form.type === 'expense' ? 'gasto' : 'ingreso'}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function Transactions() {
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const { transactions, addTransaction, deleteTransaction } = useTransactions(
    filterType !== 'all' ? { type: filterType } : {}
  );
  const { exportCSV, exportPDF } = useExport();

  return (
    <div className="transactions-page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="page-title">Transacciones</h1>
          <p className="page-subtitle">{transactions.length} movimientos registrados</p>
        </div>
        <div style={{ display: 'flex', gap: 8, position: 'relative' }}>
          <div className="export-wrapper">
            <motion.button
              className="btn-secondary"
              onClick={() => setShowExportMenu(v => !v)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Download size={15} />
              Exportar
            </motion.button>
            <AnimatePresence>
              {showExportMenu && (
                <motion.div
                  className="export-menu"
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                >
                  <button className="export-option" onClick={() => { exportCSV(transactions); setShowExportMenu(false); }}>
                    <FileText size={14} /> CSV (.csv)
                  </button>
                  <button className="export-option" onClick={() => { exportPDF(); setShowExportMenu(false); }}>
                    <FileText size={14} /> PDF / Imprimir
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <motion.button
            className="btn-primary"
            onClick={() => setShowModal(true)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Plus size={16} />
            Nueva
          </motion.button>
        </div>
      </motion.div>

      <div className="filter-tabs">
        {[['all', 'Todos'], ['expense', 'Gastos'], ['income', 'Ingresos']].map(([val, label]) => (
          <button
            key={val}
            className={`filter-tab ${filterType === val ? 'active' : ''}`}
            onClick={() => setFilterType(val)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="transactions-list">
        <AnimatePresence mode="popLayout">
          {transactions.map(tx => (
            <TransactionItem key={tx.id} tx={tx} onDelete={deleteTransaction} />
          ))}
        </AnimatePresence>
        {transactions.length === 0 && (
          <motion.div
            className="empty-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p>No hay transacciones que mostrar.</p>
            <p className="empty-state__sub">Pulsa "Nueva" para añadir una.</p>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <AddTransactionModal
            onClose={() => setShowModal(false)}
            onAdd={addTransaction}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
