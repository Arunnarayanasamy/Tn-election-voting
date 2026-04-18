'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import { CONSTITUENCIES, GENDER_OPTIONS } from '@/lib/constants';
import { fadeInUp, scaleIn, modalOverlay, modalContent } from '@/lib/animations';
import { Calendar, User, MapPin, AlertTriangle, Search } from 'lucide-react';

interface VoterRegistryFormProps {
  onSubmit: (data: { name: string; dob: string; gender: string; constituency: string }) => void;
}

export default function VoterRegistryForm({ onSubmit }: VoterRegistryFormProps) {
  const { t, language } = useTranslation();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [constituency, setConstituency] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [ageError, setAgeError] = useState(false);
  const [showIneligiblePopup, setShowIneligiblePopup] = useState(false);

  const filteredConstituencies = useMemo(() => {
    if (!searchQuery) return CONSTITUENCIES;
    return CONSTITUENCIES.filter((c) =>
      c.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const calculateAge = (dateStr: string) => {
    const dob = new Date(dateStr);
    const now = new Date();
    let age = now.getFullYear() - dob.getFullYear();
    const monthDiff = now.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  };

  const handleDobChange = (value: string) => {
    setDob(value);
    if (value) {
      const age = calculateAge(value);
      setAgeError(age < 18);
    } else {
      setAgeError(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !dob || !gender || !constituency) return;

    if (ageError) {
      setShowIneligiblePopup(true);
      return;
    }

    onSubmit({ name, dob, gender, constituency });
  };

  return (
    <>
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="w-full max-w-lg mx-auto"
      >
        <div
          className="rounded-2xl p-6 sm:p-8"
          style={{ background: 'var(--surface-container)' }}
        >
          <div className="flex items-center gap-3 mb-2">
            <User size={20} style={{ color: 'var(--primary)' }} />
            <h2 className="headline-md" style={{ color: 'var(--on-surface)' }}>
              {t('form.title')}
            </h2>
          </div>
          <p className="body-md mb-6">{t('form.subtitle')}</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="label-sm block mb-2" style={{ color: 'var(--on-surface-variant)' }}>
                {t('form.name')}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={language === 'ta' ? 'உங்கள் பெயர்' : 'Enter your full name'}
                className="w-full"
                required
              />
            </div>

            {/* Date of Birth */}
            <div>
              <label className="label-sm block mb-2" style={{ color: 'var(--on-surface-variant)' }}>
                {t('form.dob')}
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => handleDobChange(e.target.value)}
                  className="w-full"
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
                <Calendar
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--on-surface-variant)' }}
                />
              </div>
              {ageError && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-1.5 mt-2 text-xs font-medium"
                  style={{ color: 'var(--error)' }}
                >
                  <AlertTriangle size={14} />
                  {t('form.age.error')}
                </motion.p>
              )}
            </div>

            {/* Gender */}
            <div>
              <label className="label-sm block mb-2" style={{ color: 'var(--on-surface-variant)' }}>
                {t('form.gender')}
              </label>
              <div className="flex gap-3">
                {GENDER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setGender(opt.value)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-300"
                    style={{
                      background: gender === opt.value ? 'var(--primary)' : 'var(--surface-container-lowest)',
                      color: gender === opt.value ? 'var(--on-primary)' : 'var(--on-surface-variant)',
                    }}
                  >
                    {language === 'ta' ? opt.labelTa : opt.labelEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Constituency */}
            <div className="relative">
              <label className="label-sm block mb-2" style={{ color: 'var(--on-surface-variant)' }}>
                <MapPin size={12} className="inline mr-1" />
                {t('form.constituency')}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={constituency || searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setConstituency('');
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  placeholder={language === 'ta' ? 'தொகுதியை தேடுங்கள்...' : 'Search constituency...'}
                  className="w-full"
                  required
                />
                <Search
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--on-surface-variant)' }}
                />
              </div>

              <AnimatePresence>
                {showDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto rounded-xl"
                    style={{
                      background: 'var(--surface-container-high)',
                      boxShadow: '0 12px 32px -4px rgba(0,0,0,0.3)',
                    }}
                  >
                    {filteredConstituencies.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setConstituency(c);
                          setSearchQuery('');
                          setShowDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm transition-colors hover:opacity-80"
                        style={{
                          color: 'var(--on-surface)',
                          background: constituency === c ? 'var(--surface-variant)' : 'transparent',
                        }}
                      >
                        {c}
                      </button>
                    ))}
                    {filteredConstituencies.length === 0 && (
                      <div className="px-4 py-3 text-sm" style={{ color: 'var(--on-surface-variant)' }}>
                        {language === 'ta' ? 'தொகுதி கிடைக்கவில்லை' : 'No constituency found'}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Submit */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-300"
              style={{
                background: ageError ? 'var(--surface-variant)' : 'var(--primary)',
                color: ageError ? 'var(--on-surface-variant)' : 'var(--on-primary)',
                cursor: ageError ? 'not-allowed' : 'pointer',
              }}
              disabled={ageError}
            >
              {t('form.submit')}
            </motion.button>
          </form>
        </div>
      </motion.div>

      {/* Ineligible Popup */}
      <AnimatePresence>
        {showIneligiblePopup && (
          <motion.div
            variants={modalOverlay}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)' }}
            onClick={() => setShowIneligiblePopup(false)}
          >
            <motion.div
              variants={modalContent}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-full max-w-sm rounded-2xl p-6 text-center"
              style={{ background: 'var(--surface-container-high)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: 'rgba(255, 113, 108, 0.15)' }}
              >
                <AlertTriangle size={28} style={{ color: 'var(--error)' }} />
              </div>
              <h3 className="headline-md mb-3" style={{ color: 'var(--error)' }}>
                {language === 'ta' ? 'தகுதியற்றது' : 'Not Eligible'}
              </h3>
              <p className="body-md mb-5">{t('form.age.popup')}</p>
              <button
                onClick={() => setShowIneligiblePopup(false)}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: 'var(--surface-variant)', color: 'var(--on-surface)' }}
              >
                {language === 'ta' ? 'சரி' : 'OK'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
