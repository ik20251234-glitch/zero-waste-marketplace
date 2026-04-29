import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { messageFromError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPanel() {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'donor',
    organizationName: ''
  });
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') await login({ email: form.email, password: form.password });
      else await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(messageFromError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="auth" className="glass rounded-xl p-5 shadow-glow">
      <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-950/70">
        {['login', 'register'].map((item) => (
          <button
            key={item}
            className={`rounded-lg px-3 py-2 text-sm font-black capitalize transition ${
              mode === item ? 'bg-white text-slate-950 shadow dark:bg-slate-800 dark:text-white' : 'text-slate-500'
            }`}
            onClick={() => setMode(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="mt-5 space-y-3">
        {mode === 'register' && (
          <>
            <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="donor">Donor</option>
              <option value="ngo">NGO</option>
            </select>
            {form.role === 'ngo' && (
              <input
                className="input"
                placeholder="Organization Name"
                value={form.organizationName}
                onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
              />
            )}
          </>
        )}
        <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-600">{error}</p>}
        <button disabled={loading} className="btn-primary w-full">
          {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
        </button>
      </form>
    </section>
  );
}
