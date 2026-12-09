"use client"

import Sidebar from "@/components/ui/sidebar";
import Topbar from "@/components/ui/topbar";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { MAX_RECENT_BOOKS, parseRecentBooks, readRecentBooksSnapshot, recordViewedBook, subscribeToRecentBooks, type Book } from "@/lib/recently-viewed";

export default function RecentlyViewed() {
    const snapshot = useSyncExternalStore(subscribeToRecentBooks, readRecentBooksSnapshot, () => null);
    const books = useMemo(() => parseRecentBooks(snapshot), [snapshot]);
    const [message, setMessage] = useState("");

    function rememberBook(book: Book) {
        if (!recordViewedBook(book)) setMessage("Your browser couldn't update recently viewed books.");
    }

    return (
        <div className="min-h-screen bg-[#f3f6fb] lg:pl-49">
          <Topbar/>
          <Sidebar/>
          <main aria-label="Recently viewed books" className="px-5 py-7 text-[#162f53] sm:px-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold">Recently Viewed</h1>
              <span className="text-sm text-[#6f819f]">{books.length} / {MAX_RECENT_BOOKS} books</span>
            </div>
            <p role="status" className="mt-3 min-h-5 text-sm text-[#6f819f]">
              {snapshot === null ? "Loading recently viewed books..." : snapshot === "unavailable" ? "Browser storage is unavailable. Allow local storage to keep recently viewed books." : message}
            </p>
            {snapshot !== null && snapshot !== "unavailable" && books.length === 0 && (
              <div className="mt-6 rounded-xl border border-dashed border-[#dce5f1] bg-white p-10 text-center">
                <p>No recently viewed books yet.</p>
                <p className="mt-2 text-sm text-[#6f819f]">Open a result using “View on Google Books” on the search page to add it here.</p>
                <Link href="/search" className="mt-4 inline-block text-sm font-medium text-[#284dce] hover:underline">Search for books</Link>
              </div>
            )}
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {books.map((book, index) => (
                <article key={book.id || book.infoLink} className="flex min-w-0 flex-col gap-5 rounded-xl border border-[#dce5f1] bg-white p-5 sm:flex-row">
                  {book.thumbnail ? <Image src={book.thumbnail} alt={`${book.title} cover`} width={96} height={144} unoptimized className="h-36 w-24 shrink-0 rounded object-contain" /> : <div className="flex h-36 w-24 shrink-0 items-center justify-center rounded bg-[#eaf0ff] p-2 text-center text-xs text-[#6f819f]">No cover available</div>}
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold [overflow-wrap:anywhere]">{book.title}</h2>
                    <p className="mt-1 text-sm text-[#6f819f]">{book.authors.join(", ") || "Unknown author"}</p>
                    {book.publishedDate && <p className="mt-1 text-xs text-[#6f819f]">Published: {book.publishedDate}</p>}
                    {book.infoLink && <a href={book.infoLink} target="_blank" rel="noopener noreferrer" onClick={() => rememberBook(book)} onAuxClick={event => { if (event.button === 1) rememberBook(book); }} className="mt-3 inline-block text-sm font-medium text-[#284dce] hover:underline">View on Google Books ↗</a>}
                  </div>
                </article>
              ))}
            </div>
          </main>
        </div>
    )
}
