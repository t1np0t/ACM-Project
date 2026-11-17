import Link from "next/link";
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

export default function NotesPage() {
  return (
    <div className="min-h-screen bg-[#f3f6fb] font-sans text-[#162f53] [color-scheme:light] pl-[76px] sm:pl-[220px]">
      <aside className="fixed inset-y-0 left-0 z-20 flex w-[76px] flex-col border-r border-[#dce5f1] bg-white px-3 sm:w-[220px] sm:px-[18px]">
        <Link href="/dashboard" aria-label="name home" className="mt-[22px] mb-[35px] flex h-9 items-center justify-center gap-2.5 sm:justify-start sm:px-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#284dce] text-white">
            <Icon name="book" className="h-5 w-5" />
          </span>
          <span className="hidden text-[30px] tracking-[-1px] sm:inline">name</span>
        </Link>
        <nav aria-label="Main navigation" className="space-y-2">
          {[
            ["dashboard", "Dashboard", "/dashboard"],
            ["search", "Search", "/search"],
            ["clock", "Recently Viewed", "/recently-viewed"],
            ["sparkle", "AI chat bot", "/ai-chat-bot"],
            ["notes", "Notes", "/notes"],
          ].map(([icon, label, href]) => (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={href === "/notes" ? "page" : undefined}
              className={`flex h-12 items-center justify-center gap-3.5 rounded-[10px] text-[13px] transition-colors sm:justify-start sm:px-4 ${href === "/notes" ? "bg-[#eaf0ff] text-[#214cdf]" : "text-[#6f819f] hover:bg-[#f3f6fb]"}`}
            >
              <Icon name={icon} className="shrink-0" />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto mb-[17px] flex items-center justify-center gap-3 pt-6 text-[13px] sm:justify-start">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eaf0ff] text-xs font-medium text-[#214cdf]">JD</span>
          <span className="hidden sm:inline">John Doe</span>
        </div>
      </aside>

      <header aria-label="Top bar" className="flex h-[73px] items-center justify-end border-b border-[#dce5f1] bg-white px-5 sm:px-[26px]">
        <div className="flex items-center gap-[22px] text-[13px] text-[#798ba6]">
          <span>Welcome back, John</span>
          <span aria-hidden="true" className="h-[22px] border-l border-[#dce5f1]" />
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf0ff] text-xs font-medium text-[#214cdf]" aria-label="John Doe">JD</span>
        </div>
      </header>

      <main aria-label="Notes" className="min-h-[calc(100vh-73px)] px-4 pt-[30px] pb-8 sm:pr-[26px] sm:pl-[34px]">
      </main>
    </div>
  );
}

