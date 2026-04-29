import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PlusCircle } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatCard from '../components/StatCard.jsx';

const initialListing = {
  title: '',
  description: '',
  quantity: 10,
  foodType: 'Veg',
  preparationTime: new Date().toISOString().slice(0, 16),
  pickupLocation: '',
  contactNumber: '',
  specialInstructions: ''
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(initialListing);
  const [message, setMessage] = useState('');

  const loadStats = () => api.get('/dashboard/stats').then(({ data }) => setStats(data));

  useEffect(() => {
    loadStats();
  }, []);

  const createListing = async (event) => {
    event.preventDefault();
    await api.post('/food/create', form);
    setForm({ ...initialListing, preparationTime: new Date().toISOString().slice(0, 16) });
    setMessage('Listing broadcast to NGOs.');
    loadStats();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-bold text-forest">{user.role.toUpperCase()} DASHBOARD</p>
        <h1 className="text-3xl font-black">Welcome, {user.name}</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Meals Saved" value={stats?.totalMealsSaved ?? 0} tone="forest" />
        <StatCard label="Total Donations" value={stats?.totalDonations ?? 0} tone="trust" />
        <StatCard label="Successful Pickups" value={stats?.successfulPickups ?? 0} tone="urgency" />
        <StatCard label="Active NGOs" value={stats?.activeNgos ?? 0} tone="trust" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {user.role === 'donor' && (
          <form onSubmit={createListing} className="glass rounded-xl p-5">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-black">
              <PlusCircle className="text-forest" /> Create food listing
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="input sm:col-span-2" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              <textarea className="input sm:col-span-2" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              <input className="input" type="number" min="1" placeholder="Quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} required />
              <select className="input" value={form.foodType} onChange={(e) => setForm({ ...form, foodType: e.target.value })}>
                <option>Veg</option>
                <option>Non-Veg</option>
              </select>
              <input className="input" type="datetime-local" value={form.preparationTime} onChange={(e) => setForm({ ...form, preparationTime: e.target.value })} required />
              <input className="input" placeholder="Contact Number" value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} required />
              <input className="input sm:col-span-2" placeholder="Pickup Location" value={form.pickupLocation} onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })} required />
              <input className="input sm:col-span-2" placeholder="Special Instructions" value={form.specialInstructions} onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })} />
            </div>
            {message && <p className="mt-3 text-sm font-semibold text-forest">{message}</p>}
            <button className="btn-primary mt-4 w-full">Broadcast Listing</button>
          </form>
        )}

        <section className="glass rounded-xl p-5">
          <h2 className="mb-4 text-xl font-black">Impact trend</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.chart || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="pickups" fill="#16a34a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
