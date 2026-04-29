import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api/client.js';
import ListingCard from '../components/ListingCard.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Admin() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);

  useEffect(() => {
    if (user.role !== 'admin') return;
    Promise.all([api.get('/admin/users'), api.get('/admin/listings')]).then(([userRes, listingRes]) => {
      setUsers(userRes.data);
      setListings(listingRes.data);
    });
  }, [user.role]);

  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-bold text-forest">ADMIN PANEL</p>
        <h1 className="text-3xl font-black">Platform operations</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Users" value={users.length} tone="trust" />
        <StatCard label="Listings" value={listings.length} tone="forest" />
        <StatCard label="Flaggable Entries" value={listings.filter((item) => item.status !== 'Archived').length} tone="urgency" />
      </div>
      <section className="glass rounded-xl p-5">
        <h2 className="mb-4 text-xl font-black">Users</h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {users.map((item) => (
            <div key={item._id} className="rounded-xl bg-white/55 p-4 dark:bg-white/5">
              <div className="font-black">{item.name}</div>
              <div className="text-sm text-slate-600 dark:text-slate-300">{item.email}</div>
              <div className="mt-2 text-xs font-bold uppercase text-trust">{item.role}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        {listings.map((listing) => (
          <ListingCard
            key={listing._id}
            listing={listing}
            user={user}
            onComplete={(id) => api.put(`/food/${id}/complete`)}
            onDelete={async (id) => {
              const { data } = await api.delete(`/admin/listings/${id}`);
              setListings((current) => current.map((item) => (item._id === id ? data.listing : item)));
            }}
          />
        ))}
      </section>
    </div>
  );
}
