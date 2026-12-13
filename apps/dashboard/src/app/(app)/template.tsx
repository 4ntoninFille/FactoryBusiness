'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';

/** Apparition de page : fondu de 150 ms. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
