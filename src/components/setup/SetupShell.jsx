import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { Image } from '@/components/ui/image';

const LOGO = 'https://media.base44.com/images/public/6ab5dcbfe866793c518dcd76/698c2878e_ChatGPTImageSep27202612_02_39PM.png';

export default function SetupShell({ step, total, title, subtitle, onBack, children }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-lg flex-col px-5 pb-10 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
        <div className="flex items-center gap-3">
          {onBack ? (
            <button onClick={onBack} className="grid h-9 w-9 place-items-center rounded-full bg-white/5 hover:bg-white/10" aria-label="Back">
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : (
            <Image src={LOGO} alt="NORA" className="h-9 w-9 rounded-xl" />
          )}
          <div className="flex flex-1 gap-1.5">
            {Array.from({ length: total }).map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-primary' : 'bg-white/10'}`} />
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="flex flex-1 flex-col">
            <div className="mb-8 mt-10">
              <div className="eyebrow text-primary">Step {step + 1} of {total}</div>
              <h1 className="mt-2 font-display text-4xl font-black leading-[1.05] tracking-tight">{title}</h1>
              {subtitle && <p className="mt-3 text-[15px] text-muted-foreground">{subtitle}</p>}
            </div>
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}