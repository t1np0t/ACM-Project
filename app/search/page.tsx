"use client"

import Sidebar from "@/components/ui/sidebar";
import Topbar from "@/components/ui/topbar";
import Icon from "@/components/ui/icons"
import Image from "next/image";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { recordViewedBook, type Book } from "@/lib/recently-viewed";

export default function Search() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#f3f6fb] lg:pl-49"><Topbar /><Sidebar /><p role="status" className="p-8 text-[#6f819f]">Loading search...</p></div>}>
            <SearchFromUrl />
        </Suspense>
    );
}

function SearchFromUrl() {
    const params = useSearchParams();
    const initialQuery = (params.get("q") ?? "").slice(0, 300);
    const type = params.get("type");
    const initialType = type && ["title", "author", "genre", "all"].includes(type) ? type : initialQuery ? "all" : "title";
    return <SearchContent key={JSON.stringify([initialQuery, initialType])} initialQuery={initialQuery} initialType={initialType} />;
}

function SearchContent({ initialQuery, initialType }: { initialQuery: string; initialType: string }) {
    const [query, setQuery] = useState(initialQuery);
    const [searchType, setSearchType] = useState(initialType);
    const formRef = useRef<HTMLFormElement>(null);
    const autoSearchStarted = useRef(false);

    useEffect(() => {
        if (initialQuery.trim() && !autoSearchStarted.current) {
            autoSearchStarted.current = true;
            formRef.current?.requestSubmit();
        }
    }, [initialQuery]);
    const searchLabels: Record<string, string> = {
        title: "Search by book title",
        author: "Search by author name",
        genre: "Search by genre, e.g. fantasy",
        all: "Search by title, author, or ISBN",
    };
    const [books, setBooks] = useState<Book[]>([]);
    const [page, setPage] = useState(1);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [cooldownUntil, setCooldownUntil] = useState(0);
    const requestState = useRef({ busy: false, nextAllowedAt: 0 });
    const resultsRef = useRef<HTMLDivElement>(null);
    const pageCount = Math.ceil(books.length / 10);
    const visibleBooks = books.slice((page - 1) * 10, page * 10);

    function rememberBook(book: Book) {
        if (!recordViewedBook(book)) {
            setMessage("The book link will open, but your browser couldn't save it to Recently Viewed.");
        }
    }

    function changePage(nextPage: number) {
        setPage(nextPage);
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        resultsRef.current?.focus({ preventScroll: true });
    }

    useEffect(() => {
        if (!cooldownUntil) return;
        const timeout = window.setTimeout(() => setCooldownUntil(0), Math.max(0, cooldownUntil - Date.now()));
        return () => window.clearTimeout(timeout);
    }, [cooldownUntil]);

    async function searchBooks(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const text = query.trim();
        if (!text || requestState.current.busy || Date.now() < requestState.current.nextAllowedAt) return;
        requestState.current = { busy: true, nextAllowedAt: Date.now() + 1000 };
        setCooldownUntil(requestState.current.nextAllowedAt);
        setLoading(true);
        setBooks([]);
        setPage(1);
        setMessage("");
        try {
            const response = await fetch(`/api/books?${new URLSearchParams({ q: text, type: searchType })}`, { cache: "no-store" });
            const data = await response.json() as { books?: Book[]; error?: string };
            if (!response.ok) {
                if (response.status === 429) {
                    requestState.current.nextAllowedAt = Date.now() + 1000;
                    setCooldownUntil(requestState.current.nextAllowedAt);
                }
                setMessage(data.error ?? "Search failed. Please try again.");
                return;
            }
            setBooks(data.books ?? []);
            if (!data.books?.length) setMessage("No books found. Try another search term or search type.");
        } catch {
            setMessage("Couldn't connect to book search. Please try again.");
        } finally {
            requestState.current.busy = false;
            setLoading(false);
        }
    }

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
              ref={formRef}
              onSubmit={searchBooks}
              role="search"
              className="flex min-h-[66px] flex-wrap items-center gap-3 rounded-lg border border-[#dce5f1] bg-white py-[7px] pr-[7px] pl-5 focus-within:ring-2 focus-within:ring-[#284dce]/30"
            >
              <label htmlFor="search-type" className="sr-only">Search by</label>
              <select
                id="search-type"
                name="type"
                value={searchType}
                onChange={event => setSearchType(event.target.value)}
                disabled={loading}
                className="min-h-10 w-full rounded-md border border-[#dce5f1] bg-white px-3 text-sm text-[#162f53] focus:outline-2 focus:outline-[#284dce] sm:w-auto"
              >
                <option value="title">Book title</option>
                <option value="author">Author</option>
                <option value="genre">Genre</option>
                <option value="all">All fields / ISBN</option>
              </select>
              <input
                type="search"
                name="q"
                value={query}
                onChange={event => setQuery(event.target.value)}
                required
                maxLength={300}
                aria-label={searchLabels[searchType]}
                placeholder={searchLabels[searchType]}
                className="min-w-0 flex-1 bg-transparent text-sm text-[#162f53] outline-none placeholder:text-[#798ba6] sm:text-base"
              />
              <button
                type="submit"
                aria-label="Search books"
                disabled={loading || cooldownUntil !== 0 || !query.trim()}
                className="flex h-[49px] w-[49px] shrink-0 items-center justify-center rounded-[10px] bg-[#284dce] text-white transition-colors hover:bg-[#1c3daa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#284dce] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icon name="search" className="h-7 w-7" />
              </button>
            </form>
          </section>
          <p role="status" className="mt-5 min-h-5 text-sm text-[#6f819f]">{loading ? "Searching Google Books..." : message}</p>
          <div ref={resultsRef} tabIndex={-1} aria-label="Book search results" className="scroll-mt-6 outline-none">
          {books.length > 0 && <p role="status" className="mt-4 text-sm text-[#6f819f]">Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, books.length)} of {books.length} results</p>}
          {visibleBooks.map((book, index) => (
            <section key={`${book.id}-${(page - 1) * 10 + index}`} aria-label={book.title} className="mt-4 flex flex-col gap-6 rounded-xl border border-[#dce5f1] bg-white p-6 text-[#162f53] sm:flex-row">
              {book.thumbnail ? (
                <Image src={book.thumbnail} alt={`${book.title} cover`} width={128} height={192} unoptimized className="h-48 w-32 shrink-0 rounded object-contain" />
              ) : <div className="flex h-48 w-32 shrink-0 items-center justify-center rounded bg-[#eaf0ff] text-sm text-[#6f819f]">No cover available</div>}
              <div className="min-w-0">
                <p className="mb-2 text-xs text-[#6f819f]">Result {(page - 1) * 10 + index + 1} from Google Books</p>
                <h2 className="text-2xl font-semibold [overflow-wrap:anywhere]">{book.title}</h2>
                <p className="mt-2 text-sm">{book.authors.length ? book.authors.join(", ") : "Unknown author"}</p>
                {book.publishedDate && <p className="mt-1 text-xs text-[#6f819f]">Published: {book.publishedDate}</p>}
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]">{book.description || "No description available."}</p>
                {book.infoLink && <a href={book.infoLink} onClick={() => rememberBook(book)} onAuxClick={event => { if (event.button === 1) rememberBook(book); }} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-medium text-[#284dce] hover:underline">View on Google Books ↗</a>}
              </div>
            </section>
          ))}
          </div>
          {pageCount > 0 && (
            <nav aria-label="Search result pages" className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <button type="button" disabled={page === 1} onClick={() => changePage(page - 1)} className="rounded-lg border border-[#dce5f1] bg-white px-3 py-2 text-sm text-[#284dce] disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map(number => (
                <button key={number} type="button" aria-label={`Page ${number}`} aria-current={page === number ? "page" : undefined} onClick={() => changePage(number)} className={`rounded-lg border px-3 py-2 text-sm ${page === number ? "border-[#284dce] bg-[#284dce] text-white" : "border-[#dce5f1] bg-white text-[#284dce] hover:bg-[#eaf0ff]"}`}>{number}</button>
              ))}
              <button type="button" disabled={page === pageCount} onClick={() => changePage(page + 1)} className="rounded-lg border border-[#dce5f1] bg-white px-3 py-2 text-sm text-[#284dce] disabled:cursor-not-allowed disabled:opacity-40">Next</button>
            </nav>
          )}
        </main>
      </div>
    );
}

