import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, BookOpen } from 'lucide-react';
import { RESOURCES } from '../data/portfolioData';

export const ResourcesPage: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-200 px-4 pt-24 pb-16 z-20"
    >
      <div className="mb-8">
        <p className="font-geist-mono text-xs uppercase tracking-widest text-neutral-500 mb-2">
          Study Notes
        </p>
        <h1 className="font-instrument text-4xl sm:text-5xl text-[#BBD0F4] dark:text-black">
          Resources &amp; Short Notes
        </h1>
        <p className="font-inter text-sm text-neutral-400 dark:text-neutral-600 mt-2 max-w-xl">
          My personal Notion revision notes for core Computer Science subjects and frontend engineering.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {RESOURCES.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block p-5 rounded-xl border border-dashed border-[#272727] dark:border-neutral-300 bg-neutral-950/70 dark:bg-neutral-50/80 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-neutral-900 dark:bg-neutral-200 border border-[#272727] dark:border-neutral-300 text-neutral-300 dark:text-neutral-700 mt-0.5">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-inter text-base sm:text-lg font-semibold text-neutral-100 dark:text-neutral-900 group-hover:underline">
                      {item.title}
                    </h2>
                    <span className="font-geist-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-900 dark:bg-neutral-200 text-neutral-300 dark:text-neutral-700 border border-[#272727] dark:border-neutral-300">
                      {item.tag}
                    </span>
                  </div>
                  <p className="font-geist-mono text-xs text-neutral-500 mt-0.5">
                    {item.subject}
                  </p>
                  <p className="font-inter text-xs sm:text-sm text-neutral-400 dark:text-neutral-600 mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-neutral-500 group-hover:text-neutral-100 dark:group-hover:text-neutral-900 shrink-0 mt-1 transition-colors" />
            </div>
          </a>
        ))}
      </div>
    </motion.div>
  );
};
