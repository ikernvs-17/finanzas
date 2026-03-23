import React from 'react';
import { motion } from 'framer-motion';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, Minus, Zap, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { usePrediction } from '../hooks/usePrediction';
import { useFormatCurrency } from '../hooks/useFinanceHooks';

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.4 } }),
};

function TrendChip({ value }) {
  if (value === 0) return (
    <span className="trend-chip trend-chip--neutral"><Minus size={11} /> Sin cambio</span>
  );
  const up = value > 0;
  return (
    <span className={`trend-chip trend-chip--${up ? 'up' : 'down'}`}>
      {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {up ? '+' : ''}{value}% vs mes anterior
    </span>
  );
}

export default function Prediction() {
  const p = usePrediction();
  const fmt = useFormatCurrency();

  const monthName = p.today.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const savingsHealth = p.savingsRate >= 20 ? 'good' : p.savingsRate >= 0 ? 'warning' : 'bad';

  const radarData = p.categoryProjections.slice(0, 6).map(c => ({
    category: c.category.length > 10 ? c.category.substring(0, 9) + '…' : c.category,
    proyectado: c.projected,
    presupuesto: c.budget || c.projected,
  }));

  const alertCategories = p.categoryProjections.filter(c => c.willExceed);
  const maxProjected = Math.max(...p.categoryProjections.map(c => c.projected), 1);

  return (
    <div className="prediction-page">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <h1 className="page-title">Predicción</h1>
          <p className="page-subtitle">
            Día {p.dayOfMonth} de {p.daysInMonth} · quedan {p.daysRemaining} días en {monthName}
          </p>
        </div>
        <div className={`health-badge health-badge--${savingsHealth}`}>
          {savingsHealth === 'good' ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
          {p.savingsRate}% tasa de ahorro
        </div>
      </motion.div>

      {/* Summary cards */}
      <div className="prediction-grid">
        {[
          { label: 'Ingresos estimados', value: p.projectedTotalIncome, color: 'green', i: 0 },
          { label: 'Gastos estimados', value: p.projectedTotalExpenses, color: 'red', i: 1 },
          { label: 'Balance a fin de mes', value: p.projectedBalance, color: p.projectedBalance >= 0 ? 'blue' : 'red', i: 2 },
        ].map(({ label, value, color, i }) => (
          <motion.div key={label} className={`pred-card pred-card--${color}`}
            custom={i} variants={cardVariants} initial="hidden" animate="visible">
            <span className="pred-card__label">{label}</span>
            <span className="pred-card__value">{fmt(value)}</span>
          </motion.div>
        ))}
      </div>

      {/* Burn rate + fixed pending row */}
      <div className="pred-row-2">
        <motion.div className="pred-card pred-card--info"
          custom={3} variants={cardVariants} initial="hidden" animate="visible">
          <div className="pred-info-row">
            <Zap size={15} className="pred-icon pred-icon--amber" />
            <div>
              <span className="pred-card__label">Ritmo diario de gasto</span>
              <span className="pred-card__value pred-card__value--sm">{fmt(Math.round(p.dailyBurnRate))}/día</span>
            </div>
          </div>
          <TrendChip value={p.trendVsLastMonth} />
        </motion.div>

        <motion.div className="pred-card pred-card--info"
          custom={4} variants={cardVariants} initial="hidden" animate="visible">
          <div className="pred-info-row">
            <RefreshCw size={15} className="pred-icon pred-icon--accent" />
            <div>
              <span className="pred-card__label">Gastos fijos pendientes</span>
              <span className={`pred-card__value pred-card__value--sm ${p.pendingFixedTotal > 0 ? 'pred-card__value--accent' : ''}`}>
                {fmt(p.pendingFixedTotal)}
              </span>
            </div>
          </div>
          {p.pendingFixed.length > 0 ? (
            <div className="pending-chips">
              {p.pendingFixed.slice(0, 3).map(f => (
                <span key={f.id} className="pending-chip">{f.name}</span>
              ))}
              {p.pendingFixed.length > 3 && (
                <span className="pending-chip pending-chip--more">+{p.pendingFixed.length - 3}</span>
              )}
            </div>
          ) : (
            <span className="trend-chip trend-chip--neutral">
              <CheckCircle size={11} /> Todos cobrados
            </span>
          )}
        </motion.div>
      </div>

      {/* Month progress */}
      <motion.div className="month-progress"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
        <div className="month-progress__labels">
          <span>{fmt(p.expensesThisMonth)} gastados</span>
          <span className="month-progress__proj">→ {fmt(p.projectedTotalExpenses)} proyectado</span>
        </div>
        <div className="month-progress__track">
          <motion.div className="month-progress__actual"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((p.expensesThisMonth / Math.max(p.projectedTotalExpenses, 1)) * 100, 100)}%` }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
          />
          <div className="month-progress__today"
            style={{ left: `${(p.dayOfMonth / p.daysInMonth) * 100}%` }}
          />
        </div>
        <div className="month-progress__ticks">
          <span>1</span>
          <span>Hoy (día {p.dayOfMonth})</span>
          <span>{p.daysInMonth}</span>
        </div>
      </motion.div>

      <div className="prediction-bottom">
        {radarData.length > 2 && (
          <motion.div className="chart-card"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <h2 className="chart-title">Proyección vs presupuesto</h2>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.07)" />
                <PolarAngleAxis dataKey="category" tick={{ fill: '#8892a4', fontSize: 11 }} />
                <Radar name="Presupuesto" dataKey="presupuesto" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} />
                <Radar name="Proyectado" dataKey="proyectado" stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} />
                <Tooltip
                  contentStyle={{ background: '#1a1e28', border: '1px solid rgba(255,255,255,.12)', borderRadius: 8, fontSize: 12 }}
                  formatter={v => [`${Math.round(v)} €`]}
                />
              </RadarChart>
            </ResponsiveContainer>
            <div className="radar-legend">
              <span><span className="radar-dot" style={{ background: '#6366f1' }} />Presupuesto</span>
              <span><span className="radar-dot" style={{ background: '#ef4444' }} />Proyectado</span>
            </div>
          </motion.div>
        )}

        <motion.div className="alerts-panel"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <h2 className="chart-title">Alertas de categoría</h2>
          {alertCategories.length === 0 ? (
            <div className="alerts-ok">
              <CheckCircle size={18} />
              <span>Todas las categorías dentro del presupuesto</span>
            </div>
          ) : (
            <div className="alerts-list">
              {alertCategories.map(c => (
                <div key={c.category} className="alert-item">
                  <AlertTriangle size={14} className="alert-item__icon" />
                  <div className="alert-item__info">
                    <span className="alert-item__cat">{c.category}</span>
                    <span className="alert-item__detail">
                      Proyectado {fmt(c.projected)} · Límite {fmt(c.budget)}
                    </span>
                  </div>
                  <span className="alert-item__over">+{fmt(Math.round(c.projected - c.budget))}</span>
                </div>
              ))}
            </div>
          )}

          <div className="category-projections">
            <p className="section-micro-label">Desglose proyectado</p>
            {p.categoryProjections.map(c => (
              <div key={c.category} className="proj-row">
                <span className="proj-row__cat">{c.category}</span>
                <div className="proj-row__bar">
                  <div className="proj-row__fill"
                    style={{
                      width: `${Math.min((c.projected / maxProjected) * 100, 100)}%`,
                      background: c.willExceed ? '#ef4444' : '#6366f1',
                    }}
                  />
                </div>
                <span className="proj-row__val">{fmt(c.projected)}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
