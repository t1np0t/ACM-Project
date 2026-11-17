/* eslint-disable @next/next/no-img-element -- Open Library serves these remote book covers directly. */
"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

// Keep the temporary theme local to this dashboard; refreshing restores light mode.
const themeColors = {
  canvas: ["#f3f6fb", "#0c1524"],
  surface: ["#ffffff", "#152238"],
  foreground: ["#162f53", "#e4edfc"],
  border: ["#dce5f1", "#30415b"],
  muted: ["#798ba6", "#a7b7d0"],
  navigation: ["#6f819f", "#a7b7d0"],
  highlight: ["#eaf0ff", "#203456"],
  link: ["#1648e8", "#93b4ff"],
  active: ["#214cdf", "#93b4ff"],
  searchIcon: ["#2450db", "#93b4ff"],
  greenSurface: ["#e4f4eb", "#193e36"],
  greenText: ["#12835a", "#9ee7c3"],
  progressTrack: ["#e1e8f0", "#30415b"],
  progress: ["#21865a", "#77d5ab"],
} as const;

const books = [ // place holders
  { title: "The Creative Act", author: "Rick Rubin", isbn: "9780593652886" },
  { title: "The Midnight Library", author: "Matt Haig", isbn: "9780525559474" },
  { title: "Tomorrow, and Tomorrow, and Tomorrow", author: "Gabrielle Zevin", isbn: "9780593321201" },
  { title: "The Overstory", author: "Richard Powers", isbn: "9780393356687" },
  { title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", isbn: "9781571313560" },
  { title: "Piranesi", author: "Susanna Clarke", isbn: "9781635575637" },
];
type Book = (typeof books)[number];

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

function Cover({ book, className }: { book: Book; className: string }) {
  return <img src={`https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`} alt={`${book.title} book cover`} width="100" height="150" className={`rounded-[2px] object-cover shadow-[1px_4px_7px_#0003] ${className}`} />;
}

function BookLink({ book, children, className = "" }: { book: Book; children: ReactNode; className?: string }) {
  return <a href={`https://openlibrary.org/isbn/${book.isbn}`} className={className}>{children}</a>;
}

function SectionLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} className="flex items-center gap-2 text-xs font-medium text-[var(--dashboard-link)] hover:underline">{children}<Icon name="arrow" className="h-3.5 w-3.5" /></a>;
}

