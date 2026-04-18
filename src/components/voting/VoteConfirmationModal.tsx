'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { modalOverlay, modalContent } from '@/lib/animations';
import { CheckCircle, Share2 } from 'lucide-react';

interface VoteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  isSecondVote: boolean;
}

export default function VoteConfirmationModal({ isOpen, onClose, isSecondVote }: VoteConfirmationModalProps) {
  const { t, language } = useTranslation();

  const handleShare = async () => {
    const text = language === 'ta'
      ? 'நான் தமிழ்நாடு 2026 டிஜிட்டல் வாக்குச்சீட்டு கருத்துக் கணிப்பில் வாக்களித்தேன்! நீங்களும் வாக்களியுங்கள்!'
      : 'I voted in the Tamil Nadu 2026 Digital Ballot Opinion Poll! Cast your vote too!';

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'TN Election 2026 Opinion Poll',
          text,
          url: window.location.origin,
        });
      } catch {}
    } else {
      navigator.clipboard.writeText(`${text}\n${window.location.origin}`);
    }
  };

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
          onClick={onClose}
        >
          <motion.div
            variants={modalContent}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="w-full max-w-md rounded-2xl p-6 sm:p-8 text-center"
            style={{ background: 'var(--surface-container-high)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Success Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.2 }}
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5"
              style={{ background: 'rgba(170, 255, 220, 0.15)' }}
            >
              <CheckCircle size={40} style={{ color: 'var(--primary)' }} />
            </motion.div>

            <h2 className="headline-md mb-3" style={{ color: 'var(--primary)' }}>
              {t('vote.success.title')}
            </h2>

            <p className="body-md mb-2">
              {isSecondVote ? t('vote.success.second') : t('vote.success.first')}
            </p>

            <p className="body-md mb-2">{t('vote.success.thanks')}</p>
            <p className="body-md mb-6" style={{ color: 'var(--primary)' }}>
              {t('vote.success.result')}
            </p>

            <div className="flex gap-3 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleShare}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold"
                style={{ background: 'var(--primary)', color: 'var(--on-primary)' }}
              >
                <Share2 size={16} />
                {language === 'ta' ? 'பகிர்' : 'Share'}
              </motion.button>

              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-full text-sm font-semibold"
                style={{ background: 'var(--surface-variant)', color: 'var(--on-surface)' }}
              >
                {language === 'ta' ? 'மூடு' : 'Close'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
