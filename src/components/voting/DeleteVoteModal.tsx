'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { modalOverlay, modalContent } from '@/lib/animations';
import { Trash2, AlertTriangle } from 'lucide-react';

interface DeleteVoteModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteVoteModal({ isOpen, onConfirm, onCancel }: DeleteVoteModalProps) {
  const { t } = useTranslation();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={modalOverlay}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)' }}
        >
          <motion.div
            variants={modalContent}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="w-full max-w-sm rounded-2xl p-6 text-center"
            style={{ background: 'var(--surface-container-high)' }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: 'rgba(255, 113, 108, 0.15)' }}
            >
              <AlertTriangle size={28} style={{ color: 'var(--error)' }} />
            </div>

            <p className="body-md mb-6">{t('vote.delete.confirm')}</p>

            <div className="flex gap-3 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onConfirm}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold"
                style={{ background: 'var(--error)', color: '#fff' }}
              >
                <Trash2 size={14} />
                {t('vote.delete.yes')}
              </motion.button>

              <button
                onClick={onCancel}
                className="px-5 py-2.5 rounded-full text-sm font-semibold"
                style={{ background: 'var(--surface-variant)', color: 'var(--on-surface)' }}
              >
                {t('vote.delete.no')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
