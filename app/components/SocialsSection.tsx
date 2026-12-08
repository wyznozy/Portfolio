"use client";

import { motion } from "framer-motion"
import Image from "next/image";

export function SocialsSection({ show }: { show: boolean }) {
  return (
    <motion.div
      className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8"
      initial={{ opacity: 0, y: 16 }}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      transition={{ duration: 0.6, ease: "easeOut", delay: 0.4 }}
    >
      <div className="flex flex-row gap-5 items-center">
        <p className="text-zinc-500 text-xs tracking-widest uppercase">Find me on</p>
        <a className="inline-flex hover:opacity-70 transition-opacity" href="https://www.linkedin.com/in/michaelanhchau/" target="_blank" rel="noopener noreferrer">
          <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/linkedin.png`} alt="LinkedIn" width={40} height={40} className="object-contain w-8 h-8" />
        </a>

        <a className="inline-flex hover:opacity-70 transition-opacity" href="https://github.com/wyznozy" target="_blank" rel="noopener noreferrer">
          <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/github.png`} alt="GitHub" width={40} height={40} className="object-contain w-8 h-8" />
        </a>
      </div>
      <p className="text-xs text-zinc-600">&copy; {new Date().getFullYear()} Michael Chau</p>
    </motion.div>
  );
}
