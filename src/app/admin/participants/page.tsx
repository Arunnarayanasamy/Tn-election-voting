'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { getParticipants, getAllParticipantsForExport, getAnalytics } from '@/lib/api';
import { fadeInUp, staggerContainer } from '@/lib/animations';
import Header from '@/components/shared/Header';
import { Download, Users, Calendar, UserCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import * as XLSX from 'xlsx';

interface Participant {
  id: string;
  name: string;
  dob: string;
  gender: string;
  voted_at: string;
  constituency: string;
}

export default function ParticipantsPage() {
  const { t, language } = useTranslation();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [analytics, setAnalytics] = useState<{ ageGroups: Record<string, number>; genderCounts: Record<string, number>; total: number } | null>(null);
  const pageSize = 20;

  const fetchData = useCallback(async () => {
    try {
      const [result, analyticsData] = await Promise.all([
        getParticipants(page, pageSize),
        getAnalytics(),
      ]);
      setParticipants(result.data);
      setTotalCount(result.count);
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Failed to fetch participants:', err);
    }
  }, [page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const calculateAge = (dob: string) => {
    const d = new Date(dob);
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age;
  };

  const handleExport = async () => {
    try {
      const allData = await getAllParticipantsForExport();
      const rows = allData.map((p: { name: string; dob: string; gender: string; constituency: string; voted_at: string }, i: number) => ({
        'S.No': i + 1,
        'Name': p.name,
        'Age': calculateAge(p.dob),
        'Gender': p.gender,
        'Constituency': p.constituency,
        'Voted Date': new Date(p.voted_at).toLocaleString('en-IN'),
      }));
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Participants');
      XLSX.writeFile(wb, 'TN_Election_2026_Participants.xlsx');
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);
  const fromItem = (page - 1) * pageSize + 1;
  const toItem = Math.min(page * pageSize, totalCount);

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <Header showBack backHref="/admin" />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
          <div>
            <h1 className="headline-md" style={{ color: 'var(--on-surface)' }}>{t('admin.participants')}</h1>
            <p className="body-md">{t('participants.showing')} {fromItem}-{toItem} {t('participants.of')} {totalCount.toLocaleString()}</p>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold" style={{ background: 'var(--primary)', color: 'var(--on-primary)' }}>
            <Download size={16} />
            {t('admin.download')}
          </motion.button>
        </motion.div>

        {/* Summary Cards */}
        {analytics && (
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <motion.div variants={fadeInUp} className="rounded-xl p-4" style={{ background: 'var(--surface-container)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Users size={16} style={{ color: 'var(--primary)' }} />
                <span className="label-sm" style={{ color: 'var(--on-surface-variant)' }}>{t('participants.total')}</span>
              </div>
              <p className="text-2xl font-bold" style={{ color: 'var(--primary)' }}>{totalCount.toLocaleString()}</p>
            </motion.div>
            <motion.div variants={fadeInUp} className="rounded-xl p-4" style={{ background: 'var(--surface-container)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Calendar size={16} style={{ color: 'var(--tertiary)' }} />
                <span className="label-sm" style={{ color: 'var(--on-surface-variant)' }}>{t('admin.age_dist')}</span>
              </div>
              <div className="space-y-1 text-xs" style={{ color: 'var(--on-surface-variant)' }}>
                <p>{t('age.youth')}: {analytics.ageGroups.youth || 0}</p>
                <p>{t('age.mid')}: {analytics.ageGroups.mid || 0}</p>
                <p>{t('age.mature')}: {analytics.ageGroups.mature || 0}</p>
                <p>{t('age.senior')}: {analytics.ageGroups.senior || 0}</p>
              </div>
            </motion.div>
            <motion.div variants={fadeInUp} className="rounded-xl p-4" style={{ background: 'var(--surface-container)' }}>
              <div className="flex items-center gap-2 mb-2">
                <UserCheck size={16} style={{ color: 'var(--secondary)' }} />
                <span className="label-sm" style={{ color: 'var(--on-surface-variant)' }}>{t('admin.gender_dist')}</span>
              </div>
              <div className="space-y-1 text-xs" style={{ color: 'var(--on-surface-variant)' }}>
                <p>{t('gender.male')}: {analytics.genderCounts.male || 0}</p>
                <p>{t('gender.female')}: {analytics.genderCounts.female || 0}</p>
                <p>{t('gender.other')}: {analytics.genderCounts.other || 0}</p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Table */}
        <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface-container)' }}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'var(--surface-container-high)' }}>
                  <th className="px-4 py-3 text-left label-sm" style={{ color: 'var(--on-surface-variant)' }}>#</th>
                  <th className="px-4 py-3 text-left label-sm" style={{ color: 'var(--on-surface-variant)' }}>{t('participants.name')}</th>
                  <th className="px-4 py-3 text-left label-sm" style={{ color: 'var(--on-surface-variant)' }}>{t('participants.age')}</th>
                  <th className="px-4 py-3 text-left label-sm" style={{ color: 'var(--on-surface-variant)' }}>{t('participants.gender')}</th>
                  <th className="px-4 py-3 text-left label-sm" style={{ color: 'var(--on-surface-variant)' }}>{t('participants.voted_date')}</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p, i) => (
                  <tr key={p.id} className="transition-colors" style={{ borderTop: '1px solid var(--surface-variant)' }}>
                    <td className="px-4 py-3" style={{ color: 'var(--on-surface-variant)' }}>{fromItem + i}</td>
                    <td className="px-4 py-3 font-medium" style={{ color: 'var(--on-surface)' }}>{p.name}</td>
                    <td className="px-4 py-3" style={{ color: 'var(--on-surface-variant)' }}>{calculateAge(p.dob)}</td>
                    <td className="px-4 py-3" style={{ color: 'var(--on-surface-variant)' }}>
                      {language === 'ta' ? (p.gender === 'male' ? 'ஆண்' : p.gender === 'female' ? 'பெண்' : 'மற்றவை') : p.gender}
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--on-surface-variant)' }}>
                      {p.voted_at ? new Date(p.voted_at).toLocaleString(language === 'ta' ? 'ta-IN' : 'en-IN') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3" style={{ background: 'var(--surface-container-high)' }}>
            <p className="text-xs" style={{ color: 'var(--on-surface-variant)' }}>
              {fromItem}-{toItem} / {totalCount}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="p-1.5 rounded-lg disabled:opacity-30" style={{ background: 'var(--surface-variant)' }}>
                <ChevronLeft size={16} style={{ color: 'var(--on-surface)' }} />
              </button>
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg disabled:opacity-30" style={{ background: 'var(--surface-variant)' }}>
                <ChevronRight size={16} style={{ color: 'var(--on-surface)' }} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
