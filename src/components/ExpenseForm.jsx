import { useState } from 'react';
import { CATEGORIES } from '../utils/constants';

const today = new Date().toISOString().split('T')[0];

export default function ExpenseForm({ initial = {}, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    title: initial.title || '',
    amount: initial.amount || '',
    category: initial.category || 'Food',
    date: initial.date || today,
    note: initial.note || '',
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Title</label>
        <input className="input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Lunch at cafe" required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Amount (PKR)</label>
          <input className="input" type="number" min="0" step="0.01" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" required />
        </div>
        <div>
          <label className="label">Date</label>
          <input className="input" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
        </div>
      </div>
      <div>
        <label className="label">Category</label>
        <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Note (optional)</label>
        <textarea className="input resize-none" rows={2} value={form.note} onChange={e => set('note', e.target.value)} placeholder="Any additional details..." />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? 'Saving…' : 'Save Expense'}
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
