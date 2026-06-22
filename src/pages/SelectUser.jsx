import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { createUser } from '../services/api';
import Modal from '../components/Modal';

export default function SelectUser() {
  const { users, setCurrentUser, loadUsers, loading } = useUser();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const pick = (user) => {
    setCurrentUser(user);
    navigate('/dashboard');
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createUser(form);
      await loadUsers();
      setShowCreate(false);
      setForm({ name: '', email: '', password: '', phone: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-6">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full bg-lime-400/5 blur-3xl" />
        <div className="absolute bottom-[-100px] left-[-100px] w-[400px] h-[400px] rounded-full bg-sky/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-2xl animate-fadeIn">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-lime-400/10 border border-lime-400/20 mb-6">
            <span className="text-3xl text-lime-400">◈</span>
          </div>
          <h1 className="font-display font-bold text-4xl tracking-tight mb-2">Expensio</h1>
          <p className="text-zinc-400 text-sm">Select your profile to continue</p>
        </div>

        {/* User Grid */}
        {loading ? (
          <div className="text-center text-zinc-500 py-12">Loading users…</div>
        ) : users.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-zinc-500 mb-4">No users yet. Create one to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            {users.map((user) => (
              <button
                key={user.id}
                onClick={() => pick(user)}
                className="card hover:border-lime-400/30 hover:bg-ink-700 transition-all duration-200 text-left group active:scale-95"
              >
                <div className="w-12 h-12 rounded-xl bg-lime-400/10 border border-lime-400/20 flex items-center justify-center text-lime-400 font-display font-bold text-xl mb-3 group-hover:bg-lime-400/20 transition-colors">
                  {user.name[0].toUpperCase()}
                </div>
                <p className="font-display font-600 text-sm truncate">{user.name}</p>
                <p className="text-xs text-zinc-500 truncate mt-0.5">{user.email}</p>
                <span className={`badge mt-2 ${user.role === 'ADMIN' ? 'bg-sky/10 text-sky' : 'bg-zinc-700/50 text-zinc-400'}`}>
                  {user.role}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Create User Button */}
        <div className="text-center">
          <button onClick={() => setShowCreate(true)} className="btn-ghost inline-flex items-center gap-2">
            <span className="text-lime-400">+</span> New User
          </button>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreate && (
        <Modal title="Create New User" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            {error && (
              <div className="bg-coral/10 border border-coral/30 text-coral text-sm rounded-xl px-4 py-3">{error}</div>
            )}
            <div>
              <label className="label">Full Name</label>
              <input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="John Doe" required />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="john@example.com" required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••••" required />
            </div>
            <div>
              <label className="label">Phone (optional)</label>
              <input className="input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+92 300 0000000" />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={saving}>
                {saving ? 'Creating…' : 'Create User'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
