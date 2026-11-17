import Link from "next/link";
import type { ReactNode } from "react";

function Icon({ name, className = "" }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    book: <><path d="M12 5C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Z" /><path d="M12 5v15" /></>,
    dashboard: <><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /></>,
    search: <><circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 6v6h5" /></>,
    sparkle: <><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" /><path d="M20 2v4m-2-2h4M3 18v4m-2-2h4" /></>,
    notes: <><path d="M10 4H4v17h15v-7M2 8h4M2 12h4M2 16h4m5-4 8-9 3 3-8 9-4 1 1-4Z" /></>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  };
  return <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.arrow}</svg>;
}

export default function Sidebar() {
    return (
        <aside className='fixed inset-y-0 left-0 z-20 hidden w-49 flex-col overflow-y-auto border-r px-4 lg:flex border-[#dce5f1] bg-[#ffffff]'>
            <Link href='/dashboard' className="ml-7 mb-8 mt-6 text-[28px] font-sans text-black flex items-center gap-2 tracking-tight">
                <span className='h-9 w-9 flex items-center justify-center rounded-lg bg-[#284dce] text-white'><Icon name='book'/></span>
                test
            </Link>
            <nav className="space-y-2">
                {[
                    ["dashboard", "Dashboard", "/dashboard"],
                    ["search", "Search", "/search"], // replace with correct page later
                    ["clock", "Recently Viewed", "/recently-viewed"],
                    ['sparkle', "AI Chat", "/ai-chat-bot"],
                    ["notes", "Notes", "/notes"]
                ].map(([icon, label, href], index) => 
                    <Link key={label} href={href} className={`flex h-10 items-center gap-4 rounded-lg px-3.5 text-xs transition-colors ${index === 0 ? "bg-[#eaf0ff] text-[#214cdf]" : "hover:bg-[#f3f6fb] text-[#6f819f]"}`}>
                        <Icon name={icon}/>{label}
                    </Link>
                )}
            </nav>
        </aside>
    )
}
