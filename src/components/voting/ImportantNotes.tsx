'use client';

import { motion } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { fadeInUp, staggerContainer } from '@/lib/animations';
import { CheckCircle, AlertCircle } from 'lucide-react';

export default function ImportantNotes() {
  const { t } = useTranslation();

  const notes = [
    { titleKey: 'notes.limit.title', descKey: 'notes.limit.desc', icon: CheckCircle },
    { titleKey: 'notes.deadline.title', descKey: 'notes.deadline.desc', icon: CheckCircle },
    { titleKey: 'notes.result.title', descKey: 'notes.result.desc', icon: CheckCircle },
    { titleKey: 'notes.integrity.title', descKey: 'notes.integrity.desc', icon: CheckCircle },
    { titleKey: 'notes.independent.title', descKey: 'notes.independent.desc', icon: CheckCircle },
    { titleKey: 'notes.disclaimer.title', descKey: 'notes.disclaimer.desc', icon: AlertCircle },
  ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="w-full max-w-4xl mx-auto mt-12"
    >
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle size={18} style={{ color: 'var(--secondary)' }} />
        <h3 className="title-sm font-semibold" style={{ color: 'var(--secondary)' }}>
          {t('notes.title')}
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {notes.map((note) => {
          const Icon = note.icon;
          return (
            <motion.div
              key={note.titleKey}
              variants={fadeInUp}
              className="rounded-lg p-4"
              style={{ background: 'var(--surface-container)' }}
            >
              <div className="flex items-start gap-3">
                <Icon size={16} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--primary)' }} />
                <div>
                  <h4 className="text-sm font-semibold mb-1" style={{ color: 'var(--on-surface)' }}>
                    {t(note.titleKey)}
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--on-surface-variant)' }}>
                    {t(note.descKey)}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
