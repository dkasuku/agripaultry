"use client";

import Link from "next/link";
import { useState } from "react";
import { menuItems } from "@/lib/nav";

export function MegaMenu() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return <nav className="bg-[#147243] text-white" onMouseLeave={() => setOpenMenu(null)}>
    <div className="mx-auto flex max-w-7xl items-center gap-1 px-5 py-0">
      <Link href="/shop" className="flex shrink-0 items-center px-3 py-3 text-[11px] font-bold uppercase tracking-wider hover:bg-[#0d5933]">Shop all</Link>
      {menuItems.map((item) => (
        <div key={item.slug} className="relative" onMouseEnter={() => setOpenMenu(item.slug)}>
          <Link href={`/categories/${encodeURIComponent(item.slug)}`} className="flex items-center gap-1 whitespace-nowrap px-3 py-3 text-[11px] font-bold uppercase tracking-wider hover:bg-[#0d5933]">{item.name}<span className="text-[8px] opacity-60">▾</span></Link>
          {openMenu === item.slug && (
            <div className="absolute left-0 top-full z-50 min-w-56 rounded-b-xl border border-[#0d5933] bg-white py-2 text-[#17251f] shadow-2xl">
              <p className="px-4 pb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#18864e]">{item.name}</p>
              {item.subcategories.map((sub) => (
                <Link key={sub.slug} href={`/categories/${encodeURIComponent(sub.slug)}`} className="block px-4 py-2 text-xs font-semibold text-[#345140] hover:bg-[#f0fdf4] hover:text-[#147243]">{sub.name}</Link>
              ))}
              <Link href={`/categories/${encodeURIComponent(item.slug)}`} className="mt-1 block border-t border-[#e2ece4] px-4 pt-2 text-[10px] font-black uppercase tracking-wider text-[#147243] hover:text-[#0d5933]">Browse all {item.name} →</Link>
            </div>
          )}
        </div>
      ))}
      <a href="#help" className="ml-auto whitespace-nowrap px-3 py-3 text-[11px] font-bold uppercase tracking-wider text-[#c9f7d1] hover:text-white">Support</a>
    </div>
  </nav>;
}
