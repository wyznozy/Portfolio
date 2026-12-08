"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { navItems } from "./NavMenu";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  // Close the menu with the Escape key
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const goTo = (key: string) => {
    setOpen(false);
    document.getElementById(key)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="fixed top-4 right-4 z-[60] flex h-12 w-12 flex-col items-center justify-center gap-1.5 rounded-full bg-black/70 backdrop-blur ring-1 ring-white/10"
      >
        <motion.span
          className="block h-0.5 w-6 bg-white"
          animate={open ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }}
        />
        <motion.span
          className="block h-0.5 w-6 bg-white"
          animate={open ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="fixed inset-0 z-50 flex flex-col justify-center gap-6 bg-black px-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {navItems.map((item, i) => (
              <motion.button
                key={item.key}
                type="button"
                onClick={() => goTo(item.key)}
                className="text-left text-4xl font-bold tracking-tight text-white"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.07 }}
              >
                {item.label}
              </motion.button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
