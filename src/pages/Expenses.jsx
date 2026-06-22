import { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '../services/api';
import { formatCurrency, CATEGORIES, CATEGORY_COLORS, CATEGORY_ICONS } from '../utils/constants';
import Modal from '../components/Modal';
import ExpenseForm from '../components/ExpenseForm';

export default function Expenses() {
  const { currentUser } = useUser();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | { type: 'edit', expense }
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState({ category: '', startDate: '', endDate: '' });
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter.category) params.category = filter.category;
      if (filter.startDate) params.startDate = filter.startDate;
      if (filter.endDate) params.endDate = filter.endDate;
      const data = await getExpenses(currentUser.id, params);
      setExpenses(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (currentUser) load(); }, [currentUser, filter]);

  const handleCreate = async (form) => {
    setSaving(true);
    setError('');
    try {
      await createExpense(currentUser.id, form);
      setModal(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (form) => {
    setSaving(true);
    setError('');
    try {
      await updateExpense(currentUser.id, modal.expense.id, form);
      setModal(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    try {
      await deleteExpense(currentUser.id, id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const total = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Expenses</h1>
          <p className="text-zinc-400 text-sm mt-0.5">{expenses.length} records · {formatCurrency(total)}</p>
        </div>
        <button className="btn-primary" onClick={() => { setError(''); setModal('create'); }}>
          + Add Expense
        </button>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-32">
          <label className="label">Category</label>
          <select className="input" value={filter.category} onChange={e => setFilter(p => ({ ...p, category: e.target.value }))}>
            <option value="">All</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-32">
          <label className="label">From</label>
          <input className="input" type="date" value={filter.startDate} onChange={e => setFilter(p => ({ ...p, startDate: e.target.value }))} />
        </div>
        <div className="flex-1 min-w-32">
          <label className="label">To</label>
          <input className="input" type="date" value={filter.endDate} onChange={e => setFilter(p => ({ ...p, endDate: e.target.value }))} />
        </div>
        {(filter.category || filter.startDate || filter.endDate) && (
          <button className="btn-ghost text-sm" onClick={() => setFilter({ category: '', startDate: '', endDate: '' })}>
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="text-center text-zinc-500 py-12 animate-pulse">Loading…</div>
        ) : expenses.length === 0 ? (
          <div className="text-center text-zinc-500 py-12">
            <p className="text-2xl mb-2">📭</p>
            <p className="text-sm">No expenses found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-ink-700">
                <th className="text-left px-6 py-4 text-xs font-display font-semibold text-zinc-400 uppercase tracking-widest">Title</th>
                <th className="text-left px-4 py-4 text-xs font-display font-semibold text-zinc-400 uppercase tracking-widest hidden sm:table-cell">Category</th>
                <th className="text-left px-4 py-4 text-xs font-display font-semibold text-zinc-400 uppercase tracking-widest hidden md:table-cell">Date</th>
                <th className="text-right px-6 py-4 text-xs font-display font-semibold text-zinc-400 uppercase tracking-widest">Amount</th>
                <th className="px-4 py-4 w-20"></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp, i) => (
                <tr key={exp.id} className="border-b border-ink-700/50 hover:bg-ink-700/30 transition-colors animate-slideIn"
                  style={{ animationDelay: `${i * 30}ms` }}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0"
                        style={{ background: `${CATEGORY_COLORS[exp.category]}15` }}>
                        {CATEGORY_ICONS[exp.category]}
                      </div>
                      <div>
                        <p className="text-sm font-display font-600">{exp.title}</p>
                        {exp.note && <p className="text-xs text-zinc-500 truncate max-w-40">{exp.note}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 hidden sm:table-cell">
                    <span className="badge" style={{ background: `${CATEGORY_COLORS[exp.category]}15`, color: CATEGORY_COLORS[exp.category] }}>
                      {exp.category}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-zinc-400 hidden md:table-cell">{exp.date}</td>
                  <td className="px-6 py-4 text-right font-display font-600 text-coral text-sm">
                    -{formatCurrency(exp.amount)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1 justify-end">
                      <button
                        onClick={() => { setError(''); setModal({ type: 'edit', expense: exp }); }}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-ink-600 transition-colors text-xs"
                      >✎</button>
                      <button
                        onClick={() => handleDelete(exp.id)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-coral hover:bg-coral/10 transition-colors text-xs"
                      >✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {modal === 'create' && (
        <Modal title="New Expense" onClose={() => setModal(null)}>
          {error && <div className="bg-coral/10 border border-coral/30 text-coral text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}
          <ExpenseForm onSubmit={handleCreate} onCancel={() => setModal(null)} loading={saving} />
        </Modal>
      )}
      {modal?.type === 'edit' && (
        <Modal title="Edit Expense" onClose={() => setModal(null)}>
          {error && <div className="bg-coral/10 border border-coral/30 text-coral text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}
          <ExpenseForm initial={modal.expense} onSubmit={handleUpdate} onCancel={() => setModal(null)} loading={saving} />
        </Modal>
      )}
    </div>
  );
}
