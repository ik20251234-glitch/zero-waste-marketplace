import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { io } from 'socket.io-client';
import { AnimatePresence } from 'framer-motion';
import { API_URL, api, messageFromError } from '../api/client.js';
import ListingCard from '../components/ListingCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Marketplace() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [filters, setFilters] = useState({ q: '', foodType: '', status: user.role === 'ngo' ? 'Available' : '' });
  const [error, setError] = useState('');

  const params = useMemo(() => {
    const clean = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value) clean[key] = value;
    });
    return clean;
  }, [filters]);

  const loadListings = () =>
    api.get('/food/all', { params }).then(({ data }) => {
      setListings(data);
      setError('');
    });

  useEffect(() => {
    loadListings().catch((err) => setError(messageFromError(err)));
  }, [params]);

  useEffect(() => {
    const socket = io(API_URL, { transports: ['websocket'] });
    const upsert = (listing) => setListings((current) => [listing, ...current.filter((item) => item._id !== listing._id)]);
    const patch = (listing) => setListings((current) => current.map((item) => (item._id === listing._id ? listing : item)));

    socket.on('listing:created', upsert);
    socket.on('listing:updated', patch);
    socket.on('listing:claimed', patch);
    socket.on('listing:collected', patch);
    socket.on('listing:archived', patch);

    return () => socket.disconnect();
  }, []);

  const action = async (request) => {
    try {
      const { data } = await request();
      setListings((current) => current.map((item) => (item._id === data._id ? data : item)));
      setError('');
    } catch (err) {
      setError(messageFromError(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-bold text-forest">REAL-TIME MARKETPLACE</p>
          <h1 className="text-3xl font-black">Live food feed</h1>
        </div>
        <div className="glass flex flex-wrap gap-2 rounded-xl p-2">
          <label className="flex min-w-56 items-center gap-2 rounded-lg bg-white/60 px-3 dark:bg-white/5">
            <Search size={16} />
            <input
              className="w-full bg-transparent py-2 text-sm outline-none"
              placeholder="Search listings"
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            />
          </label>
          <select className="input w-auto" value={filters.foodType} onChange={(e) => setFilters({ ...filters, foodType: e.target.value })}>
            <option value="">All food</option>
            <option value="Veg">Veg</option>
            <option value="Non-Veg">Non-Veg</option>
          </select>
          <select className="input w-auto" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All status</option>
            <option value="Available">Available</option>
            <option value="Claimed">Claimed</option>
            <option value="Collected">Collected</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-500/10 p-3 text-sm font-semibold text-red-600">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        <AnimatePresence>
          {listings.map((listing) => (
            <ListingCard
              key={listing._id}
              listing={listing}
              user={user}
              onClaim={(id) => action(() => api.put(`/food/${id}/claim`))}
              onComplete={(id) => action(() => api.put(`/food/${id}/complete`))}
              onDelete={(id) => action(() => api.delete(`/food/${id}/delete`).then((res) => ({ data: res.data.listing })))}
            />
          ))}
        </AnimatePresence>
      </div>
      {!listings.length && <div className="glass rounded-xl p-8 text-center font-semibold">No listings match the current filters.</div>}
    </div>
  );
}
