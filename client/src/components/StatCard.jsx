export default function StatCard({ label, value, tone = 'forest' }) {
  const tones = {
    forest: 'from-green-500/18 to-emerald-500/8 text-forest',
    trust: 'from-blue-500/18 to-cyan-500/8 text-trust',
    urgency: 'from-orange-500/20 to-amber-500/8 text-urgency'
  };

  return (
    <div className={`glass rounded-xl bg-gradient-to-br ${tones[tone]} p-4`}>
      <div className="text-3xl font-black">{value}</div>
      <div className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">{label}</div>
    </div>
  );
}
