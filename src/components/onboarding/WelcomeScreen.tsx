import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { useConnecta } from '../../context/ConnectaContext';
import { ASSETS } from '../../data/mockSeed';
import { BrandLogo } from '../common/BrandLogo';

export function WelcomeScreen() {
  const { setScreen, enterDemoSession, resolvedTheme, setThemeMode } = useConnecta();
  const [imgError, setImgError] = useState(false);

  const toggleQuickTheme = () => {
    setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="min-h-dvh w-full bg-[#F8FAFC] dark:bg-[#111827] flex flex-col">
      {/* Minimal clean header */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
        <BrandLogo size="md" />
        <button
          type="button"
          onClick={toggleQuickTheme}
          aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-5 h-5" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
        </button>
      </header>

      {/* Main split welcome area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-6 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Illustration panel */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 order-1 lg:order-2"
        >
          <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-white dark:bg-[#182234] border border-slate-200/80 dark:border-[#273449] shadow-sm">
            {!imgError ? (
              <img
                src={ASSETS.welcomeHero}
                alt="Editorial illustration showing two people having a calm personal conversation"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover dark:brightness-95"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#E6F6F5] to-slate-100 dark:from-[#16A6A1]/15 dark:to-slate-900 p-8 text-center">
                <BrandLogo size="xl" showWordmark={false} />
                <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Direct one-to-one messaging built for calm conversations.
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Copy & Primary CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 order-2 lg:order-1 flex flex-col items-start"
        >
          <p className="text-sm font-semibold text-[#0E7471] dark:text-[#5EEAD4] tracking-tight">
            Connect. Communicate. Collaborate.
          </p>

          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.12] tracking-[-0.03em] text-slate-900 dark:text-slate-50">
            Personal messaging, free from the noise.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-md">
            Stay close with the people who matter through calm one-to-one chats,
            24-hour status updates, and crystal-clear audio and video calls — all
            connected by your unique CONNECTA ID.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>Direct 1:1 chats</span>
            <span aria-hidden="true">·</span>
            <span>24-hour updates</span>
            <span aria-hidden="true">·</span>
            <span>Audio & video calls</span>
          </div>

          <div className="mt-8 w-full max-w-sm flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setScreen('register')}
              className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-[#16A6A1] hover:bg-[#128E8A] active:scale-[0.99] text-white font-semibold text-sm transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Account
            </button>

            <button
              type="button"
              onClick={() => setScreen('login')}
              className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-white dark:bg-[#182234] hover:bg-slate-100 dark:hover:bg-[#1F2B3F] active:scale-[0.99] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#273449] font-semibold text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={enterDemoSession}
              className="mt-1 min-h-[44px] px-4 py-2 inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-medium text-[#0E7471] dark:text-[#5EEAD4] hover:bg-[#16A6A1]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore with Demo Account
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </main>

      {/* Honest prototype disclaimer footer */}
      <footer className="w-full max-w-6xl mx-auto px-6 py-5 text-center lg:text-left">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Interactive frontend prototype using local browser sample data · Not connected to a live messaging backend.
        </p>
      </footer>
    </div>
  );
}
