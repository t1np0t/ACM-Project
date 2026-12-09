"use client"

import Link from "next/link";
import { usePathname } from "next/navigation" 
import Icon from "@/components/ui/icons"

export default function Sidebar() {
    const pathname = usePathname();
    return (
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-49 flex-col overflow-y-auto border-r px-4 lg:flex border-[#dce5f1] bg-[#ffffff]">
        <Link
          href="/dashboard"
          className="ml-7 mb-8 mt-6 text-[28px] font-sans text-black flex items-center gap-2 tracking-tight"
        >
          <span className="h-9 w-9 flex items-center justify-center rounded-lg bg-[#284dce] text-white">
            <Icon name="book" />
          </span>
          Shelf
        </Link>
        <nav className="space-y-2">
          {[
            ["dashboard", "Dashboard", "/dashboard"],
            ["search", "Search", "/search"], // replace with correct page later
            ["clock", "Recently Viewed", "/recently-viewed"],
            ["book", "Saved Books", "/saved-books"],
            ["sparkle", "AI Chat", "/ai-chat-bot"],
            ["notes", "Notes", "/notes"],
          ].map(([icon, label, href]) => {
            const currentSection = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={label}
                href={href}
                className={`flex h-10 items-center gap-4 rounded-lg px-3.5 text-xs transition-colors ${currentSection ? "bg-[#eaf0ff] text-[#214cdf]" : "hover:bg-[#f3f6fb] text-[#6f819f]"}`}
              >
                <Icon name={icon} />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>
    );
}
