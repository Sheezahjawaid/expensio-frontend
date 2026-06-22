import { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getExpenses, getBudget } from '../services/api';
import { formatCurrency, CATEGORY_COLORS, CATEGORY_ICONS } from '../utils/constants';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { currentUser } = useUser();
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    const load = async () => {
      setLoading(true);
      try {
        const [exp, bud] = await Promise.allSettled([
          getExpenses(currentUser.id),
          getBudget(currentUser.id),
        ]);
        if (exp.status === 'fulfilled') setExpenses(exp.value);
        if (bud.status === 'fulfilled') setBudget(bud.value);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [currentUser]);

  const totalSpent = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);
  const recentExpenses = expenses.slice(0, 5);

  // Category breakdown
  const categoryData = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + parseFloat(e.amount);
    return acc;
  }, {});
  const pieData = Object.entries(categoryData).map(([name, value]) => ({ name, value }));

  // This month
  const now = new Date();
  const thisMonth = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const thisMonthTotal = thisMonth.reduce((s, e) => s + parseFloat(e.amount), 0);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-zinc-500 animate-pulse">Loading…</div>
    </div>
  );

  const budgetPct = budget ? Math.min(100, (totalSpent / parseFloat(budget.total_budget)) * 100) : null;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Greeting */}
      <div>
        <h1 className="font-display font-bold text-2xl">
          Hey, {currentUser?.name.split(' ')[0]} 👋
        </h1>
        <p className="text-zinc-400 text-sm mt-1">Here's your financial overview</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <p className="label">Total Spent</p>
          <p className="font-display font-bold text-2xl text-white">{formatCurrency(totalSpent)}</p>
          <p className="text-xs text-zinc-500 mt-1">{expenses.length} expense{expenses.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="card">
          <p className="label">This Month</p>
          <p className="font-display font-bold text-2xl text-lime-400">{formatCurrency(thisMonthTotal)}</p>
          <p className="text-xs text-zinc-500 mt-1">{thisMonth.length} transactions</p>
        </div>
        <div className="card">
          <p className="label">Budget Remaining</p>
          {budget ? (
            <>
              <p className="font-display font-bold text-2xl" style={{ color: parseFloat(budget.remaining_budget) < 0 ? '#ff6b6b' : '#c8f135' }}>
                {formatCurrency(budget.remaining_budget)}
              </p>
              <p className="text-xs text-zinc-500 mt-1">of {formatCurrency(budget.total_budget)}</p>
            </>
          ) : (
            <Link to="/budget" className="text-sm text-lime-400 hover:underline mt-1 block">Set a budget →</Link>
          )}
        </div>
      </div>

      {/* Budget Bar */}
      {budget && budgetPct !== null && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <p className="font-display font-semibold text-sm">Budget Usage</p>
            <span className="text-sm font-display font-semibold" style={{ color: budgetPct > 90 ? '#ff6b6b' : '#c8f135' }}>
              {budgetPct.toFixed(1)}%
            </span>
          </div>
          <div className="h-2.5 bg-ink-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${budgetPct}%`,
                background: budgetPct > 90 ? '#ff6b6b' : budgetPct > 70 ? '#fb923c' : '#c8f135',
              }}
            />
          </div>
          <div className="flex justify-between text-xs text-zinc-500 mt-2">
            <span>Spent: {formatCurrency(totalSpent)}</span>
            <span>Budget: {formatCurrency(budget.total_budget)}</span>
          </div>
        </div>
      )}

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Expenses */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <p className="font-display font-bold">Recent Expenses</p>
            <Link to="/expenses" className="text-xs text-lime-400 hover:underline">View all →</Link>
          </div>
          {recentExpenses.length === 0 ? (
            <p className="text-zinc-500 text-sm text-center py-6">No expenses yet</p>
          ) : (
            <div className="space-y-3">
              {recentExpenses.map(exp => (
                <div key={exp.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                    style={{ background: `${CATEGORY_COLORS[exp.category]}15` }}>
                    {CATEGORY_ICONS[exp.category]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-display font-semibold truncate">{exp.title}</p>
                    <p className="text-xs text-zinc-500">{exp.category} • {exp.date}</p>
                  </div>
                  <p className="text-sm font-display font-semibold text-coral flex-shrink-0">
                    -{formatCurrency(exp.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Pie */}
        <div className="card">
          <p className="font-display font-bold mb-4">By Category</p>
          {pieData.length === 0 ? (
            <p className="text-zinc-500 text-sm text-center py-6">No data yet</p>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={140} height={140}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" strokeWidth={0}>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1a1a26', border: '1px solid #3a3a52', borderRadius: 12, fontSize: 12 }}
                    formatter={(v) => formatCurrency(v)}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {pieData.slice(0, 5).map(item => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: CATEGORY_COLORS[item.name] }} />
                    <span className="text-xs text-zinc-400 flex-1">{item.name}</span>
                    <span className="text-xs font-display font-semibold">{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
