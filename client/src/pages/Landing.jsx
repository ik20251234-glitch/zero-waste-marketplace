import { ArrowRight, Building2, HandHeart } from 'lucide-react';
import { motion } from 'framer-motion';
import AuthPanel from './AuthPanel.jsx';

export default function Landing() {
  return (
    <main className="min-h-screen px-4 py-8 text-slate-950 dark:text-white">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/60 px-3 py-2 text-sm font-bold text-forest backdrop-blur dark:border-white/10 dark:bg-white/5">
            <HandHeart size={17} /> Smart Food Redistribution
          </div>
          <div>
            <h1 className="max-w-4xl text-4xl font-black leading-tight sm:text-6xl">
              Zero-Waste Marketplace
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              A real-time bridge between food donors and NGOs, built to lock claims fast,
              coordinate pickups, and turn surplus meals into measurable community impact.
            </p>
          </div>
          <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
            <div className="glass rounded-xl p-4">
              <HandHeart className="text-forest" />
              <h2 className="mt-3 font-black">Donate food</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Create listings in seconds and track pickup status.</p>
            </div>
            <div className="glass rounded-xl p-4">
              <Building2 className="text-trust" />
              <h2 className="mt-3 font-black">Find food</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Browse live nearby supply and claim before expiry.</p>
            </div>
          </div>
          <a href="#auth" className="btn-primary w-fit">
            Get started <ArrowRight size={18} />
          </a>
        </motion.section>
        <AuthPanel />
      </div>
    </main>
  );
}
