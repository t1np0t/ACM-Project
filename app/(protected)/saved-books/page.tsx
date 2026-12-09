"use client"

import Sidebar from "@/components/ui/sidebar";
import Topbar from "@/components/ui/topbar";
import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/ui/icons";
import { useMemo, useState, useSyncExternalStore } from "react";
import { MAX_SAVED_BOOKS, parseSavedBooks, readSavedBooksSnapshot, recordViewedBook, removeSavedBook, subscribeToSavedBooks, type Book } from "@/lib/recently-viewed";

export default function SavedBooks() {
    const snapshot = useSyncExternalStore(subscribeToSavedBooks, readSavedBooksSnapshot, () => null);
    const books = useMemo(() => parseSavedBooks(snapshot), [snapshot]);
    const [message, setMessage] = useState("");

    function removeBook(book: Book) {
        if (!window.confirm(`Remove “${book.title}” from Saved Books?`)) return;
        setMessage(removeSavedBook(book) ? "" : "Your browser couldn't remove this book. Please try again.");
    }

    function rememberBook(book: Book) {
        if (!recordViewedBook(book)) setMessage("The book link will open, but your browser couldn't update Recently Viewed.");
    }

    return (
        <div className="min-h-screen bg-[#f3f6fb] lg:pl-49">
            <Topbar/>
            <Sidebar/>
            <main aria-label="Saved books" className="px-5 py-7 text-[#162f53] sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">Saved Books</h1>
                        <p className="mt-2 text-sm text-[#6f819f]">Keep your next reads here. Saved books stay until you remove them.</p>
                    </div>
                    <span className="rounded-full bg-[#eaf0ff] px-3 py-1.5 text-xs font-medium text-[#284dce]">{books.length} / {MAX_SAVED_BOOKS} saved</span>
                </div>
                <p role="status" className="mt-4 min-h-5 text-sm text-[#6f819f]">
                    {snapshot === null ? "Loading saved books..." : snapshot === "unavailable" ? "Browser storage is unavailable. Allow local storage to save books." : message}
                </p>
                {snapshot !== null && snapshot !== "unavailable" && books.length === 0 && (
                    <div className="mt-6 rounded-xl border border-dashed border-[#dce5f1] bg-white p-10 text-center">
                        <h2 className="font-semibold">Your next great read belongs here.</h2>
                        <p className="mt-2 text-sm text-[#6f819f]">Use the Save book button on a search result to start your collection.</p>
                        <Link href="/search" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#284dce] px-4 py-2 text-sm font-medium text-white hover:bg-[#1c3daa]"><Icon name="search" className="h-4 w-4" />Find books</Link>
                    </div>
                )}
                <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {books.map(book => (
                        <article key={book.id || book.infoLink} className="flex min-w-0 flex-col rounded-xl border border-[#dce5f1] bg-white p-5 shadow-sm">
                            <div className="flex flex-1 flex-col gap-4 sm:flex-row">
                                {book.thumbnail ? <Image src={book.thumbnail} alt={`${book.title} cover`} width={96} height={144} unoptimized className="h-36 w-24 shrink-0 rounded object-contain" /> : <div className="flex h-36 w-24 shrink-0 items-center justify-center rounded bg-[#eaf0ff] p-2 text-center text-xs text-[#6f819f]">No cover available</div>}
                                <div className="min-w-0">
                                    <h2 className="text-lg font-semibold [overflow-wrap:anywhere]">{book.title}</h2>
                                    <p className="mt-2 text-sm text-[#6f819f]">{book.authors.join(", ") || "Unknown author"}</p>
                                    {book.publishedDate && <p className="mt-2 text-xs text-[#6f819f]">Published: {book.publishedDate}</p>}
                                </div>
                            </div>
                            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#eaf0ff] pt-4">
                                <button type="button" onClick={() => removeBook(book)} aria-label={`Remove ${book.title} from saved books`} className="inline-flex min-h-10 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">Remove</button>
                                {book.infoLink && <a href={book.infoLink} target="_blank" rel="noopener noreferrer" onClick={() => rememberBook(book)} onAuxClick={event => { if (event.button === 1) rememberBook(book); }} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#dce5f1] bg-white px-3 py-2 text-xs font-medium text-[#284dce] transition-colors hover:border-[#b8c8ef] hover:bg-[#eaf0ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#284dce]">View on Google Books <span aria-hidden="true">↗</span></a>}
                            </div>
                        </article>
                    ))}
                </div>
            </main>
        </div>
    )
}
