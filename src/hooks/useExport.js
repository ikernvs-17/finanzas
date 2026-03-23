import { useFinance } from '../context/FinanceContext';

export function useExport() {
  const { state } = useFinance();

  const exportCSV = (transactions = null) => {
    const txs = transactions || state.transactions;
    const sorted = [...txs].sort((a, b) => new Date(b.date) - new Date(a.date));

    const headers = ['Fecha', 'Descripción', 'Categoría', 'Tipo', 'Importe (EUR)'];
    const rows = sorted.map(t => [
      new Date(t.date).toLocaleDateString('es-ES'),
      `"${t.description.replace(/"/g, '""')}"`,
      t.category,
      t.type === 'income' ? 'Ingreso' : 'Gasto',
      t.type === 'income' ? t.amount.toFixed(2) : (-t.amount).toFixed(2),
    ]);

    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finanzas_${new Date().toISOString().substring(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const txs = [...state.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

    const totalIncome = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const balance = totalIncome - totalExpenses;
    const fmt = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);
    const today = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

    const rows = txs.map(t => `
      <tr>
        <td>${new Date(t.date).toLocaleDateString('es-ES')}</td>
        <td>${t.description}</td>
        <td>${t.category}</td>
        <td class="${t.type}">${t.type === 'income' ? '+' : '-'}${fmt(t.amount)}</td>
      </tr>`).join('');

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8"/>
<title>Informe Financiero</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1a1a2e; margin: 0; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; padding-bottom: 24px; border-bottom: 2px solid #eee; }
  .header h1 { font-size: 28px; font-weight: 700; margin: 0 0 4px; color: #0d0f14; }
  .header p { color: #888; font-size: 14px; margin: 0; }
  .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 36px; }
  .summary-box { padding: 18px 20px; border-radius: 12px; background: #f7f8fc; }
  .summary-box label { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: .08em; color: #888; margin-bottom: 6px; }
  .summary-box span { font-size: 22px; font-weight: 700; font-family: 'Courier New', monospace; }
  .income-val { color: #059669; } .expense-val { color: #dc2626; } .balance-val { color: #4f46e5; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  thead th { background: #0d0f14; color: white; padding: 10px 14px; text-align: left; font-weight: 500; }
  thead th:last-child { text-align: right; }
  tbody tr:nth-child(even) { background: #f9fafb; }
  tbody td { padding: 10px 14px; border-bottom: 1px solid #eee; color: #333; }
  tbody td:last-child { text-align: right; font-family: 'Courier New', monospace; font-weight: 600; }
  .income { color: #059669; } .expense { color: #dc2626; }
  .footer { margin-top: 32px; text-align: center; font-size: 12px; color: #aaa; padding-top: 16px; border-top: 1px solid #eee; }
</style>
</head>
<body>
<div class="header">
  <div><h1>Informe Financiero</h1><p>Generado el ${today}</p></div>
  <div style="text-align:right"><div style="font-size:28px">💸</div><div style="font-size:13px;color:#888;margin-top:4px">Finanzas Personales</div></div>
</div>
<div class="summary">
  <div class="summary-box"><label>Ingresos totales</label><span class="income-val">${fmt(totalIncome)}</span></div>
  <div class="summary-box"><label>Gastos totales</label><span class="expense-val">${fmt(totalExpenses)}</span></div>
  <div class="summary-box"><label>Balance neto</label><span class="balance-val">${fmt(balance)}</span></div>
</div>
<table>
  <thead><tr><th>Fecha</th><th>Descripción</th><th>Categoría</th><th>Importe</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<div class="footer">Finanzas Personales · ${txs.length} transacciones exportadas</div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (win) {
      win.onload = () => {
        win.print();
        URL.revokeObjectURL(url);
      };
    }
  };

  return { exportCSV, exportPDF };
}
