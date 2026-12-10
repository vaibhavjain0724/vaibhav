import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { RESOURCES } from '../data/portfolioData';

export const ResourcesSection: React.FC = () => {
  return (
    <section className="w-full py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-neutral-400 dark:text-neutral-600" />
          <h2 className="font-inter text-base sm:text-lg font-semibold text-neutral-100 dark:text-neutral-900">
            Resources &amp; Notes
          </h2>
        </div>
        <span className="font-geist-mono text-[11px] text-neutral-500">
          Notion Study Notes
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {RESOURCES.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between p-4 rounded-lg border border-dashed border-[#272727] dark:border-neutral-300 bg-neutral-950/60 dark:bg-neutral-50/70 hover:border-neutral-500 dark:hover:border-neutral-500 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-geist-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-900 dark:bg-neutral-200 text-neutral-300 dark:text-neutral-700 border border-[#272727] dark:border-neutral-300">
                  {item.tag}
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-neutral-200 dark:group-hover:text-neutral-900 transition-colors" />
              </div>
              <h3 className="font-inter text-sm font-semibold text-neutral-100 dark:text-neutral-900 group-hover:underline">
                {item.title}
              </h3>
              <p className="font-geist-mono text-[11px] text-neutral-500 mt-0.5">
                {item.subject}
              </p>
              <p className="font-inter text-xs text-neutral-400 dark:text-neutral-600 mt-2 leading-relaxed">
                {item.description}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
