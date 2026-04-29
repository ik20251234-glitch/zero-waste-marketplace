import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export default function History() {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.get('/dashboard/history').then(({ data }) => setRows(data));
  }, []);

  const filtered = rows.filter((row) => {
    const text = `${row.foodId?.title || ''} ${row.status} ${row.donorId?.name || ''} ${row.ngoId?.name || ''}`.toLowerCase();
    return text.includes(query.toLowerCase());
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-bold text-forest">TRANSACTION MANAGEMENT</p>
          <h1 className="text-3xl font-black">Donation history</h1>
        </div>
        <input className="input max-w-sm" placeholder="Search history" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="glass overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-white/50 text-xs uppercase text-slate-500 dark:bg-white/5">
              <tr>
                <th className="p-4">Food</th>
                <th className="p-4">Donor</th>
                <th className="p-4">NGO</th>
                <th className="p-4">Status</th>
                <th className="p-4">Claimed</th>
                <th className="p-4">Collected</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row._id} className="border-t border-white/20">
                  <td className="p-4 font-bold">{row.foodId?.title || 'Archived food'}</td>
                  <td className="p-4">{row.donorId?.name}</td>
                  <td className="p-4">{row.ngoId?.organizationName || row.ngoId?.name}</td>
                  <td className="p-4">{row.status}</td>
                  <td className="p-4">{row.claimedAt ? new Date(row.claimedAt).toLocaleString() : '-'}</td>
                  <td className="p-4">{row.collectedAt ? new Date(row.collectedAt).toLocaleString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
