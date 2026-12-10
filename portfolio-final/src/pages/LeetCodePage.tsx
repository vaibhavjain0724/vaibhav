import React from 'react';
import { motion } from 'framer-motion';
import { LeetCodeActivity } from '../components/LeetCodeActivity';

export const LeetCodePage: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-200 px-4 pt-24 pb-16 z-20"
    >
      <div className="mb-8">
        <p className="font-geist-mono text-xs uppercase tracking-widest text-neutral-500 mb-2">
          Problem Solving
        </p>
        <h1 className="font-instrument text-4xl sm:text-5xl text-[#BBD0F4] dark:text-black">
          LeetCode &amp; DSA
        </h1>
        <p className="font-inter text-sm text-neutral-400 dark:text-neutral-600 mt-2 max-w-xl">
          Solved 800+ problems across LeetCode, Codeforces, and GeeksforGeeks with a focus on Data Structures, Algorithms, and Competitive Programming.
        </p>
      </div>

      <LeetCodeActivity />
    </motion.div>
  );
};
