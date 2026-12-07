import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import { BrandLogo } from '../common/BrandLogo';

export function SplashScreen() {
  const { setScreen, enterDemoSession } = useConnecta();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setScreen('welcome');
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [setScreen]);

  return (
    <div className="relative min-h-dvh w-full flex flex-col items-center justify-between px-6 py-10 bg-[#F8FAFC] dark:bg-[#111827] overflow-hidden">
      {/* Subtle radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(22,166,161,0.11),transparent_58%)] dark:bg-[radial-gradient(circle_at_50%_42%,rgba(22,166,161,0.16),transparent_58%)]"
      />

      <div className="h-10" />

      {/* Center brand launch reveal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center"
      >
        <motion.div
          initial={{ scale: 0.86, rotate: -6 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 rounded-[26px] shadow-[0_20px_50px_-16px_rgba(22,166,161,0.45)]"
        >
          <BrandLogo size="xl" showWordmark={false} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl sm:text-5xl font-bold tracking-[-0.035em] text-slate-900 dark:text-slate-50"
        >
          CONNECTA
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.45 }}
          className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300 tracking-tight"
        >
          Connect. Communicate. Collaborate.
        </motion.p>

        {/* Minimal animated launch progress bar */}
        <div className="mt-10 w-40 h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full origin-left bg-[#16A6A1] rounded-full"
          />
        </div>
      </motion.div>

      {/* Bottom quick actions (one-tap demo skip or continue immediately) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35, duration: 0.4 }}
        className="relative z-10 flex items-center gap-4 text-sm"
      >
        <button
          type="button"
          onClick={() => setScreen('welcome')}
          className="min-h-[44px] px-4 py-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Continue
        </button>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
          ·
        </span>
        <button
          type="button"
          onClick={enterDemoSession}
          className="min-h-[44px] px-4 py-2 inline-flex items-center gap-1.5 text-[#0E7471] dark:text-[#5EEAD4] hover:underline font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Try Demo Account
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
}
