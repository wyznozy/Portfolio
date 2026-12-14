"use client";

import { useEffect, useRef, useState } from "react";
import { ITEMS, ITEM_ROLES, blockReason, statLine, type ItemId } from "../data/garen";

type Slot = ItemId | "";

// One item slot: a button that opens a grid of items grouped by role. Items that can't go in the
// slot stay visible but greyed out, with the reason underneath.
export function GarenItemPicker({
  label,
  slots,
  index,
  onPick,
}: {
  label: string;
  slots: Slot[];
  index: number;
  onPick: (v: Slot) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const value = slots[index];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const pick = (v: Slot) => {
    onPick(v);
    setOpen(false);
  };

  return (
    <div ref={wrap} className="relative flex-1 min-w-0">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`w-full text-left bg-black border rounded-md px-3 py-2 transition-colors ${
          open ? "border-blue-500/60" : "border-white/10 hover:border-blue-500/30"
        }`}
      >
        <span className={`block text-sm truncate ${value ? "text-zinc-100" : "text-zinc-400"}`}>
          {value ? ITEMS[value].name : "Empty slot"}
        </span>
        {value && <span className="block text-xs text-zinc-400 truncate">{statLine(ITEMS[value])}</span>}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`${label}: choose an item`}
          className="absolute z-30 left-0 right-0 sm:right-auto sm:w-[30rem] mt-1 max-h-[22rem] overflow-y-auto rounded-lg border border-white/10 bg-[#0d0d0d] shadow-2xl p-3"
        >
          <button
            type="button"
            onClick={() => pick("")}
            className="mb-3 px-2.5 py-1 rounded text-xs border border-white/10 text-zinc-300 hover:border-red-500/40 hover:text-red-400"
          >
            Clear slot
          </button>
          {ITEM_ROLES.map((g) => (
            <div key={g.role} className="mb-3 last:mb-0">
              <span className="block text-xs font-bold tracking-widest uppercase text-zinc-400 mb-1.5">{g.role}</span>
              <div className="grid grid-cols-2 gap-1.5">
                {g.items.map((id) => {
                  const it = ITEMS[id];
                  const reason = id === value ? null : blockReason(id, slots, index);
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={!!reason}
                      onClick={() => pick(id)}
                      aria-pressed={id === value}
                      className={`text-left rounded-md border px-2.5 py-1.5 transition-colors ${
                        id === value
                          ? "border-blue-500/60 bg-blue-500/10"
                          : reason
                            ? "border-white/5 opacity-60 cursor-not-allowed"
                            : "border-white/10 hover:border-blue-500/40 hover:bg-white/5"
                      }`}
                    >
                      <span className="block text-sm text-zinc-100 truncate">{it.name}</span>
                      <span className={`block text-xs truncate ${reason ? "text-amber-300/90" : "text-zinc-400"}`}>
                        {reason ?? statLine(it)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
