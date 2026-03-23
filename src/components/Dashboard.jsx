import React from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend,
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight } from 'lucide-react';
import { useBalance, useBudgets, useFormatCurrency } from '../hooks/useFinanceHooks';

const CATEGORY_COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
const MONTH_LABELS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.4, ease: 'easeOut' } }),
};

function formatMonthKey(key) {
  const [year, month] = key.split('-');
  return `${MONTH_LABELS[parseInt(month, 10) - 1]} ${year.slice(2)}`;
}

function SummaryCard({ title, amount, icon: Icon, color, trend, index }) {
  const fmt = useFormatCurrency();
  return (
    <motion.div custom={index} variants={cardVariants} initial="hidden" animate="visible"
      className={`summary-card summary-card--${color}`}>
      <div className="summary-card__header">
        <span className="summary-card__label">{title}</span>
        <div className={`summary-card__icon summary-card__icon--${color}`}><Icon size={16} /></div>
      </div>
      <div className="summary-card__amount">{fmt(amount)}</div>
      {trend && <div className="summary-card__trend"><ArrowUpRight size={12} /><span>{trend}</span></div>}
    </motion.div>
  );
}

const AreaTooltip = ({ active, payload, label, fmt }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {fmt(p.value)}</p>)}
    </div>
  );
};

const PieTooltip = ({ active, payload, fmt }) => {
  if (!active || !payload?.length) return null;
  return <div className="chart-tooltip"><p>{payload[0].name}: {fmt(payload[0].value)}</p></div>;
};

export default function Dashboard() {
  const { totalIncome, totalExpenses, balance, monthlyData } = useBalance();
  const { categoryExpenses } = useBudgets();
  const fmt = useFormatCurrency();
  const chartData = monthlyData.map(d => ({ ...d, month: formatMonthKey(d.month) }));

  return (
    <div className="dashboard">
      <motion.div className="page-header"
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div>
          <h1 className="page-title">Resumen</h1>
          <p className="page-subtitle">Vista general de tus finanzas</p>
        </div>
      </motion.div>

      <div className="summary-grid">
        <SummaryCard index={0} title="Balance total" amount={balance} icon={Wallet} color="blue" trend="Actualizado hoy" />
        <SummaryCard index={1} title="Ingresos totales" amount={totalIncome} icon={TrendingUp} color="green" />
        <SummaryCard index={2} title="Gastos totales" amount={totalExpenses} icon={TrendingDown} color="red" />
      </div>

      <div className="charts-grid">
        <motion.div className="chart-card"
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
          <h2 className="chart-title">Ingresos vs Gastos</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}€`} />
              <Tooltip content={<AreaTooltip fmt={fmt} />} />
              <Area type="monotone" dataKey="income" name="Ingresos" stroke="#10b981" fill="url(#incomeGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="expenses" name="Gastos" stroke="#ef4444" fill="url(#expenseGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="chart-card"
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }}>
          <h2 className="chart-title">Gastos por categoría</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={categoryExpenses} cx="50%" cy="50%"
                innerRadius={65} outerRadius={95} paddingAngle={3} dataKey="value">
                {categoryExpenses.map((_, i) => (
                  <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip fmt={fmt} />} />
              <Legend
                formatter={val => <span style={{ color: '#9ca3af', fontSize: 12 }}>{val}</span>}
                iconSize={8} iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
