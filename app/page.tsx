"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { NavMenu } from "./components/NavMenu";
import { MobileNav } from "./components/MobileNav";
import { ProfileCircle } from "./components/ProfileCircle";
import { SocialsSection } from "./components/SocialsSection";
import { ExperienceSection } from "./components/ExperienceSection";

export default function Home() {
  // The footer animates in as soon as the Experience section shows up,
  // so it is already there when you scroll down to it.
  const experienceRef = useRef<HTMLDivElement>(null);
  const experienceInView = useInView(experienceRef, { once: true, amount: 0.1 });

  return (
    <>
      <MobileNav />

      <div className="fixed left-0 top-0 h-screen flex items-center pl-8 xl:pl-12 z-50">
        <NavMenu />
      </div>

      <div className="flex flex-col items-center bg-zinc-50 font-sans dark:bg-black">
        <main id="AboutMeSection" className="flex w-full min-h-screen mx-auto flex-col items-center gap-8 py-16 md:py-32 px-6 md:px-16 lg:pl-60 xl:pl-88 bg-white dark:bg-black">
          <ProfileCircle />

          <motion.p
            className="max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-400"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 3, delay: .5 }}
          >
            
          I&apos;m a developer who was originally captivated by games and learned to apply that passion and competitiveness to my professional career. Having seen
          my applications used in real world environments and make people&apos;s lives easier and safer, has only driven my motivation further. I hope to make a positive impact on wherever I go and 
          am excited for what the future holds!
          </motion.p>




          <motion.p
            className="max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-400 mt-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 3, delay: 1.5 }}
          >
            
          Look forward to meeting you :)

          </motion.p>


        </main>
      </div>

      {/* The footer is "sticky" inside this block: while the Experience
          section is on screen it stays pinned to the bottom of the window,
          and at the end of the page it settles into its normal spot. */}
      <div ref={experienceRef} className="flex min-h-screen flex-col dark:bg-black">
        <ExperienceSection />

        <footer className="sticky bottom-0 z-40 mt-auto px-6 py-4 border-t border-white/5 bg-black/80 backdrop-blur">
          <SocialsSection show={experienceInView} />
        </footer>
      </div>
    </>
  );
}
