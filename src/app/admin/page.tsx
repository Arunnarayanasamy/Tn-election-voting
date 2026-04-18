'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/lib/i18n';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { Lock, ShieldCheck } from 'lucide-react';
import { fadeInUp } from '@/lib/animations';
import Header from '@/components/shared/Header';

const ADMIN_PASSCODE = process.env.NEXT_PUBLIC_ADMIN_PASSCODE || '6332';

export default function AdminPage() {
  const { t, language } = useTranslation();
  const [passcode, setPasscode] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === ADMIN_PASSCODE) {
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setPasscode('');
    }
  };

  const handleDigitClick = (digit: string) => {
    if (passcode.length < 4) {
      const newPasscode = passcode + digit;
      setPasscode(newPasscode);
      setError(false);
      if (newPasscode.length === 4) {
        if (newPasscode === ADMIN_PASSCODE) {
          setIsAuthenticated(true);
        } else {
          setError(true);
          setTimeout(() => setPasscode(''), 500);
        }
      }
    }
  };

  const handleDelete = () => {
    setPasscode((prev) => prev.slice(0, -1));
    setError(false);
  };

  if (isAuthenticated) {
    return <AdminDashboard />;
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <Header />
      <div className="flex items-center justify-center p-4" style={{ minHeight: 'calc(100vh - 80px)' }}>
        <motion.div
          variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="w-full max-w-sm rounded-lg p-8 text-center"
        style={{ background: 'var(--surface-container)' }}
      >
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
          style={{ background: 'rgba(170, 255, 220, 0.1)' }}
        >
          <ShieldCheck size={28} style={{ color: 'var(--primary)' }} />
        </div>

        <h2 className="headline-md mb-2" style={{ color: 'var(--on-surface)' }}>
          {t('admin.passcode')}
        </h2>
        <p className="body-md mb-6">
          {language === 'ta' ? '4 இலக்க கடவுக்குறியீட்டை உள்ளிடவும்' : 'Enter 4-digit passcode'}
        </p>

        {/* Dots */}
        <div className="flex justify-center gap-3 mb-6">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              animate={{
                scale: passcode.length > i ? 1.2 : 1,
                background: error
                  ? 'var(--error)'
                  : passcode.length > i
                  ? 'var(--primary)'
                  : 'var(--surface-variant)',
              }}
              className="w-4 h-4 rounded-full transition-all"
            />
          ))}
        </div>

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '←'].map((digit) => {
            if (digit === '') return <div key="empty" />;
            return (
              <motion.button
                key={digit}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => (digit === '←' ? handleDelete() : handleDigitClick(digit))}
                className="h-14 rounded-lg text-lg font-semibold transition-all"
                style={{
                  background: 'var(--surface-variant)',
                  color: 'var(--on-surface)',
                }}
              >
                {digit}
              </motion.button>
            );
          })}
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs font-medium"
            style={{ color: 'var(--error)' }}
          >
            {language === 'ta' ? 'தவறான கடவுக்குறியீடு' : 'Incorrect passcode'}
          </motion.p>
        )}
      </motion.div>
      </div>
    </div>
  );
}
