'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { Lock, Unlock, Info, X } from 'lucide-react';
import { scaleIn, modalOverlay, modalContent } from '@/lib/animations';

interface PartyCardProps {
  party: {
    id: number;
    name: string;
    fullName: string;
    fullNameTamil: string;
    candidate: string;
    candidateTamil: string;
    symbol: string;
    color: string;
    colorRGBA: string;
    colorSolid: string;
    allianceName: string;
    allianceNameTamil: string;
    allianceDetails: string[];
    allianceDetailsTamil: string[];
    allianceCount: number;
    allianceNote: string;
    allianceNoteTamil: string;
  };
  isSelected: boolean;
  percentage: number;
  totalVotes: number;
  onVote: (partyId: number) => void;
  disabled: boolean;
}

export default function PartyCard({
  party,
  isSelected,
  percentage,
  totalVotes,
  onVote,
  disabled,
}: PartyCardProps) {
  const { t, language } = useTranslation();
  const [showInfo, setShowInfo] = useState(false);

  const cardClass = `party-card-${party.name.toLowerCase()}`;

  return (
    <>
      <motion.div
        variants={scaleIn}
        initial="hidden"
        animate="visible"
        whileHover={disabled ? {} : { scale: 1.01 }}
        className={`relative rounded-2xl p-5 sm:p-6 transition-all duration-500 glow-hover ${cardClass}`}
        style={{
          border: isSelected ? `2px solid ${party.color}` : '2px solid transparent',
          boxShadow: isSelected ? `0 0 30px ${party.colorRGBA}` : 'none',
        }}
      >
        {/* Party Label */}
        <div
          className="absolute top-3 right-3 label-sm px-2 py-0.5 rounded-full"
          style={{ color: party.color, background: `${party.color}15` }}
        >
          {party.name}
        </div>

        <div className="flex items-start gap-4">
          {/* Party Symbol */}
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden"
            style={{ background: `${party.color}10` }}
          >
            <Image
              src={party.symbol}
              alt={party.name}
              width={64}
              height={64}
              className="object-contain w-14 h-14 sm:w-16 sm:h-16"
            />
          </div>

          {/* Party Info */}
          <div className="flex-1 min-w-0">
            <h3
              className="font-semibold text-base sm:text-lg mb-0.5"
              style={{ color: 'var(--on-surface)', fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {language === 'ta' ? party.candidateTamil : party.candidate}
            </h3>
            <p className="text-xs sm:text-sm mb-3" style={{ color: 'var(--on-surface-variant)' }}>
              {language === 'ta' ? party.fullNameTamil : party.fullName}
            </p>

            {/* Progress Bar */}
            <div className="relative w-full h-6 rounded-full overflow-hidden mb-3" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
                className="h-full rounded-full flex items-center justify-end pr-2"
                style={{ background: party.colorSolid }}
              >
                {percentage > 8 && (
                  <span className="text-[10px] font-bold" style={{ color: '#000' }}>
                    {percentage.toFixed(1)}%
                  </span>
                )}
              </motion.div>
              {percentage <= 8 && percentage > 0 && (
                <span
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold"
                  style={{ color: 'var(--on-surface-variant)' }}
                >
                  {percentage.toFixed(1)}%
                </span>
              )}
            </div>

            {/* Bottom row */}
            <div className="flex items-center justify-between">
              <span className="text-xs" style={{ color: 'var(--on-surface-variant)' }}>
                {totalVotes.toLocaleString()} {t('admin.votes')}
              </span>

              <div className="flex items-center gap-2">
                {/* Info Icon */}
                {party.name !== 'NOTA' && (
                  <button
                    onClick={() => setShowInfo(true)}
                    className="p-1.5 rounded-full transition-all hover:scale-110"
                    style={{ background: 'var(--surface-variant)' }}
                  >
                    <Info size={14} style={{ color: 'var(--on-surface-variant)' }} />
                  </button>
                )}

                {/* Vote Button */}
                <motion.button
                  whileHover={disabled ? {} : { scale: 1.05 }}
                  whileTap={disabled ? {} : { scale: 0.95 }}
                  onClick={() => !disabled && onVote(party.id)}
                  disabled={disabled}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-500"
                  style={{
                    background: isSelected ? party.colorSolid : 'var(--surface-variant)',
                    color: isSelected ? '#000' : 'var(--on-surface)',
                    opacity: disabled && !isSelected ? 0.5 : 1,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                  }}
                >
                  <motion.div
                    animate={isSelected ? { rotate: [0, -10, 10, -5, 0] } : { rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    {isSelected ? <Lock size={14} /> : <Unlock size={14} />}
                  </motion.div>
                  {isSelected ? t('vote.voted') : t('vote.button')}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Alliance Info Popup */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            variants={modalOverlay}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)' }}
            onClick={() => setShowInfo(false)}
          >
            <motion.div
              variants={modalContent}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-full max-w-md rounded-2xl p-6 max-h-[80vh] overflow-y-auto"
              style={{ background: 'var(--surface-container-high)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Image src={party.symbol} alt={party.name} width={32} height={32} className="object-contain" />
                  <div>
                    <h3 className="font-semibold" style={{ color: party.color }}>
                      {party.name}
                    </h3>
                    <p className="text-xs" style={{ color: 'var(--on-surface-variant)' }}>
                      {language === 'ta' ? party.allianceNameTamil : party.allianceName}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowInfo(false)} className="p-1 rounded-full hover:opacity-70">
                  <X size={18} style={{ color: 'var(--on-surface-variant)' }} />
                </button>
              </div>

              {party.allianceCount > 0 && (
                <p className="text-sm mb-3" style={{ color: 'var(--on-surface-variant)' }}>
                  {language === 'ta' ? party.allianceNoteTamil : party.allianceNote}
                </p>
              )}

              {(language === 'ta' ? party.allianceDetailsTamil : party.allianceDetails).length > 0 && (
                <div className="space-y-1.5">
                  {(language === 'ta' ? party.allianceDetailsTamil : party.allianceDetails).map((ally, i) => (
                    <div
                      key={i}
                      className="px-3 py-2 rounded-lg text-sm"
                      style={{ background: 'var(--surface-variant)', color: 'var(--on-surface)' }}
                    >
                      {ally}
                    </div>
                  ))}
                </div>
              )}

              {party.allianceDetails.length === 0 && (
                <p className="text-sm italic" style={{ color: 'var(--on-surface-variant)' }}>
                  {language === 'ta' ? party.allianceNoteTamil : party.allianceNote}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
