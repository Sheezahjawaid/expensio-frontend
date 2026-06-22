import { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getMonthlyReport, getExpenses } from '../services/api';
import { formatCurrency, CATEGORY_COLORS, CATEGORY_ICONS } from '../utils/constants';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Reports() {
  const { currentUser } = useUser();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [report, setReport] = useState(null);
  const [allExpenses, setAllExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    const load = async () => {
      setLoading(true);
      try {
        const [rep, all] = await Promise.all([
          getMonthlyReport(currentUser.id, year, month),
          getExpenses(currentUser.id),
        ]);
        setReport(rep);
        setAllExpenses(all);
      } catch {
        setReport({ total: 0, breakdown: [] });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [currentUser, year, month]);

  // Build 6-month trend
  const trend = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(year, month - 1 - (5 - i));
    const m = d.getMonth() + 1;
    const y = d.getFullYear();
    const total = allExpenses.filter(e => {
      const ed = new Date(e.date);
      return ed.getMonth() + 1 === m && ed.getFullYear() === y;
    }).reduce((s, e) => s + parseFloat(e.amount), 0);
    return { name: MONTHS[m - 1], total };
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="font-display font-bold text-2xl">Reports</h1>
        <p className="text-zinc-400 text-sm mt-0.5">Financial analytics & trends</p>
      </div>

      {/* Period Selector */}
      <div className="card flex gap-4 items-end flex-wrap">
        <div>
          <label className="label">Year</label>
          <select className="input w-28" value={year} onChange={e => setYear(+e.target.value)}>
            {[2023, 2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Month</label>
          <select className="input w-32" value={month} onChange={e => setMonth(+e.target.value)}>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center text-zinc-500 py-12 animate-pulse">Loading report…</div>
      ) : (
        <>
          {/* Summary */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Total for {MONTHS[month - 1]} {year}</p>
                <p className="font-display font-bold text-3xl">{formatCurrency(report?.total || 0)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-zinc-400">{report?.breakdown?.length || 0} categories</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart - 6 month trend */}
            <div className="card">
              <p className="font-display font-bold mb-4">6-Month Trend</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={trend} barSize={28}>
                  <XAxis dataKey="name" tick={{ fill: '#71717a', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{ background: '#1a1a26', border: '1px solid #3a3a52', borderRadius: 12, fontSize: 12 }}
                    formatter={(v) => [formatCurrency(v), 'Spent']}
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  />
                  <Bar dataKey="total" fill="#c8f135" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie breakdown */}
            <div className="card">
              <p className="font-display font-bold mb-4">Category Breakdown</p>
              {!report?.breakdown?.length ? (
                <p className="text-zinc-500 text-sm text-center py-8">No data for this period</p>
              ) : (
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width={130} height={130}>
                    <PieChart>
                      <Pie data={report.breakdown} cx="50%" cy="50%" innerRadius={35} outerRadius={60}
                        dataKey="total" strokeWidth={0}>
                        {report.breakdown.map(entry => (
                          <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || '#94a3b8'} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#1a1a26', border: '1px solid #3a3a52', borderRadius: 12, fontSize: 12 }}
                        formatter={(v) => formatCurrency(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-2">
                    {report.breakdown.map(row => (
                      <div key={row.category} className="flex items-center gap-2">
                        <span className="text-base">{CATEGORY_ICONS[row.category] || '📦'}</span>
                        <span className="text-xs text-zinc-400 flex-1">{row.category}</span>
                        <div className="text-right">
                          <p className="text-xs font-display font-600">{formatCurrency(row.total)}</p>
                          <p className="text-xs text-zinc-500">{row.count} items</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Detail Table */}
          {report?.breakdown?.length > 0 && (
            <div className="card p-0 overflow-hidden">
              <div className="px-6 py-4 border-b border-ink-700">
                <p className="font-display font-bold">Category Details</p>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-ink-700">
                    <th className="text-left px-6 py-3 text-xs font-display font-600 text-zinc-400 uppercase tracking-widest">Category</th>
                    <th className="text-center px-4 py-3 text-xs font-display font-600 text-zinc-400 uppercase tracking-widest">Count</th>
                    <th className="text-right px-6 py-3 text-xs font-display font-600 text-zinc-400 uppercase tracking-widest">Total</th>
                    <th className="text-right px-6 py-3 text-xs font-display font-600 text-zinc-400 uppercase tracking-widest">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {report.breakdown.map(row => {
                    const share = report.total > 0 ? (row.total / report.total * 100).toFixed(1) : 0;
                    return (
                      <tr key={row.category} className="border-b border-ink-700/50 hover:bg-ink-700/30 transition-colors">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: CATEGORY_COLORS[row.category] }} />
                            <span className="text-sm font-display font-600">{row.category}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-zinc-400">{row.count}</td>
                        <td className="px-6 py-3 text-right font-display font-600 text-sm">{formatCurrency(row.total)}</td>
                        <td className="px-6 py-3 text-right text-sm text-zinc-400">{share}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
