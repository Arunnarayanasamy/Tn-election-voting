'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { PARTIES, CONSTITUENCIES } from '@/lib/constants';
import { getConstituencyResults } from '@/lib/api';
import { staggerContainer, fadeInUp } from '@/lib/animations';
import Header from '@/components/shared/Header';
import { Search } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function ConstituencyResultsPage() {
  const { t, language } = useTranslation();
  const [constituencyVotes, setConstituencyVotes] = useState<Record<string, Record<number, number>>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [seatShare, setSeatShare] = useState<Record<string, number>>({});

  const fetchData = useCallback(async () => {
    try {
      const data = await getConstituencyResults();
      const grouped: Record<string, Record<number, number>> = {};
      data.forEach((row: { constituency_name: string; party_id: number; vote_count: number }) => {
        if (!grouped[row.constituency_name]) grouped[row.constituency_name] = {};
        grouped[row.constituency_name][row.party_id] = row.vote_count;
      });
      setConstituencyVotes(grouped);

      const seats: Record<string, number> = {};
      PARTIES.forEach((p) => { seats[p.name] = 0; });
      CONSTITUENCIES.forEach((c) => {
        const votes = grouped[c];
        if (!votes) return;
        let maxVotes = 0;
        let leadingPartyId = 0;
        Object.entries(votes).forEach(([pid, count]) => {
          if (count > maxVotes) { maxVotes = count; leadingPartyId = parseInt(pid); }
        });
        if (leadingPartyId) {
          const party = PARTIES.find((p) => p.id === leadingPartyId);
          if (party) seats[party.name] = (seats[party.name] || 0) + 1;
        }
      });
      setSeatShare(seats);
    } catch (err) {
      console.error('Failed to fetch constituency data:', err);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filteredConstituencies = useMemo(() => {
    const sorted = [...CONSTITUENCIES].sort();
    if (!searchQuery) return sorted;
    return sorted.filter((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery]);

  const seatShareData = useMemo(() => {
    return PARTIES.filter((p) => (seatShare[p.name] || 0) > 0).map((p) => ({
      name: p.name, value: seatShare[p.name] || 0, color: p.colorSolid,
    }));
  }, [seatShare]);

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <Header showBack backHref="/admin" />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="text-xl sm:text-2xl font-bold mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'var(--on-surface)' }}>
            {t('admin.title')}
          </h1>
          <p className="body-md">{t('constituency.title')}</p>
        </motion.div>

        {seatShareData.length > 0 && (
          <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="rounded-2xl p-6 mb-8" style={{ background: 'var(--surface-container)' }}>
            <h3 className="headline-md mb-4" style={{ color: 'var(--on-surface)' }}>{t('admin.seat_share')}</h3>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={seatShareData} cx="50%" cy="50%" outerRadius={90} innerRadius={40} paddingAngle={2} dataKey="value" animationDuration={1500}>
                    {seatShareData.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--surface-container-high)', border: 'none', borderRadius: '8px', fontSize: '12px' }} formatter={(v: unknown, n: unknown) => [`${v} seats`, `${n}`]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 justify-center">
                {seatShareData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'var(--surface-variant)' }}>
                    <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                    <span className="text-xs font-medium" style={{ color: 'var(--on-surface)' }}>{item.name}: {item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div className="relative mb-6">
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t('constituency.search')} className="w-full pl-10" />
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--on-surface-variant)' }} />
        </div>

        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredConstituencies.map((constituency) => {
            const votes = constituencyVotes[constituency] || {};
            const totalC = Object.values(votes).reduce((a, b) => a + b, 0);
            return (
              <motion.div key={constituency} variants={fadeInUp} className="rounded-xl p-4" style={{ background: 'var(--surface-container)' }}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-sm" style={{ color: 'var(--on-surface)' }}>{constituency}</h4>
                  <span className="label-sm" style={{ color: 'var(--on-surface-variant)' }}>{totalC.toLocaleString()}</span>
                </div>
                <div className="space-y-2">
                  {PARTIES.map((party) => {
                    const pv = votes[party.id] || 0;
                    const pct = totalC > 0 ? (pv / totalC) * 100 : 0;
                    return (
                      <div key={party.id} className="flex items-center gap-2">
                        <Image src={party.symbol} alt={party.name} width={18} height={18} className="object-contain flex-shrink-0" />
                        <span className="text-[10px] font-medium w-12 flex-shrink-0" style={{ color: party.color }}>{party.name}</span>
                        <div className="flex-1 h-5 rounded-full overflow-hidden relative" style={{ background: 'rgba(255,255,255,0.05)' }}>
                          <motion.div initial={{ width: '0%' }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.2 }} className="h-full rounded-full" style={{ background: party.colorSolid, minWidth: pct > 0 ? '16px' : '0' }} />
                          {pct > 0 && <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[9px] font-bold" style={{ color: 'var(--on-surface-variant)' }}>{pct.toFixed(1)}%</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </main>
    </div>
  );
}
