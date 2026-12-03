"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import Sidebar from "@/components/ui/sidebar";
import Topbar from "@/components/ui/topbar";
import Icon from "@/components/ui/icons";
import { parseRecentBooks, readRecentBooksSnapshot, recordViewedBook, subscribeToRecentBooks, type Book } from "@/lib/recently-viewed";

export default function Dashboard() {
    const snapshot = useSyncExternalStore(subscribeToRecentBooks, readRecentBooksSnapshot, () => null);
    const recentBooks = useMemo(() => parseRecentBooks(snapshot).slice(0, 3), [snapshot]);
    const [message, setMessage] = useState("");
    const [query, setQuery] = useState("");
    const [searchType, setSearchType] = useState("title");
    const searchLabels: Record<string, string> = {
        title: "Search by book title",
        author: "Search by author name",
        genre: "Search by genre, e.g. fantasy",
        all: "Search by title, author, or ISBN",
    };

    function rememberBook(book: Book) {
        if (!recordViewedBook(book)) setMessage("Your browser couldn't update recently viewed books.");
    }

    return (
        <div className="min-h-screen bg-[#f3f6fb] font-sans text-[#162f53] [color-scheme:light] lg:pl-49">
            <Topbar />
            <Sidebar />
            <main className="mx-auto max-w-[1500px] px-5 pt-[26px] pb-[52px] sm:px-[30px]">
                <section className="rounded-2xl bg-[#eaf0ff] px-6 py-6">
                    <h1 className="text-[25px] leading-tight font-bold tracking-[-1px] sm:text-[30px]">Your next great read starts here.</h1>
                    <p className="mt-1.5 text-xs text-[#798ba6]">Millions of books. Multiple catalogs. One unified search.</p>
                    <form id="book-search" action="/search" method="get" role="search" className="mt-4 flex min-h-[66px] flex-wrap items-center gap-3 rounded-lg border border-[#dce5f1] bg-white py-[7px] pr-[7px] pl-5 focus-within:ring-2 focus-within:ring-[#284dce]/30">
                        <label htmlFor="search-type" className="sr-only">Search by</label>
                        <select
                            id="search-type"
                            name="type"
                            value={searchType}
                            onChange={event => setSearchType(event.target.value)}
                            className="min-h-10 w-full rounded-md border border-[#dce5f1] bg-white px-3 text-sm text-[#162f53] focus:outline-2 focus:outline-[#284dce] sm:w-auto"
                        >
                            <option value="title">Book title</option>
                            <option value="author">Author</option>
                            <option value="genre">Genre</option>
                            <option value="all">All fields / ISBN</option>
                        </select>
                        <input type="search" name="q" value={query} onChange={event => setQuery(event.target.value)} aria-label={searchLabels[searchType]} required maxLength={300} placeholder={searchLabels[searchType]} className="min-w-0 flex-1 bg-transparent text-sm text-[#162f53] outline-none placeholder:text-[#798ba6] sm:text-base" />
                        <button type="submit" aria-label="Search books" disabled={!query.trim()} className="flex h-[49px] w-[49px] shrink-0 items-center justify-center rounded-[10px] bg-[#284dce] text-white transition-colors hover:bg-[#1c3daa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#284dce] disabled:cursor-not-allowed disabled:opacity-50">
                            <Icon name="search" className="h-7 w-7" />
                        </button>
                    </form>
                </section>

                <section id="recently-explored" className="mt-[23px] scroll-mt-6">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h2 className="text-base">Recently explored <span className="ml-1.5 hidden text-[10px] text-[#798ba6] sm:inline">Your latest finds</span></h2>
                        <Link href="/recently-viewed" className="flex items-center gap-2 text-xs font-medium text-[#1648e8] hover:underline">View recent <Icon name="arrow" className="h-3.5 w-3.5" /></Link>
                    </div>
                    {snapshot === null ? <p role="status" className="rounded-xl border border-[#dce5f1] bg-white p-6 text-sm text-[#798ba6]">Loading recently explored books...</p>
                        : snapshot === "unavailable" ? <p role="status" className="rounded-xl border border-[#dce5f1] bg-white p-6 text-sm text-[#798ba6]">Browser storage is unavailable. Allow local storage to see recently explored books.</p>
                        : recentBooks.length === 0 ? <div className="rounded-xl border border-dashed border-[#dce5f1] bg-white p-6 text-sm text-[#798ba6]">Your recently viewed books will appear here. <Link href="/search" className="text-[#1648e8] hover:underline">Find your next read.</Link></div>
                        : <div className="grid gap-4 md:grid-cols-3">
                            {recentBooks.map((book, index) => (
                                <Link key={book.id || book.infoLink} href={book.infoLink ?? `/search?${new URLSearchParams({ q: book.title, type: "title" })}`} target={book.infoLink ? "_blank" : undefined} rel={book.infoLink ? "noopener noreferrer" : undefined} onClick={() => rememberBook(book)} onAuxClick={event => { if (event.button === 1) rememberBook(book); }} className="flex min-h-[153px] items-center gap-4 rounded-[15px] border border-[#dce5f1] bg-white p-[15px] transition-shadow hover:shadow-md">
                                    {book.thumbnail ? <Image src={book.thumbnail} alt={`${book.title} cover`} width={74} height={113} unoptimized className="h-[113px] w-[74px] shrink-0 rounded-[2px] object-contain shadow-md" /> : <span className="flex h-[113px] w-[74px] shrink-0 items-center justify-center rounded bg-[#eaf0ff] p-2 text-center text-[10px] text-[#798ba6]">No cover available</span>}
                                    <div className="min-w-0">
                                        <h3 className="text-sm leading-[19px] [overflow-wrap:anywhere]">{book.title}</h3>
                                        <p className="mt-1.5 text-[11px] text-[#798ba6]">{book.authors.join(", ") || "Unknown author"}</p>
                                        <p className="mt-1 text-[9px] text-[#1648e8]">Google Books</p>
                                        {index === 0 && <p className="mt-1 text-[9px] text-[#798ba6]">Most recently viewed</p>}
                                    </div>
                                </Link>
                            ))}
                        </div>}
                    {message && <p role="status" className="mt-2 text-xs text-[#798ba6]">{message}</p>}
                </section>

                <section className="mt-[23px]">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-lg">Picked for you <span className="ml-1 hidden text-[10px] text-[#798ba6] sm:inline">Inspired by your shelf</span></h2>
                        <a href="https://openlibrary.org/subjects/nature" className="flex items-center gap-2 text-xs font-medium text-[#1648e8] hover:underline">Explore more <Icon name="arrow" className="h-3.5 w-3.5" /></a>
                    </div>
                    <div className="min-h-[262px] rounded-[15px] border border-[#dce5f1] bg-white p-5">
                        <div className="flex flex-col gap-[23px] sm:flex-row sm:items-center">
                            <div className="flex h-[170px] w-[137px] shrink-0 items-center justify-center rounded-lg bg-[#e4f4eb]">
                                <Image src="https://covers.openlibrary.org/b/isbn/9780393356687-M.jpg" alt="The Overstory book cover" width={91} height={141} unoptimized className="h-[141px] w-[91px] rounded-[2px] object-cover shadow-md" />
                            </div>
                            <div>
                                <span className="inline-block rounded-full bg-[#e4f4eb] px-2.5 py-1 text-[8px] font-semibold text-[#12835a]">FOR YOUR LOVE OF NATURE WRITING</span>
                                <h3 className="mt-2 text-2xl font-bold tracking-[-0.6px]">The Overstory</h3>
                                <p className="mt-1.5 text-[11px] text-[#798ba6]">Richard Powers</p>
                                <p className="mt-2 text-xs leading-[19px] text-[#798ba6]">Because you saved Braiding Sweetgrass. Discover an interconnected world of trees, people, and the stories that bind them.</p>
                                <a href="https://openlibrary.org/isbn/9780393356687" className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[#1648e8] hover:underline">Explore this book <Icon name="arrow" className="h-3.5 w-3.5" /></a>
                            </div>
                        </div>
                        <div className="mt-[19px] flex flex-wrap items-center gap-2 text-[8px]">
                            <span className="mr-1 text-[10px] text-[#798ba6]">Your interests</span>
                            {["Nature writing", "Literary fiction", "Creativity"].map(tag => <span key={tag} className="rounded-full bg-[#f3f6fb] px-2.5 py-1.5">{tag}</span>)}
                        </div>
                    </div>
                </section>

                <section id="book-assistant" className="mt-[23px] max-w-[326px] scroll-mt-6 rounded-[14px] bg-[#142e52] px-[21px] py-5 text-white">
                    <h2 className="flex items-center gap-2 text-base"><Icon name="sparkle" className="text-[#9ee7c3]" />Meet your book assistant</h2>
                    <p className="mt-2.5 text-xs leading-[19px] text-[#bfcee1]">Get a recommendation, explore an idea, or talk through your latest read.</p>
                    <a href="/ai-chat-bot" className="mt-2.5 inline-flex items-center gap-3 rounded-lg bg-[#9ee7c3] px-3 py-[7px] text-[11px] text-[#142e52] transition-colors hover:bg-[#b8f3d5]">Start a conversation <span aria-hidden="true">↗</span></a>
                </section>
            </main>
        </div>
    );
}
