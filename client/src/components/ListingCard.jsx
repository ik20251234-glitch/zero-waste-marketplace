import { CheckCircle2, Clock, MapPin, Phone, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

const minutesLeft = (expiryTime) => Math.ceil((new Date(expiryTime).getTime() - Date.now()) / 60000);

export default function ListingCard({ listing, user, onClaim, onComplete, onDelete }) {
  const left = minutesLeft(listing.expiryTime);
  const urgent = left <= 120 && listing.status === 'Available';
  const expired = left <= 0;
  const canClaim = user?.role === 'ngo' && listing.status === 'Available' && !expired;
  const canComplete =
    listing.status === 'Claimed' &&
    (user?.role === 'admin' || listing.donorId?._id === user?._id || listing.claimedBy?._id === user?._id);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass rounded-xl p-4 shadow-glow ${urgent ? 'ring-2 ring-urgency/60' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-black">{listing.title}</h3>
            <span className="rounded-full bg-forest/10 px-2 py-1 text-xs font-bold text-forest">
              {listing.foodType}
            </span>
            <span className="rounded-full bg-trust/10 px-2 py-1 text-xs font-bold text-trust">
              {listing.status}
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{listing.description}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black">{listing.quantity}</div>
          <div className="text-xs uppercase tracking-wide text-slate-500">meals</div>
        </div>
      </div>

      <div className="mt-4 grid gap-2 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
        <span className="flex items-center gap-2">
          <MapPin size={16} /> {listing.pickupLocation}
        </span>
        <span className={`flex items-center gap-2 font-semibold ${urgent ? 'text-urgency' : ''}`}>
          <Clock size={16} /> {expired ? 'Expired' : `${left} min left`}
        </span>
        {(listing.status !== 'Available' || listing.donorId?._id === user?._id) && (
          <span className="flex items-center gap-2">
            <Phone size={16} /> {listing.contactNumber}
          </span>
        )}
        {listing.claimedBy && <span>Claimed by {listing.claimedBy.organizationName || listing.claimedBy.name}</span>}
      </div>

      {listing.specialInstructions && (
        <p className="mt-3 rounded-lg bg-white/50 p-3 text-sm dark:bg-white/5">{listing.specialInstructions}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {canClaim && (
          <button className="btn-primary" onClick={() => onClaim(listing._id)}>
            <CheckCircle2 size={17} /> Claim
          </button>
        )}
        {canComplete && (
          <button className="btn-primary" onClick={() => onComplete(listing._id)}>
            <CheckCircle2 size={17} /> Collected
          </button>
        )}
        {(user?.role === 'admin' || listing.donorId?._id === user?._id) && listing.status !== 'Archived' && (
          <button className="btn-ghost" onClick={() => onDelete(listing._id)}>
            <Trash2 size={17} /> Archive
          </button>
        )}
      </div>
    </motion.article>
  );
}
