"use client"

import Sidebar from "@/components/ui/sidebar";
import Topbar from "@/components/ui/topbar";
import type { ReactNode } from "react";

function Icon({ name, className = "" }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    book: <><path d="M12 5C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Z" /><path d="M12 5v15" /></>,
    dashboard: <><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /></>,
    search: <><circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 6v6h5" /></>,
    sparkle: <><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" /><path d="M20 2v4m-2-2h4M3 18v4m-2-2h4" /></>,
    notes: <path d="M10 4H4v17h15v-7M2 8h4M2 12h4M2 16h4m5-4 8-9 3 3-8 9-4 1 1-4Z" />,
  };

  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function Dashboard() {
    return (
      <div className="min-h-screen bg-[#f3f6fb] lg:pl-49">
        <Topbar />
        <Sidebar />
        <main
          aria-label="Search"
          className="min-h-[calc(100vh-73px)] px-4 pt-[30px] pb-8 sm:pr-[26px] sm:pl-[34px]"
        >
          <section
            aria-label="Book search"
            className="rounded-2xl bg-[#eaf0ff] px-4 py-7 sm:px-7"
          >
            <form
              action="/search"
              method="get"
              role="search"
              className="flex min-h-[66px] items-center gap-4 rounded-lg border border-[#dce5f1] bg-white py-[7px] pr-[7px] pl-5 focus-within:ring-2 focus-within:ring-[#284dce]/30"
            >
              <Icon name="search" className="h-5 w-5 shrink-0 text-[#214cdf]" />
              <input
                type="search"
                name="q"
                aria-label="Search by title, author, or ISBN"
                placeholder="Search by title, author, or ISBN"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#162f53] outline-none placeholder:text-[#798ba6] sm:text-base"
              />
              <button
                type="submit"
                aria-label="Search books"
                className="flex h-[49px] w-[49px] shrink-0 items-center justify-center rounded-[10px] bg-[#284dce] text-white transition-colors hover:bg-[#1c3daa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#284dce]"
              >
                <Icon name="search" className="h-7 w-7" />
              </button>
            </form>
          </section>
        </main>
      </div>
    );
}

