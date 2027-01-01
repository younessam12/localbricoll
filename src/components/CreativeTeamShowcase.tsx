"use client";

import { Globe } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const members = [
  { name: "Logan Dang", role: "WordPress Developer" },
  { name: "Ana Belić", role: "Social Media Specialist" },
  { name: "Brian Hanley", role: "Product Designer" },
  { name: "Darko Stanković", role: "UI Designer" },
];

export function CreativeTeamShowcase() {
  const reduced = useReducedMotion();
  return <section className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-10 sm:py-20" style={{ fontFamily: "Inter, sans-serif" }} dir="ltr">
    <motion.div initial={reduced ? false : { y: -24, opacity: .9 }} whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true }} transition={{ duration: .8 }}
      className="mx-auto mb-12 flex max-w-[600px] flex-col items-center gap-4 text-center sm:mb-16">
      <span className="rounded-md border border-neutral-300 px-3 py-1 text-sm font-medium">Team</span>
      <h2 className="tracking-normal text-[#101010]"
        style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(32px, 4vw, 48px)", fontWeight: 500, lineHeight: 1.05 }}>
        Meet the creative minds<br/>behind our success
      </h2>
    </motion.div>
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {members.map((member, index) => <motion.article key={member.name}
        initial={reduced ? false : { y: 24, opacity: .9 }} whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }} transition={{ duration: .8, delay: reduced ? 0 : index * .1 }}
        className="group flex flex-col items-center gap-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/creative-team/member-${index}.png`} alt={member.name} width={270} height={336}
          className="h-auto w-full transition duration-300 group-hover:grayscale"/>
        <div className="flex flex-col items-center gap-2">
          <h3 className="tracking-normal" style={{ fontFamily: "Inter, sans-serif", fontSize: 24, fontWeight: 500 }}>{member.name}</h3>
          <p className="text-sm font-normal text-neutral-600">{member.role}</p>
        </div>
        <div className="flex gap-2 text-neutral-900" aria-hidden="true">
          <span className="rounded-full p-2"><Globe size={16}/></span>
          <span className="rounded-full p-2"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M14.8 0H1.2C.54 0 0 .53 0 1.2v13.6C0 15.47.53 16 1.2 16h13.6c.67 0 1.2-.53 1.2-1.2V1.2C16 .53 15.47 0 14.8 0ZM4.74 13.63H2.37V6h2.37v7.63ZM3.55 4.96a1.38 1.38 0 1 1 0-2.76 1.38 1.38 0 0 1 0 2.76Zm10.08 8.67h-2.37V9.92c0-.88-.02-2.02-1.23-2.02-1.24 0-1.43.96-1.43 1.96v3.77H6.23V6H8.5v1.04h.03a2.5 2.5 0 0 1 2.24-1.23c2.4 0 2.86 1.58 2.86 3.63v4.19Z"/>
          </svg></span>
        </div>
      </motion.article>)}
    </div>
  </section>;
}
