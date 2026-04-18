'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { PARTIES } from '@/lib/constants';
import { getPartyResults, getAnalytics, getPartyAnalytics, subscribeToVotes } from '@/lib/api';
import { staggerContainer, fadeInUp, fadeIn } from '@/lib/animations';
import Header from '@/components/shared/Header';
import AnalyticsPanel from '@/components/admin/AnalyticsPanel';
import { BarChart3, Users, ChevronDown, ChevronUp, PieChart, Map } from 'lucide-react';

interface AdminDashboardProps {
  isPublic?: boolean;
}

interface PartyResult {
  id: number;
  name: string;
  candidate_name: string;
  symbol_path: string;
  total_votes: number;
}

export default function AdminDashboard({ isPublic = false }: AdminDashboardProps) {
  const { t, language } = useTranslation();
  const [partyResults, setPartyResults] = useState<PartyResult[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [analytics, setAnalytics] = useState<{ ageGroups: Record<string, number>; genderCounts: Record<string, number>; total: number } | null>(null);
  const [showGlobalAnalytics, setShowGlobalAnalytics] = useState(false);
  const [expandedParty, setExpandedParty] = useState<number | null>(null);
  const [partyAnalyticsData, setPartyAnalyticsData] = useState<Record<number, { ageGroups: Record<string, number>; genderCounts: Record<string, number> }>>({});

  const fetchData = useCallback(async () => {
    try {
      const [results, analyticsData] = await Promise.all([
        getPartyResults(),
        getAnalytics(),
      ]);
      setPartyResults(results);
      setTotalVotes(results.reduce((sum: number, p: PartyResult) => sum + (p.total_votes || 0), 0));
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const unsub = subscribeToVotes(fetchData);
    return unsub;
  }, [fetchData]);

  const handleTogglePartyAnalytics = async (partyId: number) => {
    if (expandedParty === partyId) {
      setExpandedParty(null);
      return;
    }
    setExpandedParty(partyId);
    if (!partyAnalyticsData[partyId]) {
      const data = await getPartyAnalytics(partyId);
      setPartyAnalyticsData((prev) => ({ ...prev, [partyId]: data }));
    }
  };

  const getPartyInfo = (result: PartyResult) => {
    return PARTIES.find((p) => p.id === result.id) || PARTIES[0];
  };

  const winner = partyResults[0];
  const otherParties = partyResults.slice(1);

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <Header />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1
            className="text-xl sm:text-2xl md:text-3xl font-bold mb-1"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'var(--on-surface)' }}
          >
            {t('admin.title')}
          </h1>
        </motion.div>

        {/* Total Votes */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="flex items-center justify-between rounded-2xl p-5 mb-6"
          style={{ background: 'var(--surface-container)' }}
        >
          <div>
            <p className="label-sm mb-1" style={{ color: 'var(--on-surface-variant)' }}>
              {t('admin.total_votes')}
            </p>
            <p className="display-lg" style={{ color: 'var(--primary)' }}>
              {totalVotes.toLocaleString()}
            </p>
          </div>
          <button
            onClick={() => setShowGlobalAnalytics(!showGlobalAnalytics)}
            className="p-3 rounded-xl transition-all hover:scale-105"
            style={{ background: 'var(--surface-variant)' }}
          >
            <PieChart size={20} style={{ color: 'var(--primary)' }} />
          </button>
        </motion.div>

        {/* Global Analytics Panel */}
        {showGlobalAnalytics && analytics && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6"
          >
            <AnalyticsPanel
              ageGroups={analytics.ageGroups}
              genderCounts={analytics.genderCounts}
              total={analytics.total}
              titleAge={language === 'ta' ? 'ஒட்டுமொத்த வயது விநியோகம்' : 'Aggregate Age Distribution'}
              titleGender={language === 'ta' ? 'மாநிலம் முழுவதும் பாலின சமநிலை' : 'Statewide Gender Balance'}
            />
          </motion.div>
        )}

        {/* Winner Card */}
        {winner && (
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="mb-8"
          >
            <h2 className="headline-md mb-4" style={{ color: 'var(--on-surface)' }}>
              {t('admin.winner')}
            </h2>
            <div
              className="relative rounded-2xl p-6 sm:p-8 winner-glow"
              style={{ background: 'var(--surface-container)' }}
            >
              {/* Party label */}
              <div
                className="absolute top-4 right-4 label-sm px-2.5 py-1 rounded-full"
                style={{ color: getPartyInfo(winner).color, background: `${getPartyInfo(winner).color}15` }}
              >
                {getPartyInfo(winner).name}
              </div>

              <div className="flex items-center gap-5">
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${getPartyInfo(winner).color}15` }}
                >
                  <Image
                    src={getPartyInfo(winner).symbol}
                    alt={winner.name}
                    width={80}
                    height={80}
                    className="object-contain w-16 h-16 sm:w-20 sm:h-20"
                  />
                </div>
                <div className="flex-1">
                  <h3
                    className="text-xl sm:text-2xl font-bold mb-1"
                    style={{ fontFamily: "'Space Grotesk', sans-serif", color: 'var(--on-surface)' }}
                  >
                    {language === 'ta' ? getPartyInfo(winner).candidateTamil : getPartyInfo(winner).candidate}
                  </h3>
                  <p className="text-sm mb-3" style={{ color: 'var(--on-surface-variant)' }}>
                    {language === 'ta' ? getPartyInfo(winner).fullNameTamil : getPartyInfo(winner).fullName}
                    {' '}({getPartyInfo(winner).name})
                  </p>
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl sm:text-3xl font-bold" style={{ color: getPartyInfo(winner).color }}>
                      {totalVotes > 0 ? ((winner.total_votes / totalVotes) * 100).toFixed(2) : '0'}%
                    </span>
                    <span className="text-sm font-semibold" style={{ color: 'var(--on-surface-variant)' }}>
                      {winner.total_votes.toLocaleString()} {t('admin.votes')}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleTogglePartyAnalytics(winner.id)}
                  className="p-2.5 rounded-xl transition-all hover:scale-105 self-start"
                  style={{ background: 'var(--surface-variant)' }}
                >
                  {expandedParty === winner.id ? (
                    <ChevronUp size={18} style={{ color: 'var(--primary)' }} />
                  ) : (
                    <PieChart size={18} style={{ color: 'var(--primary)' }} />
                  )}
                </button>
              </div>

              {/* Winner progress bar */}
              <div className="mt-4 h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: `${totalVotes > 0 ? (winner.total_votes / totalVotes) * 100 : 0}%` }}
                  transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full"
                  style={{ background: getPartyInfo(winner).colorSolid }}
                />
              </div>

              {/* Expanded analytics */}
              {expandedParty === winner.id && partyAnalyticsData[winner.id] && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4"
                >
                  <AnalyticsPanel
                    ageGroups={partyAnalyticsData[winner.id].ageGroups}
                    genderCounts={partyAnalyticsData[winner.id].genderCounts}
                    total={winner.total_votes}
                    compact
                  />
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {/* Other Parties */}
        {otherParties.length > 0 && (
          <motion.div variants={staggerContainer} initial="hidden" animate="visible">
            <h2 className="headline-md mb-4" style={{ color: 'var(--on-surface)' }}>
              {t('admin.other_parties')}
            </h2>
            <div className="space-y-4">
              {otherParties.map((party) => {
                const info = getPartyInfo(party);
                const pct = totalVotes > 0 ? (party.total_votes / totalVotes) * 100 : 0;
                return (
                  <motion.div
                    key={party.id}
                    variants={fadeInUp}
                    className="rounded-2xl p-5"
                    style={{ background: 'var(--surface-container)' }}
                  >
                    {/* Party label */}
                    <div className="flex justify-end mb-1">
                      <span
                        className="label-sm px-2 py-0.5 rounded-full"
                        style={{ color: info.color, background: `${info.color}15` }}
                      >
                        {info.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${info.color}10` }}
                      >
                        <Image
                          src={info.symbol}
                          alt={party.name}
                          width={48}
                          height={48}
                          className="object-contain w-10 h-10"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm" style={{ color: 'var(--on-surface)' }}>
                          {language === 'ta' ? info.candidateTamil : info.candidate}
                        </h4>
                        <p className="text-xs" style={{ color: 'var(--on-surface-variant)' }}>
                          {language === 'ta' ? info.fullNameTamil : info.fullName}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-lg" style={{ color: info.color }}>
                          {pct.toFixed(1)}%
                        </p>
                        <p className="text-xs" style={{ color: 'var(--on-surface-variant)' }}>
                          {party.total_votes.toLocaleString()} {t('admin.votes')}
                        </p>
                      </div>
                      <button
                        onClick={() => handleTogglePartyAnalytics(party.id)}
                        className="p-2 rounded-xl transition-all hover:scale-105"
                        style={{ background: 'var(--surface-variant)' }}
                      >
                        {expandedParty === party.id ? (
                          <ChevronUp size={16} style={{ color: 'var(--primary)' }} />
                        ) : (
                          <PieChart size={16} style={{ color: 'var(--primary)' }} />
                        )}
                      </button>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                        className="h-full rounded-full"
                        style={{ background: info.colorSolid }}
                      />
                    </div>

                    {/* Expanded analytics */}
                    {expandedParty === party.id && partyAnalyticsData[party.id] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4"
                      >
                        <AnalyticsPanel
                          ageGroups={partyAnalyticsData[party.id].ageGroups}
                          genderCounts={partyAnalyticsData[party.id].genderCounts}
                          total={party.total_votes}
                          compact
                        />
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Bottom Navigation Cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-10"
        >
          <motion.div variants={fadeInUp}>
            <Link
              href={isPublic ? '/admin/constituency-results' : '/admin/constituency-results'}
              className="block rounded-2xl p-6 transition-all glow-hover"
              style={{ background: 'var(--surface-container)' }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ background: 'rgba(170, 255, 220, 0.1)' }}
              >
                <Map size={24} style={{ color: 'var(--primary)' }} />
              </div>
              <h3 className="font-semibold text-base mb-1" style={{ color: 'var(--on-surface)' }}>
                {t('admin.constituency_results')}
              </h3>
              <p className="text-sm" style={{ color: 'var(--on-surface-variant)' }}>
                {t('admin.constituency_subtitle')}
              </p>
            </Link>
          </motion.div>

          <motion.div variants={fadeInUp}>
            <Link
              href={isPublic ? '/admin/participants' : '/admin/participants'}
              className="block rounded-2xl p-6 transition-all glow-hover"
              style={{ background: 'var(--surface-container)' }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ background: 'rgba(170, 255, 220, 0.1)' }}
              >
                <Users size={24} style={{ color: 'var(--primary)' }} />
              </div>
              <h3 className="font-semibold text-base mb-1" style={{ color: 'var(--on-surface)' }}>
                {t('admin.participants')}
              </h3>
              <p className="text-sm" style={{ color: 'var(--on-surface-variant)' }}>
                {t('admin.participants_subtitle')}
              </p>
            </Link>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
