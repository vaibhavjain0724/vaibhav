import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PROJECTS, TECH_STACK, TechCategory, WORK_EXPERIENCE } from '../data/portfolioData';
import { ProjectCard } from '../components/ProjectCard';
import { GitHubActivity } from '../components/GitHubActivity';
import { LeetCodeActivity } from '../components/LeetCodeActivity';
import { ResourcesSection } from '../components/ResourcesSection';
import { HighlightsMarquee } from '../components/HighlightsMarquee';
import { TechStack } from '../components/TechStack';
import { playPopSound, TECH_PIANO_FREQUENCIES } from '../utils/sound';
import { RoutePath } from '../components/Navbar';

const ROTATING_ROLES = [
  'Backend & Systems',
  'Full Stack Engineer',
  'Low-Level Software',
];

const TECH_CATEGORIES: { id: TechCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'ai', label: 'AI' },
  { id: 'tools', label: 'Tools' },
];

const pageVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

const riseVariants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const LINE = 'border-[#272727] dark:border-neutral-200 border-dashed';
// Breaks out of the centered column and spans the full viewport width.
const FULL_WIDTH = 'pointer-events-none absolute left-1/2 w-screen -translate-x-1/2';

/** Shaded 20px band with dashed top/bottom lines, full viewport width. */
const SectionBand: React.FC = () => (
  <div className="relative h-5 w-full">
    <div className={`${FULL_WIDTH} inset-y-0 border-y bg-white/2 dark:bg-black/2 ${LINE}`} />
  </div>
);

/** band (h-5) -> heading row (h-12) -> dashed line underneath. All in normal flow. */
const SectionHeader: React.FC<{ title: string; action?: React.ReactNode }> = ({ title, action }) => (
  <div className="w-full">
    <SectionBand />
    <div className="relative h-12 px-3 flex items-center justify-between">
      <h2 className="font-instrument text-3xl text-white dark:text-black">{title}</h2>
      {action}
      <div className={`${FULL_WIDTH} bottom-0 border-b ${LINE}`} />
    </div>
  </div>
);

