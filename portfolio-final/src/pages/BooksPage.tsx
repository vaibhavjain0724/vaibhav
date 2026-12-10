
import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FAVOURITE_BOOKS } from "../data/portfolioData";
import { RoutePath } from "../components/Navbar";

interface SubPageProps {
  onNavigate: (path: RoutePath) => void;
}

export const BooksPage: React.FC<SubPageProps> = ({ onNavigate }) => {
  const books = FAVOURITE_BOOKS.map((book, index) => ({
    ...book,
    id: `${book.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${index}`,
  }));

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const reduceMotion = useReducedMotion();
  const instant = reduceMotion;

  const activeId = books.some((book) => book.id === selectedId)
    ? selectedId
    : null;

  useEffect(() => {
    const dismissOutside = (event: PointerEvent) => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      if (
        rootRef.current?.contains(target) &&
        target.closest("[data-bookshelf-book]")
      ) {
        return;
      }

      if (target.closest("header")) return;

      setSelectedId(null);
    };

    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedId(null);
        setHoveredId(null);
      }
    };

    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);

    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, []);

  useEffect(() => {
    if (!activeId || !railRef.current) return;

    const rail = railRef.current;

    const selected = Array.from(
      rail.querySelectorAll<HTMLElement>("[data-bookshelf-book]")
    ).find((element) => element.dataset.bookshelfBook === activeId);

    const position = selected?.parentElement;
    if (!position) return;

    const max = rail.scrollWidth - rail.clientWidth;
    const centered =
      position.offsetLeft -
      (rail.clientWidth - position.offsetWidth) / 2;

    const next = Math.max(0, Math.min(max, centered));

    if (Math.abs(next - rail.scrollLeft) > 1) {
      rail.scrollTo({
        left: next,
        behavior: instant ? "auto" : "smooth",
      });
    }
  }, [activeId, instant]);

  return (
    <div className="relative flex min-h-screen w-screen flex-col items-center bg-[#0F0E0E] dark:bg-white">

      {/* Decorative borders */}
      <div className="absolute left-0 top-28 block h-5 w-screen border-y border-dashed border-[#272727] bg-white/[0.02] dark:border-neutral-200 dark:bg-black/[0.02]" />

      <div className="absolute left-0 top-62 block w-screen border-t border-dashed border-[#272727] bg-white/[0.02] dark:border-neutral-200 dark:bg-black/[0.02] sm:top-58" />

      <div className="z-20 flex min-h-screen w-full max-w-200 flex-col justify-start px-4 pb-18 pt-18 md:px-6">

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.45 }}
          className="mb-8 flex w-full items-center justify-between"
        >
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/");
            }}
            className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-neutral-500 transition-colors hover:text-white dark:hover:text-black"
          >
            <svg
              stroke="currentColor"
              fill="none"
              strokeWidth="48"
              viewBox="0 0 512 512"
              className="animate-pulse text-sm"
              height="1em"
              width="1em"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M244 400 100 256l144-144M120 256h292"
              />
            </svg>
            Home
          </a>
        </motion.div>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mb-8 mt-7 flex w-full flex-col font-inter"
        >
          <div className="flex flex-col gap-1">
            <h1 className="font-instrument text-4xl tracking-tight text-white dark:text-black md:text-5xl">
              Favourite Books
            </h1>

            <p className="text-sm text-neutral-500">
              A collection of books that left an impact on my thinking.
              Pick a book to explore.
            </p>
          </div>
        </motion.div>

        {/* Interactive Bookshelf */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: 0.15,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative mt-2 w-full"
        >
          {books.length === 0 ? (
            <p className="py-16 text-center text-sm text-neutral-500">
              More books will find their way here.
            </p>
          ) : (
            <div ref={rootRef} className="relative w-full pt-7">

              {/* Scrollable book rail */}
              <div
                ref={railRef}
                className="w-full overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                <div className="flex w-max min-w-full items-end justify-center gap-2 px-4 pt-5 pb-0 max-sm:justify-start max-sm:gap-[7px] max-sm:px-3">

                  {books.map((book, index) => {
                    const active = activeId === book.id;

                    const bgClass = book.bgClass || "bg-neutral-800";
                    const textClass = book.textClass || "text-white";

                    return (
                      <motion.div
                        key={book.id}
                        initial={
                          !instant
                            ? { opacity: 0, y: 24 }
                            : false
                        }
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{
                          duration: instant ? 0 : 0.5,
                          delay: instant ? 0 : Math.min(index * 0.06, 0.36),
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="flex shrink-0 items-end"
                      >
                        <motion.button
                          type="button"
                          layout="position"
                          data-bookshelf-book={book.id}
                          data-open={active}
                          aria-label={`${book.title}, by ${book.author}`}
                          aria-pressed={active}
                          onPointerEnter={(event) => {
                            if (
                              event.pointerType === "mouse" &&
                              window.matchMedia(
                                "(hover: hover) and (pointer: fine)"
                              ).matches
                            ) {
                              setHoveredId(book.id);
                            }
                          }}
                          onPointerLeave={() => setHoveredId(null)}
                          onFocus={() => setHoveredId(book.id)}
                          onBlur={() => setHoveredId(null)}
                          onClick={() =>
                            setSelectedId((current) =>
                              current === book.id ? null : book.id
                            )
                          }
                          className={`group relative block h-[210px] shrink-0 cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-4 md:h-[280px] ${
                            active
                              ? "w-[145px] md:w-[190px]"
                              : "w-[43px] md:w-[58px]"
                          }`}
                          transition={{
                            duration: instant ? 0 : 0.38,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <motion.span
                            className="absolute inset-0 block"
                            animate={{
                              y:
                                !instant &&
                                !active &&
                                hoveredId === book.id
                                  ? -10
                                  : 0,
                            }}
                            transition={{
                              type: "spring",
                              stiffness: 340,
                              damping: 25,
                              mass: 0.7,
                            }}
                          >
                            {/* Expanded cover */}
                            <motion.span
                              aria-hidden="true"
                              className={`absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[2px] border border-white/10 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.35)] md:p-7 ${bgClass} ${textClass}`}
                              animate={{
                                opacity: active ? 1 : 0,
                              }}
                              transition={{
                                duration: instant ? 0 : 0.18,
                              }}
                            >
                              <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/10" />

                              <span className="relative text-center font-instrument text-[8px] font-semibold uppercase tracking-wider opacity-80 md:text-[10px]">
                                {book.author}
                              </span>

                              <span className="relative h-px w-8 bg-current opacity-30" />

                              <span className="relative text-center font-instrument text-sm font-bold leading-tight md:text-lg">
                                {book.title}
                              </span>
                            </motion.span>

                            {/* Closed book spine */}
                            <motion.span
                              aria-hidden="true"
                              className={`absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[2px_3px_1px_1px] border-l border-r border-white/10 px-1 py-3 shadow-[inset_2px_0_3px_rgba(255,255,255,0.12),inset_-2px_0_4px_rgba(0,0,0,0.2),2px_3px_8px_rgba(0,0,0,0.2)] ${bgClass} ${textClass}`}
                              animate={{
                                opacity: active ? 0 : 1,
                              }}
                              transition={{
                                duration: instant ? 0 : 0.18,
                              }}
                            >
                              <span className="absolute bottom-0 left-1 top-0 w-px bg-white/20" />

                              <span className="max-h-full overflow-hidden text-ellipsis whitespace-nowrap [writing-mode:vertical-rl] text-center font-instrument text-[9px] font-bold tracking-wide md:text-xs">
                                {book.title}
                              </span>

                              <span className="whitespace-nowrap [writing-mode:vertical-rl] text-[7px] tracking-wider opacity-60 md:text-[8px]">
                                {book.author}
                              </span>
                            </motion.span>
                          </motion.span>
                        </motion.button>
                      </motion.div>
                    );
                  })}

                </div>
              </div>

              {/* Shelf baseline */}
              <div className="h-px w-full bg-current opacity-20" />
            </div>
          )}
        </motion.div>

        {/* Interaction hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="mt-5 text-center font-mono text-[10px] uppercase tracking-widest text-neutral-500"
        >
          Click a book to open · Press Escape to close
        </motion.p>

        {/* Footer */}
        <div className="mt-auto -mb-3 flex h-30 w-full flex-col items-center justify-center gap-2 font-inter">
          <p className="text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            Designed &amp; Developed by{" "}
            <span className="font-semibold text-neutral-300 dark:text-neutral-600">
              RO
            </span>
          </p>

          <p className="text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            © 2026 All rights reserved.
          </p>
        </div>

      </div>
    </div>
  );
};
