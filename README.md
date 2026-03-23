# 💸 Finance App — Gestor de Finanzas Personales

Aplicación React moderna para gestionar ingresos, gastos y presupuestos personales. Proyecto diseñado para demostrar patrones avanzados de React y buenas prácticas de desarrollo frontend.

---

## 🚀 Características

- **Dashboard** con resumen financiero, gráfica de área (ingresos vs gastos) y gráfica de tarta por categorías
- **Movimientos** — listado filtrable, añadir/eliminar con animaciones fluidas
- **Presupuestos** — límites editables por categoría con barra de progreso animada
- **Persistencia automática** en `localStorage`
- **Diseño responsive** con sidebar en desktop y bottom navigation en mobile
- **Dark mode** nativo

---

## 🏗 Arquitectura

### Estado global — Context API + useReducer

```
src/
├── context/
│   └── FinanceContext.jsx   ← Estado global + dispatch
├── hooks/
│   └── useFinanceHooks.js   ← Custom hooks de dominio
├── components/
│   ├── Dashboard.jsx
│   ├── Transactions.jsx
│   └── Budgets.jsx
└── App.jsx                  ← Layout + navegación
```

El estado se gestiona con `useReducer` dentro de `FinanceContext`, exponiendo `state` y `dispatch`. Los componentes **nunca** consumen el contexto directamente; lo hacen a través de los custom hooks.

### Custom Hooks

| Hook | Responsabilidad |
|---|---|
| `useTransactions(filters)` | Filtra y ordena transacciones; expone `addTransaction` y `deleteTransaction` |
| `useBalance()` | Calcula totales y datos mensuales para gráficas |
| `useBudgets()` | Estado de cada presupuesto vs gasto real del mes |
| `useFormatCurrency()` | Formatea importes según el locale `es-ES` y la divisa configurada |

### Persistencia

Se usa un initializer de `useReducer` para hidratar desde `localStorage` en el primer render, y un `useEffect` para sincronizar en cada cambio de estado. Sin librerías externas, sin boilerplate.

```js
const [state, dispatch] = useReducer(reducer, INITIAL_STATE, (initial) => {
  try {
    const saved = localStorage.getItem('finance-app-state');
    return saved ? JSON.parse(saved) : initial;
  } catch { return initial; }
});

useEffect(() => {
  localStorage.setItem('finance-app-state', JSON.stringify(state));
}, [state]);
```

### Animaciones — Framer Motion

- **`AnimatePresence` + `motion.div`** para transiciones de página (`mode="wait"`)
- **`layoutId="nav-indicator"`** para el indicador del nav activo con layout animation
- **`AnimatePresence mode="popLayout"`** en la lista de transacciones para entradas/salidas fluidas
- **`motion.div` con `custom` + `variants`** para stagger en tarjetas del dashboard
- Animación de la barra de presupuesto via `initial/animate` en `motion.div`

---

## 🛠 Stack técnico

| Tecnología | Uso |
|---|---|
| **React 18** | UI, hooks, context |
| **Framer Motion** | Animaciones declarativas |
| **Recharts** | AreaChart + PieChart |
| **Lucide React** | Iconografía |
| CSS custom properties | Design tokens + theming |

---

## ▶️ Instalación y uso

```bash
# Instalar dependencias
npm install

# Arrancar en desarrollo
npm start

# Build de producción
npm run build
```

---

## 📐 Decisiones de diseño

**¿Por qué `useReducer` en lugar de `useState` múltiple?**
El estado de finanzas tiene varias partes relacionadas (transacciones, presupuestos, divisa). `useReducer` centraliza la lógica de actualización en un reducer puro, más fácil de testear y de razonar sobre él.

**¿Por qué custom hooks en lugar de acceder al contexto directamente?**
Los hooks encapsulan la lógica de derivación (filtros, cálculos, memoización) y desacoplan los componentes del shape del contexto. Cambiar la implementación del contexto no rompe los componentes.

**¿Por qué `useMemo` en los hooks?**
Las operaciones de filtrado y cálculo de totales se ejecutan en cada render. `useMemo` evita recálculos innecesarios cuando otras partes del estado cambian.