export default function Test() {
  const [darkMode, setDarkMode] = useState(false);
  const themeStyle = {
    colorScheme: darkMode ? "dark" : "light",
    ...Object.fromEntries(Object.entries(themeColors).map(([name, colors]) => [
      `--dashboard-${name}`, colors[darkMode ? 1 : 0],
    ])),
  } as CSSProperties;

  return (
    <div style={themeStyle} className="min-h-screen bg-[var(--dashboard-canvas)] font-sans text-[var(--dashboard-foreground)] lg:pl-[196px]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[196px] flex-col border-r border-[var(--dashboard-border)] bg-[var(--dashboard-surface)] px-4 lg:flex">
        <a href="/dashboard" className="mb-8 mt-5 flex items-center gap-2.5 px-2 text-[28px] tracking-[-1px]"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#284dce] text-white"><Icon name="book" /></span>test</a>
        <nav aria-label="Main navigation" className="space-y-2">
          {[
            ["dashboard", "Dashboard", "/dashboard"],
            ["search", "Search", "#book-search"],
            ["clock", "Recently Viewed", "#recently-explored"],
            ["sparkle", "AI chat bot", "#book-assistant"],
            ["notes", "Notes", "#reading-list"],
          ].map(([icon, label, href], index) => <a key={label} href={href} aria-current={index === 0 ? "page" : undefined} className={`flex h-[43px] items-center gap-3 rounded-lg px-3.5 text-xs transition-colors ${index === 0 ? "bg-[var(--dashboard-highlight)] text-[var(--dashboard-active)]" : "text-[var(--dashboard-navigation)] hover:bg-[var(--dashboard-canvas)]"}`}><Icon name={icon} />{label}</a>)}
        </nav>
        <button
          type="button"
          aria-pressed={darkMode}
          onClick={() => setDarkMode(mode => !mode)}
          className="mt-5 flex h-[43px] items-center gap-3 rounded-lg border border-[var(--dashboard-border)] px-3.5 text-xs text-[var(--dashboard-foreground)] transition-colors hover:bg-[var(--dashboard-canvas)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dashboard-link)]"
        >
          <span aria-hidden="true" className="text-lg">{darkMode ? "☀" : "☾"}</span>
          {darkMode ? "Light mode" : "Dark mode"}
        </button>
        <div className="mt-auto mb-4 flex items-center gap-2.5 text-xs"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dashboard-highlight)] text-[var(--dashboard-active)]">JD</span>John Doe</div>
      </aside>
      <header className="flex h-[66px] items-center justify-between border-b border-[var(--dashboard-border)] bg-[var(--dashboard-surface)] px-5 sm:px-[30px]">
        <span className="text-sm">Dashboard</span>
        <div className="flex items-center gap-5 text-[11px] text-[var(--dashboard-muted)]"><span>Welcome back, John</span><span className="h-5 border-l border-[var(--dashboard-border)]" /><span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[var(--dashboard-highlight)] text-[var(--dashboard-active)]">JD</span></div>
      </header>
      <main className="mx-auto max-w-[1500px] px-5 pt-[26px] pb-[52px] sm:px-[30px]">
        <section className="rounded-2xl bg-[var(--dashboard-highlight)] px-6 py-6">
          <h1 className="text-[25px] leading-tight font-bold tracking-[-1px] sm:text-[30px]">Your next great read starts here.</h1>
          <p className="mt-1.5 text-xs text-[var(--dashboard-muted)]">Millions of books. Multiple catalogs. One unified search.</p>
          <form id="book-search" action="https://openlibrary.org/search" method="get" className="mt-4 flex min-h-[59px] items-center gap-3 rounded-lg border border-[var(--dashboard-border)] bg-[var(--dashboard-surface)] p-[7px] pl-5 focus-within:ring-2 focus-within:ring-[#284dce]/30">
            <Icon name="search" className="shrink-0 text-[var(--dashboard-searchIcon)]" />
            <input aria-label="Search by title, author, or ISBN" name="q" required placeholder="Search by title, author, or ISBN" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--dashboard-muted)]" />
            <button type="submit" className="min-h-[43px] shrink-0 rounded-lg bg-[#284dce] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1c3daa] sm:px-[22px]">Search books</button>
          </form>
        </section>
        <section id="recently-explored" className="mt-[23px] scroll-mt-6">
          <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-base">Recently explored <span className="ml-1.5 hidden text-[10px] text-[var(--dashboard-muted)] sm:inline">Your latest finds</span></h2><SectionLink href="https://openlibrary.org/account/books">View recent</SectionLink></div>
          <div className="grid gap-4 md:grid-cols-3">
            {books.slice(0, 3).map((book, index) => <BookLink key={book.isbn} book={book} className="flex min-h-[153px] items-center gap-4 rounded-[15px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface)] p-[15px] transition-shadow hover:shadow-md"><Cover book={book} className="h-[113px] w-[74px] shrink-0" /><div><h3 className="text-sm leading-[19px]">{book.title}</h3><p className="mt-1.5 text-[11px] text-[var(--dashboard-muted)]">{book.author}</p><p className="mt-1 text-[9px] text-[var(--dashboard-link)]">{index === 1 ? "Open Library" : "Google Books"}</p><p className="mt-1 text-[9px] text-[var(--dashboard-muted)]">{index === 0 ? "2 hours ago" : "Yesterday"}</p></div></BookLink>)}
          </div>
        </section>
        <div className="mt-[23px] grid gap-6 xl:grid-cols-[minmax(0,2.36fr)_minmax(0,1fr)]">
          <section>
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg">Picked for you <span className="ml-1 hidden text-[10px] text-[var(--dashboard-muted)] sm:inline">Inspired by your shelf</span></h2><SectionLink href="https://openlibrary.org/subjects/nature">Explore more</SectionLink></div>
            <div className="min-h-[262px] rounded-[15px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface)] p-5">
              <div className="flex flex-col gap-[23px] sm:flex-row sm:items-center">
                <div className="flex h-[170px] w-[137px] shrink-0 items-center justify-center rounded-lg bg-[var(--dashboard-greenSurface)]"><Cover book={books[3]} className="h-[141px] w-[91px]" /></div>
                <div><span className="inline-block rounded-full bg-[var(--dashboard-greenSurface)] px-2.5 py-1 text-[8px] font-semibold text-[var(--dashboard-greenText)]">FOR YOUR LOVE OF NATURE WRITING</span><h3 className="mt-2 text-2xl font-bold tracking-[-0.6px]">The Overstory</h3><p className="mt-1.5 text-[11px] text-[var(--dashboard-muted)]">Richard Powers</p><p className="mt-2 text-xs leading-[19px] text-[var(--dashboard-muted)]">Because you saved Braiding Sweetgrass. Discover an interconnected world of trees, people, and the stories that bind them.</p><BookLink book={books[3]} className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[var(--dashboard-link)]">Explore this book <Icon name="arrow" className="h-3.5 w-3.5" /></BookLink></div>
              </div>
              <div className="mt-[19px] flex flex-wrap items-center gap-2 text-[8px]"><span className="mr-1 text-[10px] text-[var(--dashboard-muted)]">Your interests</span>{["Nature writing", "Literary fiction", "Creativity"].map(tag => <span key={tag} className="rounded-full bg-[var(--dashboard-canvas)] px-2.5 py-1.5">{tag}</span>)}</div>
            </div>
          </section>
          <section id="reading-list" className="scroll-mt-6">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg">Your reading list <span className="ml-1 text-[10px] text-[var(--dashboard-muted)]">12</span></h2><SectionLink href="https://openlibrary.org/account/books">View all</SectionLink></div>
            <div className="min-h-[262px] rounded-[15px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface)] px-[18px] py-[18px]">
              {[books[0], books[4], books[5]].map((book, index) => <div key={book.isbn} className={`flex items-center gap-3 ${index === 0 ? "mb-4 border-b border-[var(--dashboard-border)] pb-4" : index === 1 ? "mb-4" : ""}`}><BookLink book={book} className="shrink-0"><Cover book={book} className="h-[53px] w-[35px]" /></BookLink><div className="min-w-0 flex-1"><BookLink book={book} className="text-xs font-semibold">{book.title}</BookLink><p className="mt-0.5 text-[9px] text-[var(--dashboard-muted)]">{book.author}</p>{index === 0 ? <div className="mt-1 flex items-center gap-2"><div role="progressbar" aria-label="The Creative Act reading progress" aria-valuenow={42} aria-valuemin={0} aria-valuemax={100} className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--dashboard-progressTrack)]"><div className="h-full w-[42%] rounded-full bg-[var(--dashboard-progress)]" /></div><span className="text-[8px] text-[var(--dashboard-progress)]">42%</span></div> : <p className="mt-0.5 text-[9px] text-[var(--dashboard-muted)]">Want to read</p>}</div><BookLink book={book} className="self-center px-0.5 text-sm text-[var(--dashboard-muted)]"><span aria-label={`View ${book.title}`}>···</span></BookLink></div>)}
            </div>
          </section>
        </div>
        <section id="book-assistant" className="mt-[23px] max-w-[326px] scroll-mt-6 rounded-[14px] bg-[#142e52] px-[21px] py-5 text-white">
          <h2 className="flex items-center gap-2 text-base"><Icon name="sparkle" className="text-[#9ee7c3]" />Meet your book assistant</h2>
          <p className="mt-2.5 text-xs leading-[19px] text-[#bfcee1]">Get a recommendation, explore an idea, or talk through your latest read.</p>
          <a href="https://chatgpt.com/?q=Help%20me%20find%20my%20next%20great%20book.%20I%20like%20nature%20writing%2C%20literary%20fiction%2C%20and%20creativity." className="mt-2.5 inline-flex items-center gap-3 rounded-lg bg-[#9ee7c3] px-3 py-[7px] text-[11px] text-[#142e52] transition-colors hover:bg-[#b8f3d5]">Start a conversation <span aria-hidden="true">↗</span></a>
        </section>
      </main>
    </div>
  );
}