function MorphingRoleText() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ROTATING_ROLES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const chars = useMemo(() => Array.from(ROTATING_ROLES[index] ?? ''), [index]);

  return (
    <AnimatePresence mode="popLayout">
      <motion.span
        key={index}
        className="flex gap-0.25 overflow-hidden text-xs sm:text-lg font-semibold text-neutral-500 w-auto"
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        transition={{ duration: 0.4 }}
      >
        {chars.map((char, idx) => (
          <motion.span
            key={idx}
            className="inline-block"
            initial={{ opacity: 0, y: 5, filter: 'blur(5px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -5, filter: 'blur(5px)' }}
            transition={{ delay: 0.03 * idx, duration: 0.3 }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </motion.span>
    </AnimatePresence>
  );
}

function AnimatedNumber({ to }: { to: number }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let start: number | null = null;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / 1000, 1);
      setVal(Math.floor(progress * (2 - progress) * to));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [to]);

  return <>{val}</>;
}

interface HomePageProps {
  onNavigate: (path: RoutePath) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const prefersReducedMotion = useReducedMotion();
  const [primaryAvatar, setPrimaryAvatar] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<TechCategory>('all');
  const [viewCount, setViewCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const hasVisited = sessionStorage.getItem('vj_portfolio_visited');
    const endpoint = hasVisited
      ? 'https://api.counterapi.dev/v1/vaibhavjain-portfolio/visits'
      : 'https://api.counterapi.dev/v1/vaibhavjain-portfolio/visits/up';

    fetch(endpoint)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data && typeof data.count === 'number') {
          if (!hasVisited) sessionStorage.setItem('vj_portfolio_visited', 'true');
          localStorage.setItem('vj_view_count', String(data.count));
          setViewCount(data.count);
        } else {
          throw new Error('Invalid counter response');
        }
      })
      .catch(() => {
        if (!active) return;
        try {
          const stored = localStorage.getItem('vj_view_count');
          let count = stored ? parseInt(stored, 10) : 1;
          if (Number.isNaN(count) || count < 1) count = 1;
          if (!hasVisited) {
            count += 1;
            localStorage.setItem('vj_view_count', String(count));
            sessionStorage.setItem('vj_portfolio_visited', 'true');
          }
          setViewCount(count);
        } catch {
          setViewCount(1);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredTech = useMemo(() => {
    if (selectedCategory === 'all') return TECH_STACK;
    return TECH_STACK.filter((item) => item.categories.includes(selectedCategory));
  }, [selectedCategory]);

  return (
    <div className="bg-[#0F0E0E] dark:bg-[#ffffff] w-full min-h-screen flex justify-center relative overflow-x-clip">
      {/* Center Column (max-w-200 = 800px).
          No flex gap here: the dashed bands must sit flush against the content. */}
      <motion.div
        variants={pageVariants}
        initial={prefersReducedMotion ? 'show' : 'hidden'}
        animate="show"
        className="w-full max-w-200 border-x border-[#272727] dark:border-neutral-200 border-dashed px-4 sm:px-6 md:px-2 py-3 min-h-screen flex flex-col mt-10 z-15 mb-5 mx-auto"
      >
        {/* Banner GIF */}
        <motion.div
          variants={riseVariants}
          className="w-full h-32 sm:h-52 overflow-hidden relative z-0 rounded-xs mb-2"
        >
          <img
            alt="profile img"
            width={800}
            height={200}
            className="w-full h-full object-cover rounded-xs"
            src="/banner.gif"
          />
        </motion.div>

        {/* Profile Row */}
        <motion.div
          variants={riseVariants}
          className="flex flex-row gap-3 sm:gap-7 items-center w-full h-auto sm:h-38 py-3 sm:py-0"
        >
          <div className="relative ml-3 sm:ml-4 bg-neutral-700 dark:bg-neutral-200 overflow-hidden shrink-0 rounded-[12px] w-27 h-27 sm:w-30 sm:h-30">
            <div className="rounded-[12px] size-25 sm:size-28">
              <img
                alt="Profile"
                width={105}
                height={105}
                className="absolute inset-0 m-auto w-25 h-25 sm:w-28 sm:h-28 rounded-lg shadow-sm object-cover transition-opacity duration-200"
                src={primaryAvatar ? '/pfp.jpg' : '/pfp.jpg'}
              />
            </div>
          </div>

          <div className="flex flex-row justify-between w-full items-center gap-3 pr-3 sm:pr-0 min-w-0 flex-1">
            <div className="flex flex-col items-start text-left min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  playPopSound();
                  setPrimaryAvatar((prev) => !prev);
                }}
                title="Switch avatar"
                className="cursor-pointer mb-2 text-white dark:text-neutral-600 hover:scale-110 transition-transform"
              >
                <svg
                  stroke="currentColor"
                  fill="currentColor"
                  strokeWidth="0"
                  version="1.1"
                  viewBox="0 0 30 30"
                  className={`transition-transform duration-300 ${
                    primaryAvatar ? 'rotate-180' : 'rotate-0'
                  }`}
                  height="1em"
                  width="1em"
                >
                  <path d="M3.74,14.44c0-1.52,0.3-2.98,0.89-4.37s1.4-2.58,2.4-3.59s2.2-1.81,3.59-2.4s2.84-0.89,4.37-0.89s2.98,0.3,4.37,0.89s2.59,1.4,3.6,2.4s1.81,2.2,2.4,3.59s0.89,2.84,0.89,4.37s-0.3,2.98-0.89,4.37s-1.4,2.59-2.4,3.6s-2.2,1.81-3.6,2.4s-2.85,0.89-4.37,0.89s-2.98-0.3-4.37-0.89s-2.58-1.4-3.59-2.4s-1.81-2.2-2.4-3.6S3.74,15.97,3.74,14.44z M4.94,14.44c0,1.37,0.27,2.67,0.8,3.91s1.25,2.31,2.15,3.21s1.97,1.61,3.21,2.15s2.54,0.8,3.9,0.8h0.21V4.39h-0.21c-1.36,0-2.66,0.27-3.9,0.8S8.79,6.44,7.89,7.34s-1.61,1.97-2.15,3.21S4.94,13.09,4.94,14.44z" />
                </svg>
              </button>

              <p className="font-instrument text-[23px] sm:text-4xl text-[#BBD0F4] dark:text-black leading-none truncate max-w-full">
                Vaibhav Jain
              </p>

              <div className="font-inter mt-1">
                <MorphingRoleText />
              </div>

              <p className="font-inter text-[9px] sm:text-xs text-neutral-500 font-semibold mt-0.5 truncate max-w-full">
                Chandigarh, India
              </p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[10px] sm:text-xs font-geist-mono text-neutral-400 dark:text-neutral-600">
                <a href="mailto:vaibhavjain0724@gmail.com" className="hover:text-[#BBD0F4] dark:hover:text-black transition-colors">
                  vaibhavjain0724@gmail.com
                </a>
                <span>·</span>
                <a href="tel:+917496036698" className="hover:text-[#BBD0F4] dark:hover:text-black transition-colors">
                  +91 7496036698
                </a>
              </div>
            </div>

            {/* Live Visitor Counter */}
            <div className="flex shrink-0">
              <div className="h-30 w-auto pr-7 pt-2">
                <div className="flex gap-1 items-center text-neutral-600 dark:text-neutral-500 cursor-default overflow-hidden">
                  <svg
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-sm sm:text-base shrink-0"
                    height="1em"
                    width="1em"
                  >
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <div className="relative h-4 sm:h-5 flex items-center justify-start min-w-[30px]">
                    <AnimatePresence mode="wait">
                      {viewCount === null ? (
                        <motion.span
                          key="loading"
                          initial={{ opacity: 1, y: 0 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 1, y: -5 }}
                          transition={{ duration: 0.2 }}
                          className="font-mono text-xs sm:text-[13px] animate-pulse"
                        >
                          0
                        </motion.span>
                      ) : (
                        <motion.span
                          key="loaded"
                          initial={{ opacity: 0, y: 5, filter: 'blur(2px)' }}
                          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={{ duration: 0.35, ease: 'easeOut' }}
                          className="font-mono text-xs sm:text-[13px]"
                        >
                          <AnimatedNumber to={viewCount} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* About Section */}
        <motion.div variants={riseVariants} className="w-full flex flex-col">
          <SectionHeader title="About" />
          <div className="w-full py-6 px-3 flex flex-col justify-center text-white dark:text-black font-inter gap-3 text-sm sm:text-[16px] sm:min-h-48">
            <div className="flex gap-2">
              <p className="text-neutral-500">• </p>
              <p>
                B.E. in Computer Science Engineering at <span className="text-[#BBD0F4] dark:text-black font-bold underline">Chitkara University</span> (9.5/10 CGPA) with a strong foundation in Data Structures, Algorithms, and CS fundamentals.
              </p>
            </div>
            <div className="flex gap-2">
              <p className="text-neutral-500">• </p>
              <p>
                Interested in <span className="text-[#BBD0F4] dark:text-black font-bold">backend and systems engineering</span>, currently learning how to design scalable systems properly while building full-stack applications and low-level software.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Contact Grid Section */}
        <motion.div variants={riseVariants} className="w-full flex flex-col">
          <SectionHeader title="Contact" />
          <div className="w-full h-15 grid grid-cols-5 gap-1">
            {/* GitHub */}
            <a
              className="w-full h-full"
              target="_blank"
              rel="noopener noreferrer"
              href="https://github.com/vaibhavjain0724"
            >
              <div className="w-full h-full flex items-center justify-center md:justify-start md:px-3 gap-2 border-x border-[#272727] dark:border-neutral-200 border-dashed cursor-pointer hover:bg-white/2 dark:hover:bg-black/2 transition-all duration-200 group">
                <div className="size-10 rounded-lg border-2 border-[#272727] dark:border-neutral-200 flex justify-center items-center bg-white/2 dark:bg-black/2 hover:bg-white/3 shrink-0">
                  <svg
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-xl"
                    height="1em"
                    width="1em"
                  >
                    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                  </svg>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <p className="font-inter text-md">GitHub</p>
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 512 512"
                    className="text-neutral-500 -rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                    height="1em"
                    width="1em"
                  >
                    <path
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="48"
                      d="m268 112 144 144-144 144m124-144H100"
                    />
                  </svg>
                </div>
              </div>
            </a>

            {/* LinkedIn */}
            <a
              className="w-full h-full"
              target="_blank"
              rel="noopener noreferrer"
              href="https://www.linkedin.com/in/vaibhav-jain-46a434308/"
            >
              <div className="w-full h-full flex items-center justify-center md:justify-start md:px-3 gap-2 border-x border-[#272727] dark:border-neutral-200 border-dashed cursor-pointer hover:bg-white/2 dark:hover:bg-black/2 transition-all duration-200 group">
                <div className="size-10 rounded-lg border-2 border-[#272727] dark:border-neutral-200 flex justify-center items-center bg-white/2 dark:bg-black/2 hover:bg-white/3 shrink-0">
                  <svg
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-xl"
                    height="1em"
                    width="1em"
                  >
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <p className="font-inter text-md">LinkedIn</p>
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 512 512"
                    className="text-neutral-500 -rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                    height="1em"
                    width="1em"
                  >
                    <path
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="48"
                      d="m268 112 144 144-144 144m124-144H100"
                    />
                  </svg>
                </div>
              </div>
            </a>

            {/* Twitter / X */}
            <a
              className="w-full h-full"
              target="_blank"
              rel="noopener noreferrer"
              href="https://www.instagram.com/vaibhavjain.8/"
            >
              <div className="w-full h-full flex items-center justify-center md:justify-start md:px-3 gap-2 border-x border-[#272727] dark:border-neutral-200 border-dashed cursor-pointer hover:bg-white/2 dark:hover:bg-black/2 transition-all duration-200 group">
                <div className="size-10 rounded-lg border-2 border-[#272727] dark:border-neutral-200 flex justify-center items-center bg-white/2 dark:bg-black/2 hover:bg-white/3 shrink-0">
                  <svg
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-xl"
                    height="1em"
                    width="1em"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <p className="font-inter text-md">Instagram</p>
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 512 512"
                    className="text-neutral-500 -rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                    height="1em"
                    width="1em"
                  >
                    <path
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="48"
                      d="m268 112 144 144-144 144m124-144H100"
                    />
                  </svg>
                </div>
              </div>
            </a>

            {/* Mail */}
            <a className="w-full h-full" href="mailto:vaibhavjain0724@gmail.com">
              <div className="w-full h-full flex items-center justify-center md:justify-start md:px-3 gap-2 border-x border-[#272727] dark:border-neutral-200 border-dashed cursor-pointer hover:bg-white/2 dark:hover:bg-black/2 transition-all duration-200 group">
                <div className="size-10 rounded-lg border-2 border-[#272727] dark:border-neutral-200 flex justify-center items-center bg-white/2 dark:bg-black/2 hover:bg-white/3 shrink-0">
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 24 24"
                    className="text-xl"
                    height="1em"
                    width="1em"
                  >
                    <path fill="none" d="M0 0h24v24H0z" />
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2m0 14H4V8l8 5 8-5zm-8-7L4 6h16z" />
                  </svg>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <p className="font-inter text-md">Mail</p>
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 512 512"
                    className="text-neutral-500 -rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                    height="1em"
                    width="1em"
                  >
                    <path
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="48"
                      d="m268 112 144 144-144 144m124-144H100"
                    />
                  </svg>
                </div>
              </div>
            </a>

            {/* Resume */}
            <a
              className="w-full h-full"
              target="_blank"
              rel="noopener noreferrer"
              href="/Vaibhav_Jain_Resume.pdf"
            >
              <div className="w-full h-full flex items-center justify-center md:justify-start md:px-3 gap-2 border-x cursor-pointer hover:bg-white/2 dark:hover:bg-black/2 transition-all duration-200 group border-dashed border-[#272727] dark:border-neutral-200">
                <div className="size-10 rounded-lg border-2 border-[#272727] dark:border-neutral-200 flex justify-center items-center bg-white/2 dark:bg-black/2 hover:bg-white/3 shrink-0">
                  <svg
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-xl"
                    height="1em"
                    width="1em"
                  >
                    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                  </svg>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <p className="font-inter text-md">Resume</p>
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 512 512"
                    className="text-neutral-500 -rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                    height="1em"
                    width="1em"
                  >
                    <path
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="48"
                      d="m268 112 144 144-144 144m124-144H100"
                    />
                  </svg>
                </div>
              </div>
            </a>
          </div>
        </motion.div>

        {/* Projects Section */}
        <motion.div variants={riseVariants} className="w-full">
          <SectionHeader
            title="Projects"
            action={
              <a
                href="/projects"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/projects');
                }}
              >
                <div className="flex gap-1 items-center group cursor-pointer px-2 py-1">
                  <p className="font-inter text-sm text-neutral-500 dark:text-black group-hover:text-white transition-all duration-200 dark:group-hover:text-black">
                    View all
                  </p>
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 512 512"
                    className="text-neutral-500 -rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white transition-all duration-200 dark:group-hover:text-black"
                    height="1em"
                    width="1em"
                  >
                    <path
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="48"
                      d="m268 112 144 144-144 144m124-144H100"
                    />
                  </svg>
                </div>
              </a>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 -mx-1 pt-3 pb-6 gap-5">
            {PROJECTS.map((project, idx) => {
              const gridBorders = [
                'border-b border-dashed md:border-r border-[#272727] dark:border-neutral-200',
                'border-b border-dashed md:border-l border-[#272727] dark:border-neutral-200',
                'border-b border-dashed md:border-b-0 md:border-t md:border-r border-[#272727] dark:border-neutral-200',
                'md:border-t md:border-l border-[#272727] dark:border-neutral-200 border-dashed',
              ];
              return (
                <ProjectCard
                  key={project.id}
                  project={project}
                  borderClassName={gridBorders[idx]}
                />
              );
            })}
          </div>
        </motion.div>

        {/* Tech Stack
            NOTE: replace the heading inside TechStack.tsx with <SectionHeader title="Tech Stack" />
            and remove its fixed h-* / margin-top on the wrapper. */}
        {/* Experience Section */}
        <motion.div variants={riseVariants} className="w-full">
          <SectionHeader title="Experience" />
          <div className="px-3 py-4 flex flex-col gap-4">
            {WORK_EXPERIENCE.map((exp) => (
              <div
                key={exp.company}
                className="p-4 rounded-lg border border-dashed border-[#272727] dark:border-neutral-300 bg-neutral-950/60 dark:bg-neutral-50/70"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-inter text-sm sm:text-base font-semibold text-neutral-100 dark:text-neutral-900">
                      {exp.role}
                    </h3>
                    <p className="font-geist-mono text-xs text-neutral-400 dark:text-neutral-600">
                      {exp.company} · {exp.location}
                    </p>
                  </div>
                  <span className="font-geist-mono text-[11px] text-neutral-500">
                    {exp.period}
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm font-inter text-neutral-300 dark:text-neutral-700">
                  {exp.highlights.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-neutral-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>

        <TechStack />

        {/* GitHub Activity Section */}
        <motion.div variants={riseVariants} className="w-full">
          <SectionHeader title="GitHub Activity" />
          <div className="px-3 pt-3 pb-6">
            <LeetCodeActivity />
            <div className="mt-6">
              <GitHubActivity />
            </div>
            <div className="mt-6">
              <ResourcesSection />
            </div>
          </div>
        </motion.div>









        {/* Steve Jobs Quote Section */}
        <motion.div
          variants={riseVariants}
          className="w-full min-h-55 px-3 mt-4 md:mt-10 flex justify-center"
        >
          <div className="w-full rounded-lg px-6 flex flex-col items-center justify-center gap-3 relative">
            <svg
              stroke="currentColor"
              fill="currentColor"
              strokeWidth="0"
              viewBox="0 0 448 512"
              className="text-3xl text-neutral-600 dark:text-neutral-400 rotate-180"
              height="1em"
              width="1em"
            >
              <path d="M0 216C0 149.7 53.7 96 120 96l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64l0-32 0-32 0-72zm256 0c0-66.3 53.7-120 120-120l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64l0-32 0-32 0-72z" />
            </svg>
            <p className="font-inter text-[10px] md:text-[20px] text-center italic font-normal tracking-wide leading-relaxed text-neutral-300 dark:text-neutral-700 max-w-xl px-2">
              “The only way to do great work is to love what you do. If you haven&apos;t found it yet, keep looking. Don&apos;t settle.”
            </p>
            <div className="flex items-center gap-3 w-full justify-center mt-2">
              <div className="h-[1px] w-8 bg-neutral-800 dark:bg-neutral-300" />
              <span className="font-mono text-[15px] tracking-[0.40em] font-bold text-neutral-500 dark:text-neutral-400 uppercase">
                STEVE JOBS
              </span>
              <div className="h-[1px] w-8 bg-neutral-800 dark:bg-neutral-300" />
            </div>
          </div>
        </motion.div>

        {/* Closing band before footer */}
        <div className="mt-6">
          <SectionBand />
        </div>

        {/* Footer */}
        <motion.div
          variants={riseVariants}
          className="w-full py-8 flex items-center justify-center flex-col font-inter gap-2"
        >
          <p className="text-neutral-500 dark:text-neutral-400 text-xs sm:text-sm">
            Designed &amp; Developed by{' '}
            <span className="font-semibold text-neutral-300 dark:text-neutral-600">Vaibhav</span>
          </p>
          <p className="text-neutral-500 dark:text-neutral-400 text-xs sm:text-sm">
            © 2026 All rights reserved.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};