import React, { useEffect, useState } from "react";
import {
  SiJavascript,
  SiCplusplus,
  SiC,
  SiTailwindcss,
  SiExpress,
  SiMongodb,
  SiRedis,
  SiSocketdotio,
  SiJsonwebtokens,
  SiGit,
  SiPostman,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiHtml5,
  SiCss,
  SiLinux,
  SiGithubactions,
} from "react-icons/si";
import { FiGithub, FiDatabase, FiCloud } from "react-icons/fi";
import { FaJava } from "react-icons/fa";
import { playNote, setupAudioUnlock } from "../utils/sound";

interface TechItem {
  name: string;
  href: string;
  categories: string[];
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const techItems: TechItem[] = [
  {
    name: "Java",
    href: "https://www.java.com",
    categories: ["languages", "backend"],
    icon: FaJava,
    color: "group-hover:text-[#ED8B00]",
  },
  {
    name: "C++",
    href: "https://isocpp.org",
    categories: ["languages"],
    icon: SiCplusplus,
    color: "group-hover:text-[#00599C]",
  },
  {
    name: "C",
    href: "https://en.cppreference.com/w/c",
    categories: ["languages"],
    icon: SiC,
    color: "group-hover:text-[#A8B9CC]",
  },
  {
    name: "JavaScript",
    href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
    categories: ["languages", "frontend", "backend"],
    icon: SiJavascript,
    color: "group-hover:text-[#F7DF1E]",
  },
  {
    name: "SQL",
    href: "https://en.wikipedia.org/wiki/SQL",
    categories: ["languages", "backend"],
    icon: FiDatabase,
    color: "group-hover:text-[#336791]",
  },
  {
    name: "React.js",
    href: "https://react.dev",
    categories: ["frontend"],
    icon: SiReact,
    color: "group-hover:text-[#61DAFB]",
  },
  {
    name: "Next.js",
    href: "https://nextjs.org",
    categories: ["frontend"],
    icon: SiNextdotjs,
    color: "group-hover:text-white dark:group-hover:text-black",
  },
  {
    name: "HTML",
    href: "https://developer.mozilla.org/en-US/docs/Web/HTML",
    categories: ["frontend"],
    icon: SiHtml5,
    color: "group-hover:text-[#E34F26]",
  },
  {
    name: "CSS",
    href: "https://developer.mozilla.org/en-US/docs/Web/CSS",
    categories: ["frontend"],
    icon: SiCss,
    color: "group-hover:text-[#1572B6]",
  },
  {
    name: "Tailwind CSS",
    href: "https://tailwindcss.com",
    categories: ["frontend"],
    icon: SiTailwindcss,
    color: "group-hover:text-[#06B6D4]",
  },
  {
    name: "Node.js",
    href: "https://nodejs.org",
    categories: ["backend"],
    icon: SiNodedotjs,
    color: "group-hover:text-[#339933]",
  },
  {
    name: "Express.js",
    href: "https://expressjs.com",
    categories: ["backend"],
    icon: SiExpress,
    color: "group-hover:text-white dark:group-hover:text-black",
  },
  {
    name: "Socket.IO",
    href: "https://socket.io",
    categories: ["backend"],
    icon: SiSocketdotio,
    color: "group-hover:text-white dark:group-hover:text-black",
  },
  {
    name: "JWT",
    href: "https://jwt.io",
    categories: ["backend"],
    icon: SiJsonwebtokens,
    color: "group-hover:text-[#D63AFF]",
  },
  {
    name: "MongoDB",
    href: "https://www.mongodb.com",
    categories: ["backend"],
    icon: SiMongodb,
    color: "group-hover:text-[#47A248]",
  },
  {
    name: "Redis",
    href: "https://redis.io",
    categories: ["backend"],
    icon: SiRedis,
    color: "group-hover:text-[#DC382D]",
  },
  {
    name: "TimescaleDB",
    href: "https://www.timescale.com",
    categories: ["backend"],
    icon: FiDatabase,
    color: "group-hover:text-[#FDB515]",
  },
  {
    name: "AWS (S3/CF)",
    href: "https://aws.amazon.com",
    categories: ["tools"],
    icon: FiCloud,
    color: "group-hover:text-[#FF9900]",
  },
  {
    name: "GitHub Actions",
    href: "https://github.com/features/actions",
    categories: ["tools"],
    icon: SiGithubactions,
    color: "group-hover:text-[#2088FF]",
  },
  {
    name: "Linux",
    href: "https://www.linux.org",
    categories: ["tools"],
    icon: SiLinux,
    color: "group-hover:text-[#FCC624]",
  },
  {
    name: "Git",
    href: "https://git-scm.com",
    categories: ["tools"],
    icon: SiGit,
    color: "group-hover:text-[#F05032]",
  },
  {
    name: "GitHub",
    href: "https://github.com",
    categories: ["tools"],
    icon: FiGithub,
    color: "group-hover:text-white dark:group-hover:text-black",
  },
  {
    name: "Postman",
    href: "https://www.postman.com",
    categories: ["tools"],
    icon: SiPostman,
    color: "group-hover:text-[#FF6C37]",
  },
];

const noteFrequencies = [
  261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25,
  783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093,
];

const filterCategories = [
  { id: "all", label: "All" },
  { id: "languages", label: "Languages" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend & DB" },
  { id: "tools", label: "Cloud & Tools" },
];

export const TechStack: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Register global audio unlock listeners.
  useEffect(() => {
    return setupAudioUnlock();
  }, []);

  const filteredItems = techItems.filter(
    (item) =>
      selectedCategory === "all" ||
      item.categories.includes(selectedCategory)
  );

  return (
    <div className="w-full min-h-[18rem] lg:min-h-60 md:min-h-48 mt-9 md:mt-9 lg:mt-5 px-3">
      {/* Header */}
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 h-auto sm:h-12 pb-2 md:pb-0">
        <div className="flex flex-row items-baseline gap-2">
          <p className="font-instrument text-3xl text-white dark:text-black">
            Tech Stack
          </p>

          <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 select-none">
            <span className="hidden lg:inline">( hover to play )</span>
            <span className="inline lg:hidden">( click to play )</span>
          </span>
        </div>

        {/* Filters */}
        <div className="sm:flex flex-wrap gap-1 hidden">
          {filterCategories.map((cat) => {
            const isActive = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => {
                  playNote(523.25, 0.04);
                  setSelectedCategory(cat.id);
                }}
                className={`px-2.5 py-1 text-xs font-sans font-semibold rounded-sm transition-all duration-200 cursor-pointer border ${
                  isActive
                    ? "bg-white/10 text-white dark:bg-black/10 dark:text-black shadow-xs font-bold scale-102 border-neutral-700 dark:border-neutral-300"
                    : "text-neutral-400 dark:text-neutral-500 hover:bg-white/5 dark:hover:bg-black/5 border-transparent"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tech Badges Grid */}
      <div className="flex flex-wrap gap-2 mt-4 w-full items-start pb-6 min-h-[12rem] md:min-h-30 lg:min-h-44">
        <div className="flex flex-wrap gap-1 sm:gap-2 w-full items-start min-h-auto">
          {filteredItems.map((item, idx) => {
            const Icon = item.icon;
            const freq = noteFrequencies[idx % noteFrequencies.length];

            return (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group"
                onClick={() => {
                  if (window.matchMedia("(hover: none)").matches) {
                    playNote(freq, 0.08);
                  }
                }}
                onMouseEnter={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    playNote(freq, 0.08);
                  }
                }}
              >
                <div className="hover:text-white text-neutral-400 dark:text-neutral-600 hover:dark:text-black border border-[#272727] dark:border-neutral-300 rounded-sm bg-white/2 dark:hover:bg-black/8 dark:bg-black/5 flex w-auto h-7 items-center gap-1.5 pl-2 pr-3 cursor-pointer hover:bg-white/4 transition-all duration-100 border-dotted select-none">
                  <Icon
                    className={`text-[14px] transition-colors duration-200 ${item.color}`}
                  />

                  <p className="font-sans text-[11px] sm:text-sm">
                    {item.name}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
};