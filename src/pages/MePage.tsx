import React from 'react';
import { motion } from 'framer-motion';

export const MePage: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-200 px-4 pt-24 pb-16 z-20"
    >
      <div className="mb-8">
        <p className="font-geist-mono text-xs uppercase tracking-widest text-neutral-500 mb-2">
          Beyond Code
        </p>
        <h1 className="font-instrument text-4xl sm:text-5xl text-[#BBD0F4] dark:text-black">
          Connect to Talk
        </h1>
      </div>

      <div className="w-full rounded-xl border border-dashed border-[#272727] dark:border-neutral-300 bg-neutral-950/60 dark:bg-neutral-50/70 p-5 sm:p-7 flex flex-col sm:flex-row gap-6 items-center">
        <div className="w-44 h-56 sm:w-52 sm:h-64 shrink-0 rounded-lg overflow-hidden border border-[#272727] dark:border-neutral-300 bg-neutral-900 dark:bg-neutral-200">
          <img
            src="/vaibhav-photo.jpg"
            alt="Vaibhav Jain"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between gap-5 flex-1 text-center sm:text-left">
          <p className="font-inter text-sm sm:text-base italic leading-relaxed text-neutral-400 dark:text-neutral-600">
            “If every time someone asks you a question you try to say the right answer, your entire life is a test. I ain&apos;t trying to say the right answer, I&apos;m just doing what I feel.{' '}
            <span className="not-italic font-semibold text-[#BBD0F4] dark:text-black underline underline-offset-4">
              trying is failing.
            </span>{' '}
            There is no ifs, woulds, shoulds—it just is and we just are.”
          </p>

          <div className="flex items-center justify-center sm:justify-start gap-2">
            <div className="h-[1px] w-6 bg-neutral-800 dark:bg-neutral-300" />
            <span className="font-mono text-xs tracking-[0.25em] font-bold text-neutral-500 uppercase">
              KANYE
            </span>
            <div className="h-[1px] w-6 bg-neutral-800 dark:bg-neutral-300" />
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
            <a
              href="https://open.spotify.com/user/31hhsjsyidljjkowvgt7itwsjdoa?si=OSQ_c2NnQ1WauwbKMqz34Q&utm_source=whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#272727] dark:border-neutral-300 text-xs font-geist-mono text-neutral-300 dark:text-neutral-700 hover:border-[#BBD0F4] dark:hover:border-black hover:text-[#BBD0F4] dark:hover:text-black transition-colors"
            >
              Spotify
            </a>
            <a
              href="https://www.instagram.com/vaibhavjain.8/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#272727] dark:border-neutral-300 text-xs font-geist-mono text-neutral-300 dark:text-neutral-700 hover:border-[#BBD0F4] dark:hover:border-black hover:text-[#BBD0F4] dark:hover:text-black transition-colors"
            >
              Instagram
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
