"use client";

import { useId, useState } from "react";

// Small "?" that explains a term on hover, focus or tap.
export function GarenHint({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="relative inline-flex align-middle">
      <button
        type="button"
        aria-label="What does this mean?"
        aria-describedby={open ? id : undefined}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="ml-1.5 h-4 w-4 rounded-full border border-zinc-500 text-[10px] leading-none text-zinc-300 hover:border-blue-400 hover:text-blue-400 flex items-center justify-center"
      >
        ?
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute z-40 left-1/2 -translate-x-1/2 bottom-full mb-2 w-60 rounded-md border border-white/10 bg-[#0d0d0d] px-3 py-2 text-xs font-normal normal-case tracking-normal text-zinc-200 shadow-xl"
        >
          {text}
        </span>
      )}
    </span>
  );
}

export const HINTS = {
  closest: "Garen's E deals 25% more damage to the closest enemy. On if you're spinning on one target.",
  lord: "Lord Dominik's deals up to 15% more damage the more bonus health the target has. Riot doesn't publish the exact formula.",
  timeline: "On: each item only counts from the level you finish it. Off: every level has the full build.",
  ratios: "Current E is live. New E is the PBE test: a lower AD ratio plus 2.5% of bonus health per spin.",
  armorPen: "Ignores a percentage of the target's armor. From Last Whisper items like Mortal Reminder.",
  lethality: "Ignores a flat amount of the target's armor, after percent armor pen.",
  spins: "E spins 7 times, plus 1 for every 25% bonus attack speed.",
  ehp: "How much physical damage it takes to kill you: health × (1 + armor ÷ 100).",
};
