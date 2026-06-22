import { useEffect, useState } from 'react';
import { getAdminAnalytics, getAdminUsers } from '../services/api';
import { formatCurrency, CATEGORY_COLORS } from '../utils/constants';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Admin() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [a, u] = await Promise.all([getAdminAnalytics(), getAdminUsers()]);
        setAnalytics(a);
        setUsers(u);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-zinc-500 animate-pulse">Loading…</div>;

  const catData = analytics?.expensesByCategory?.map(c => ({
    name: c.category,
    total: parseFloat(c.total),
  })) || [];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="font-display font-bold text-2xl">Admin Dashboard</h1>
        <p className="text-zinc-400 text-sm mt-0.5">System-wide analytics</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: analytics.totalUsers, icon: '◉' },
          { label: 'Total Expenses', value: analytics.totalExpenses, icon: '↗' },
          { label: 'Total Amount', value: formatCurrency(analytics.totalAmount), icon: '◈' },
          { label: 'Active Budgets', value: analytics.totalBudgets, icon: '◎' },
        ].map(stat => (
          <div key={stat.label} className="card">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lime-400">{stat.icon}</span>
              <p className="label mb-0">{stat.label}</p>
            </div>
            <p className="font-display font-bold text-2xl">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <p className="font-display font-bold mb-4">Spending by Category</p>
          {catData.length === 0 ? (
            <p className="text-zinc-500 text-sm text-center py-8">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={catData} layout="vertical" barSize={16}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={{ background: '#1a1a26', border: '1px solid #3a3a52', borderRadius: 12, fontSize: 12 }}
                  formatter={(v) => [formatCurrency(v), 'Total']} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                  {catData.map(entry => (
                    <rect key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#c8f135'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* User Spending Leaderboard */}
        <div className="card">
          <p className="font-display font-bold mb-4">Top Spenders</p>
          <div className="space-y-3">
            {[...users].sort((a, b) => parseFloat(b.total_spent) - parseFloat(a.total_spent)).slice(0, 6).map((u, i) => (
              <div key={u.id} className="flex items-center gap-3">
                <span className="text-xs font-display font-bold text-zinc-500 w-4">#{i + 1}</span>
                <div className="w-8 h-8 rounded-lg bg-lime-400/10 flex items-center justify-center text-lime-400 font-display font-bold text-sm flex-shrink-0">
                  {u.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-display font-semibold truncate">{u.name}</p>
                  <p className="text-xs text-zinc-500">{u.expense_count} expenses</p>
                </div>
                <p className="text-sm font-display font-semibold text-coral">{formatCurrency(u.total_spent)}</p>
              </div>
            ))}
            {users.length === 0 && <p className="text-zinc-500 text-sm text-center py-4">No users yet</p>}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-ink-700">
          <p className="font-display font-bold">All Users</p>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-700">
              {['Name', 'Email', 'Role', 'Expenses', 'Total Spent', 'Joined'].map(h => (
                <th key={h} className="text-left px-6 py-3 text-xs font-display font-semibold text-zinc-400 uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-ink-700/50 hover:bg-ink-700/30 transition-colors">
                <td className="px-6 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-lime-400/10 flex items-center justify-center text-lime-400 text-xs font-display font-bold">
                      {u.name[0].toUpperCase()}
                    </div>
                    <span className="text-sm font-display font-semibold">{u.name}</span>
                  </div>
                </td>
                <td className="px-6 py-3 text-sm text-zinc-400">{u.email}</td>
                <td className="px-6 py-3">
                  <span className={`badge ${u.role === 'ADMIN' ? 'bg-sky/10 text-sky' : 'bg-zinc-700/50 text-zinc-400'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-3 text-sm text-zinc-400">{u.expense_count}</td>
                <td className="px-6 py-3 text-sm font-display font-semibold">{formatCurrency(u.total_spent)}</td>
                <td className="px-6 py-3 text-sm text-zinc-400">
                  {new Date(u.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
