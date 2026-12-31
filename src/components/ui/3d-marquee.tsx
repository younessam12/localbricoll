"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThreeDMarquee({ images, labels = [], hrefs = [], allLabel, className }: {
  images: string[];
  labels?: string[];
  hrefs?: string[];
  allLabel?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const chunkSize = Math.ceil(images.length / 4);
  const chunks = Array.from({ length: 4 }, (_, col) => images.slice(col * chunkSize, (col + 1) * chunkSize));
  return <div className={twMerge(clsx(cn("relative mx-auto block h-[500px] overflow-hidden rounded-3xl bg-white max-sm:h-[350px]"), className))}>
    <div dir="ltr" className="flex size-full items-center justify-center">
      <div className="size-[1720px] shrink-0 scale-50 sm:scale-75 lg:scale-100">
        <div style={{ transform: "rotateX(55deg) rotateY(0deg) rotateZ(-45deg)" }}
          className="relative top-96 right-[50%] grid size-full origin-top-left grid-cols-4 gap-8 transform-3d">
          {chunks.map((column, col) => <motion.div key={col}
            animate={{ y: reduced ? 0 : col % 2 === 0 ? 100 : -100 }}
            transition={reduced ? { duration: 0 } : { duration: col % 2 === 0 ? 10 : 15, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            className="relative flex flex-col items-start gap-8">
            <GridLineVertical />
            {column.map((image, row) => {
              const index = col * chunkSize + row;
              return <div className="relative w-full" key={image}>
                <GridLineHorizontal />
                <motion.div whileHover={reduced ? undefined : { y: -10 }} transition={{ duration: .3, ease: "easeInOut" }}>
                  <Link href={hrefs[index] || "/categories"} className="relative block overflow-hidden rounded-lg ring-1 ring-gray-950/5 focus-visible:outline-4 focus-visible:outline-orange-500">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt={labels[index] || ""} width={970} height={700} className="block aspect-[970/700] w-full rounded-lg object-cover hover:shadow-2xl" />
                    {labels[index] && <span className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 text-base font-semibold text-[#1a1a1a]">{labels[index]}</span>}
                  </Link>
                </motion.div>
              </div>;
            })}
          </motion.div>)}
        </div>
      </div>
    </div>
    {allLabel && <Link href="/categories" className="absolute bottom-4 end-4 flex min-h-20 min-w-36 items-center justify-between gap-3 rounded-xl bg-[#e95f00] px-5 py-3 font-bold text-white shadow-lg transition hover:bg-[#c94e00] max-sm:min-h-14 max-sm:min-w-0 max-sm:px-3">
      {allLabel} <ArrowRight size={19}/>
    </Link>}
  </div>;
}

function GridLineHorizontal() {
  return <div aria-hidden="true" className="pointer-events-none absolute -top-4 -left-2 z-30 h-px w-[calc(100%+20px)] bg-[linear-gradient(to_right,rgba(0,0,0,.2),rgba(0,0,0,.2)_50%,transparent_0,transparent)] bg-[size:5px_1px] [mask:linear-gradient(to_left,white_90%,transparent),linear-gradient(to_right,white_90%,transparent),linear-gradient(black,black)] [mask-composite:exclude]"/>;
}

function GridLineVertical() {
  return <div aria-hidden="true" className="pointer-events-none absolute -top-10 -left-4 z-30 h-[calc(100%+80px)] w-px bg-[linear-gradient(to_bottom,rgba(0,0,0,.2),rgba(0,0,0,.2)_50%,transparent_0,transparent)] bg-[size:1px_5px] [mask:linear-gradient(to_top,white_90%,transparent),linear-gradient(to_bottom,white_90%,transparent),linear-gradient(black,black)] [mask-composite:exclude]"/>;
}
