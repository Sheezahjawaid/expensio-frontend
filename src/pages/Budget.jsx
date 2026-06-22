import { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getBudget, createBudget, updateBudget, deleteBudget, getExpenses } from '../services/api';
import { formatCurrency } from '../utils/constants';
import Modal from '../components/Modal';

export default function Budget() {
  const { currentUser } = useUser();
  const [budget, setBudget] = useState(null);
  const [totalSpent, setTotalSpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [bud, exp] = await Promise.allSettled([
        getBudget(currentUser.id),
        getExpenses(currentUser.id),
      ]);
      if (bud.status === 'fulfilled') setBudget(bud.value);
      else setBudget(null);
      if (exp.status === 'fulfilled') {
        setTotalSpent(exp.value.reduce((s, e) => s + parseFloat(e.amount), 0));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (currentUser) load(); }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (budget) {
        await updateBudget(currentUser.id, budget.id, { total_budget: amount });
      } else {
        await createBudget(currentUser.id, { total_budget: amount });
      }
      setModal(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save budget');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this budget?')) return;
    try {
      await deleteBudget(currentUser.id, budget.id);
      setBudget(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-zinc-500 animate-pulse">Loading…</div>;

  const pct = budget ? Math.min(100, (totalSpent / parseFloat(budget.total_budget)) * 100) : 0;
  const isOver = budget && parseFloat(budget.remaining_budget) < 0;

  return (
    <div className="space-y-6 animate-fadeIn max-w-2xl">
      <div>
        <h1 className="font-display font-bold text-2xl">Budget</h1>
        <p className="text-zinc-400 text-sm mt-0.5">Manage your spending limit</p>
      </div>

      {!budget ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-4">◎</p>
          <p className="font-display font-bold text-lg mb-2">No budget set</p>
          <p className="text-zinc-400 text-sm mb-6">Set a budget to track your spending limits</p>
          <button className="btn-primary" onClick={() => { setAmount(''); setError(''); setModal('create'); }}>
            Set Budget
          </button>
        </div>
      ) : (
        <>
          {/* Budget Card */}
          <div className="card relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-5"
              style={{ background: isOver ? '#ff6b6b' : '#c8f135', transform: 'translate(30%, -30%)' }} />

            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="label">Monthly Budget</p>
                <p className="font-display font-bold text-4xl">{formatCurrency(budget.total_budget)}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-ghost text-xs px-3 py-1.5" onClick={() => { setAmount(budget.total_budget); setError(''); setModal('edit'); }}>
                  Edit
                </button>
                <button className="btn-danger text-xs px-3 py-1.5" onClick={handleDelete}>
                  Delete
                </button>
              </div>
            </div>

            {/* Progress */}
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-zinc-400">Spent</span>
                <span className="font-display font-semibold" style={{ color: pct > 90 ? '#ff6b6b' : '#c8f135' }}>
                  {pct.toFixed(1)}%
                </span>
              </div>
              <div className="h-3 bg-ink-700 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    background: pct > 90 ? '#ff6b6b' : pct > 70 ? '#fb923c' : '#c8f135',
                  }} />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-ink-900 rounded-xl p-4">
                <p className="text-xs text-zinc-500 mb-1">Total Budget</p>
                <p className="font-display font-bold text-sm">{formatCurrency(budget.total_budget)}</p>
              </div>
              <div className="bg-ink-900 rounded-xl p-4">
                <p className="text-xs text-zinc-500 mb-1">Spent</p>
                <p className="font-display font-bold text-sm text-coral">{formatCurrency(totalSpent)}</p>
              </div>
              <div className="bg-ink-900 rounded-xl p-4">
                <p className="text-xs text-zinc-500 mb-1">Remaining</p>
                <p className="font-display font-bold text-sm" style={{ color: isOver ? '#ff6b6b' : '#c8f135' }}>
                  {formatCurrency(budget.remaining_budget)}
                </p>
              </div>
            </div>

            {isOver && (
              <div className="mt-4 bg-coral/10 border border-coral/30 rounded-xl px-4 py-3 text-coral text-sm font-display font-semibold">
                ⚠️ You've exceeded your budget by {formatCurrency(Math.abs(budget.remaining_budget))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Modal */}
      {modal && (
        <Modal title={modal === 'create' ? 'Set Budget' : 'Update Budget'} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-coral/10 border border-coral/30 text-coral text-sm rounded-xl px-4 py-3">{error}</div>}
            <div>
              <label className="label">Total Budget (PKR)</label>
              <input className="input text-lg" type="number" min="1" step="0.01" value={amount}
                onChange={e => setAmount(e.target.value)} placeholder="50000" required autoFocus />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>
                {saving ? 'Saving…' : modal === 'create' ? 'Set Budget' : 'Update Budget'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
