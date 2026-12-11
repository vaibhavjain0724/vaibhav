import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { PROJECTS } from '../data/portfolioData';
import { ProjectCard } from './ProjectCard';

export const HorizontalProjects: React.FC = () => {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start start', 'end end'],
  });

  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-58%']);

  return (
    <div ref={targetRef} className="relative h-[200vh] w-full">
      <div className="sticky top-20 overflow-hidden py-4">
        <motion.div style={{ x }} className="flex items-stretch gap-5 px-3 w-max">
          {PROJECTS.map((project) => (
            <div key={project.id} className="w-[82vw] sm:w-[370px] shrink-0 flex">
              <ProjectCard
                project={project}
                borderClassName="h-full border border-dashed border-[#272727] dark:border-neutral-200 rounded-lg"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};
