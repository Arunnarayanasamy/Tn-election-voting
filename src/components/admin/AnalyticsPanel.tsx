'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { fadeInUp } from '@/lib/animations';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

interface AnalyticsPanelProps {
  ageGroups: Record<string, number>;
  genderCounts: Record<string, number>;
  total: number;
  titleAge?: string;
  titleGender?: string;
  compact?: boolean;
}

const AGE_COLORS = ['#00fdc1', '#a68cff', '#ff7350', '#ffffe0'];
const GENDER_COLORS = ['#87CEEB', '#ff7350', '#a68cff'];

export default function AnalyticsPanel({
  ageGroups,
  genderCounts,
  total,
  titleAge,
  titleGender,
  compact = false,
}: AnalyticsPanelProps) {
  const { t } = useTranslation();

  const ageData = useMemo(() => [
    { name: t('age.youth'), value: ageGroups.youth || 0 },
    { name: t('age.mid'), value: ageGroups.mid || 0 },
    { name: t('age.mature'), value: ageGroups.mature || 0 },
    { name: t('age.senior'), value: ageGroups.senior || 0 },
  ], [ageGroups, t]);

  const genderData = useMemo(() => [
    { name: t('gender.male'), value: genderCounts.male || 0 },
    { name: t('gender.female'), value: genderCounts.female || 0 },
    { name: t('gender.other'), value: genderCounts.other || 0 },
  ], [genderCounts, t]);

  const chartHeight = compact ? 180 : 250;

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}
    >
      {/* Age Distribution - Donut Chart */}
      <div
        className="rounded-xl p-4"
        style={{ background: compact ? 'var(--surface-variant)' : 'var(--surface-container)' }}
      >
        <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--on-surface)' }}>
          {titleAge || t('admin.age_dist')}
        </h4>
        <ResponsiveContainer width="100%" height={chartHeight}>
          <PieChart>
            <Pie
              data={ageData}
              cx="50%"
              cy="50%"
              innerRadius={compact ? 35 : 50}
              outerRadius={compact ? 65 : 85}
              paddingAngle={3}
              dataKey="value"
              animationBegin={0}
              animationDuration={1200}
            >
              {ageData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={AGE_COLORS[index]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'var(--surface-container-high)',
                border: 'none',
                borderRadius: '8px',
                fontSize: '12px',
                color: 'var(--on-surface)',
              }}
              formatter={(value: unknown) => [
                `${value} (${total > 0 ? ((Number(value) / total) * 100).toFixed(1) : 0}%)`,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
        {/* Legend */}
        <div className="grid grid-cols-2 gap-1.5 mt-2">
          {ageData.map((item, i) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: AGE_COLORS[i] }} />
              <span className="text-[10px]" style={{ color: 'var(--on-surface-variant)' }}>
                {item.name}: {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Gender Distribution - Horizontal Bar */}
      <div
        className="rounded-xl p-4"
        style={{ background: compact ? 'var(--surface-variant)' : 'var(--surface-container)' }}
      >
        <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--on-surface)' }}>
          {titleGender || t('admin.gender_dist')}
        </h4>
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart data={genderData} layout="vertical" margin={{ left: 10, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--on-surface-variant)' }} />
            <YAxis
              dataKey="name"
              type="category"
              tick={{ fontSize: 11, fill: 'var(--on-surface-variant)' }}
              width={compact ? 50 : 60}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--surface-container-high)',
                border: 'none',
                borderRadius: '8px',
                fontSize: '12px',
                color: 'var(--on-surface)',
              }}
              formatter={(value: unknown) => [
                `${value} (${total > 0 ? ((Number(value) / total) * 100).toFixed(1) : 0}%)`,
              ]}
            />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} animationDuration={1200}>
              {genderData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={GENDER_COLORS[index]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        {/* Legend */}
        <div className="flex gap-4 justify-center mt-2">
          {genderData.map((item, i) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: GENDER_COLORS[i] }} />
              <span className="text-[10px]" style={{ color: 'var(--on-surface-variant)' }}>
                {item.name}: {item.value} ({total > 0 ? ((item.value / total) * 100).toFixed(1) : 0}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
