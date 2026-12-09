"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { parseBook, type Book } from "@/lib/recently-viewed";
import Icon from "@/components/ui/icons";

// Rotate the displayed suggestion every minute without refetching the catalog.
const SUGGESTION_INTERVAL_MS = 1800_000;

export default function BookSuggestion() {
    const [suggestion, setSuggestion] = useState<Book | null>(null);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        let timer: ReturnType<typeof setInterval> | undefined;

        async function load() {
            try {
                const response = await fetch("/api/books?q=fiction&type=genre", { signal: controller.signal });
                if (!response.ok) throw new Error("Could not load suggestions");
                const data: { books?: unknown } = await response.json();
                if (!Array.isArray(data.books)) throw new Error("Invalid suggestions");
                const books = data.books.map(parseBook).filter((book): book is Book => book !== null);
                if (!books.length) throw new Error("No suggestions");
                if (controller.signal.aborted) return;

                let index = Math.floor(Math.random() * books.length);
                setSuggestion(books[index]);
                setStatus("ready");
                timer = setInterval(() => {
                    if (books.length > 1) index = (index + 1 + Math.floor(Math.random() * (books.length - 1))) % books.length;
                    setSuggestion(books[index]);
                }, SUGGESTION_INTERVAL_MS);
            } catch {
                if (!controller.signal.aborted) setStatus("error");
            }
        }

        void load();
        return () => { controller.abort(); if (timer) clearInterval(timer); };
    }, [attempt]);

    return (
        <section className="mt-[23px]">
            <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-lg">Discover Something New</h2>
            </div>
            <div className="min-h-[210px] rounded-[15px] border border-[#dce5f1] bg-white p-5">
                {status === "loading" && <p role="status" className="text-sm text-[#798ba6]">Finding a book...</p>}
                {status === "error" && <div role="status" className="text-sm text-[#798ba6]">Couldn&apos;t load a suggestion. <button type="button" onClick={() => { setStatus("loading"); setAttempt(value => value + 1); }} className="text-[#284dce] underline">Try again</button></div>}
                {status === "ready" && suggestion && <div className="flex flex-col gap-[23px] sm:flex-row sm:items-center">
                    <div className="flex h-[170px] w-[137px] shrink-0 items-center justify-center rounded-lg bg-[#e4f4eb]">
                        {suggestion.thumbnail ? <Image src={suggestion.thumbnail} alt={`${suggestion.title} cover`} width={91} height={141} unoptimized className="h-[141px] w-[91px] rounded-[2px] object-contain shadow-md" /> : <span className="p-3 text-center text-xs text-[#6f819f]">No cover available</span>}
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold tracking-[-0.6px] [overflow-wrap:anywhere]">{suggestion.title}</h3>
                        <p className="mt-1.5 text-xs text-[#798ba6]">{suggestion.authors.join(", ") || "Unknown author"}</p>
                        {suggestion.description && <p className="mt-2 line-clamp-3 text-xs leading-[19px] text-[#798ba6]">{suggestion.description}</p>}
                        {suggestion.infoLink && <a href={suggestion.infoLink} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[#1648e8] hover:underline">Explore this book <Icon name="arrow" className="h-3.5 w-3.5" /></a>}
                    </div>
                </div>}
            </div>
        </section>
    );
}
