'use client';

import { useTranslation } from '@/lib/i18n';
import { useTheme } from 'next-themes';
import { Moon, Sun, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface HeaderProps {
  showBack?: boolean;
  backHref?: string;
}

export default function Header({ showBack = false, backHref = '/admin' }: HeaderProps) {
  const { t, toggleLanguage } = useTranslation();
  const { theme, setTheme } = useTheme();

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 w-full"
      style={{
        background: 'rgba(var(--surface-container-low-rgb, 19, 19, 20), 0.8)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showBack && (
            <Link
              href={backHref}
              className="flex items-center gap-2 text-sm transition-colors hover:opacity-80"
              style={{ color: 'var(--primary)' }}
            >
              <ArrowLeft size={18} />
              <span>{t('admin.back')}</span>
            </Link>
          )}
          {!showBack && (
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full pulse-indicator"
                style={{ background: 'var(--primary-container)' }}
              />
              <span className="label-sm" style={{ color: 'var(--primary)' }}>
                LIVE
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 hover:scale-105"
            style={{
              background: 'var(--surface-variant)',
              color: 'var(--on-surface)',
            }}
          >
            {t('lang.toggle')}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-full transition-all duration-300 hover:scale-105"
            style={{ background: 'var(--surface-variant)' }}
          >
            {theme === 'dark' ? (
              <Sun size={16} style={{ color: 'var(--on-surface)' }} />
            ) : (
              <Moon size={16} style={{ color: 'var(--on-surface)' }} />
            )}
          </button>
        </div>
      </div>
    </motion.header>
  );
}
