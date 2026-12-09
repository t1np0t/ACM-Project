// Shared across requests and development hot reloads within this server process.
// Multiple deployed instances require a shared rate-limit store such as Redis.
const rateLimit = globalThis as typeof globalThis & { booksLastRequestAt?: number; booksSearchBusy?: boolean };
const MAX_RESULTS = 100;
const BATCH_SIZE = 40;

type GoogleBook = {
    id?: string;
    volumeInfo?: {
        title?: string;
        authors?: string[];
        publishedDate?: string;
        description?: string;
        imageLinks?: { thumbnail?: string };
        infoLink?: string;
    };
};

function reply(body: unknown, status = 200, extraHeaders = {}) {
    return Response.json(body, {
        status,
        headers: { "Cache-Control": "no-store", ...extraHeaders },
    });
}

function httpsLink(value: unknown) {
    if (typeof value !== "string") return null;
    try {
        const url = new URL(value);
        if (url.protocol === "http:") url.protocol = "https:";
        return url.protocol === "https:" ? url.toString() : null;
    } catch {
        return null;
    }
}

async function searchOpenLibrary(query: string, searchType: string) {
    const url = new URL("https://openlibrary.org/search.json");
    if (searchType === "title" || searchType === "author") url.searchParams.set(searchType, query);
    else if (searchType === "genre") url.searchParams.set("q", `subject:"${query.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`);
    else url.searchParams.set("q", query);
    url.searchParams.set("fields", "key,title,author_name,first_publish_year,cover_i");
    url.searchParams.set("limit", String(MAX_RESULTS));
    try {
        const headers: Record<string, string> = {};
        if (process.env.OPEN_LIBRARY_CONTACT) headers["User-Agent"] = `Shelf (${process.env.OPEN_LIBRARY_CONTACT})`;
        const response = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
        if (!response.ok) return reply({ error: "Open Library could not complete the search. Please try again later." }, 502);
        const data: { docs?: unknown } = await response.json();
        if (!Array.isArray(data.docs)) throw new Error("Invalid response");
        const books = data.docs.flatMap((item: unknown) => {
            if (!item || typeof item !== "object") return [];
            const book = item as Record<string, unknown>;
            const match = typeof book.key === "string" ? book.key.match(/^(?:\/works\/)?(OL\d+W)$/) : null;
            if (!match) return [];
            return [{ id: `openlibrary:${match[1]}`, title: typeof book.title === "string" ? book.title : "Untitled book",
                authors: Array.isArray(book.author_name) ? book.author_name.filter((author): author is string => typeof author === "string") : [],
                publishedDate: typeof book.first_publish_year === "number" ? String(book.first_publish_year) : "",
                description: "", thumbnail: typeof book.cover_i === "number" && Number.isInteger(book.cover_i) && book.cover_i > 0 ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : null,
                infoLink: `https://openlibrary.org/works/${match[1]}` }];
        });
        return reply({ books });
    } catch {
        return reply({ error: "Open Library is unavailable or timed out. Please try again." }, 502);
    }
}

type AniListMedia = {
    id: number;
    title?: { english?: string | null; romaji?: string | null; native?: string | null } | null;
    description?: string | null;
    startDate?: { year?: number | null; month?: number | null; day?: number | null } | null;
    coverImage?: { large?: string | null; medium?: string | null } | null;
    siteUrl?: string | null;
    staff?: { edges?: Array<{ role?: string | null; node?: { name?: { full?: string | null } | null } | null } | null> | null } | null;
};

async function searchAniList(query: string, searchType: string) {
    if (searchType === "author") return reply({ error: "AniList author search is not supported yet. Try a title or genre search." }, 400);
    const compactQuery = query.replace(/[\s-]/g, "");
    if (searchType === "all" && /^(?:\d{9}[\dXx]|\d{13})$/.test(compactQuery)) {
        return reply({ error: "AniList does not support ISBN search here. Try the book title." }, 400);
    }
    const graphql = `query ($page: Int!, $search: String, $genre: String) {
      Page(page: $page, perPage: 50) {
        pageInfo { hasNextPage }
        media(type: MANGA, search: $search, genre: $genre, isAdult: false) {
          id title { english romaji native } description(asHtml: false)
          startDate { year month day } coverImage { large medium } siteUrl
          staff(perPage: 25) { edges { role node { name { full } } } }
        }
      }
    }`;
    const books: Array<{ id: string; title: string; authors: string[]; publishedDate: string; description: string; thumbnail: string | null; infoLink: string | null }> = [];
    try {
        for (let page = 1; page <= 2 && books.length < MAX_RESULTS; page++) {
            const genre = searchType === "genre" ? query.replace(/\b\w/g, letter => letter.toUpperCase()) : null;
            const response = await fetch("https://graphql.anilist.co", {
                method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({ query: graphql, variables: { page, search: genre ? null : query, genre } }),
                cache: "no-store", signal: AbortSignal.timeout(10000),
            });
            if (!response.ok) return reply({ error: response.status === 429 ? "AniList is rate-limiting requests. Please try again later." : "AniList could not complete the search." }, response.status === 429 ? 429 : 502);
            const data = await response.json() as { errors?: unknown[]; data?: { Page?: { pageInfo?: { hasNextPage?: boolean }; media?: Array<AniListMedia | null> } } };
            const result = data.data?.Page;
            if (data.errors?.length || !Array.isArray(result?.media)) throw new Error("Invalid AniList response");
            for (const media of result.media) {
                if (!media || !Number.isSafeInteger(media.id) || media.id <= 0) continue;
                const date = media.startDate;
                const publishedDate = date?.year ? [String(date.year), ...(date.month ? [String(date.month).padStart(2, "0"), ...(date.day ? [String(date.day).padStart(2, "0")] : [])] : [])].join("-") : "";
                const authors = (media.staff?.edges ?? []).flatMap(edge => {
                    const name = edge?.node?.name?.full;
                    return typeof name === "string" && /\b(story|original creator|author|writer)\b/i.test(edge?.role ?? "") ? [name] : [];
                });
                books.push({ id: `anilist:${media.id}`, title: media.title?.english || media.title?.romaji || media.title?.native || "Untitled book",
                    authors: [...new Set(authors)], publishedDate, description: (media.description ?? "").replace(/<[^>]*>/g, ""),
                    thumbnail: httpsLink(media.coverImage?.large ?? media.coverImage?.medium), infoLink: httpsLink(media.siteUrl) });
            }
            if (!result.pageInfo?.hasNextPage) break;
        }
        return reply({ books: books.slice(0, MAX_RESULTS) });
    } catch {
        return reply({ error: "AniList is unavailable or returned an invalid response. Please try again." }, 502);
    }
}

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const query = params.get("q")?.trim();
    if (!query || query.length > 300) {
        return reply({ error: "Enter a search between 1 and 300 characters." }, 400);
    }

    const searchType = params.get("type") ?? "all";
    if (!["all", "title", "author", "genre"].includes(searchType)) {
        return reply({ error: "Choose a valid search type: title, author, genre, or all." }, 400);
    }
    const source = params.get("source") ?? "google";
    if (source !== "google" && source !== "openlibrary" && source !== "anilist") return reply({ error: "Choose a valid book source." }, 400);
    if (source === "openlibrary") return searchOpenLibrary(query, searchType);
    if (source === "anilist") return searchAniList(query, searchType);
    const prefixes: Record<string, string> = { title: "intitle", author: "inauthor", genre: "subject" };
    const term = query.replace(/"/g, "").trim();
    if (searchType !== "all" && !term) {
        return reply({ error: "Enter a search term." }, 400);
    }
    const googleQuery = searchType === "all" ? query : `${prefixes[searchType]}:"${term}"`;

    const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
    if (!apiKey) {
        return reply({ error: "Book search is not configured. Add GOOGLE_BOOKS_API_KEY to .env.local and restart the server." }, 503);
    }

    const now = Date.now();
    if (rateLimit.booksSearchBusy || now - (rateLimit.booksLastRequestAt ?? 0) < 1000) {
        return reply({ error: "Please wait one second before searching again." }, 429, { "Retry-After": "1" });
    }
    // Reserve the slot before awaiting Google so simultaneous requests cannot pass.
    rateLimit.booksLastRequestAt = now;
    rateLimit.booksSearchBusy = true;

    const url = new URL("https://www.googleapis.com/books/v1/volumes");
    url.search = new URLSearchParams({ q: googleQuery, printType: "books", orderBy: "relevance", key: apiKey }).toString();

    try {
        const volumes: GoogleBook[] = [];
        // Advance by the actual response size; Google may return fewer than requested.
        let startIndex = 0;
        while (volumes.length < MAX_RESULTS) {
            const batchSize = Math.min(BATCH_SIZE, MAX_RESULTS - volumes.length);
            const wait = Math.max(0, 1000 - (Date.now() - (rateLimit.booksLastRequestAt ?? 0)));
            if (startIndex > 0 && wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
            rateLimit.booksLastRequestAt = Date.now();
            url.searchParams.set("startIndex", String(startIndex));
            url.searchParams.set("maxResults", String(batchSize));
            const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
            console.log("Google Books HTTP status:", response.status);
            if (!response.ok) {
                const body = await response.text();
                console.error(
                    "Google Books error body:",
                    body
                        .split(apiKey).join("[REDACTED]")
                        .split(encodeURIComponent(apiKey)).join("[REDACTED]")
                        || "[Empty response body]"
                );
                return reply({ error: "Google Books could not complete the search. Please try again later." }, 502);
            }
            const data = await response.json() as { items?: GoogleBook[] };
            const items = data.items ?? [];
            console.log("Google Books batch:", { startIndex, requested: batchSize, received: items.length });
            if (items.length === 0) break;
            volumes.push(...items.slice(0, batchSize));
            startIndex += items.length;
        }
        const books = volumes.map(volume => {
            const info = volume.volumeInfo;
            return {
                id: volume.id ?? "",
                title: info?.title ?? "Untitled book",
                authors: info?.authors ?? [],
                publishedDate: info?.publishedDate ?? "",
                description: info?.description?.replace(/<[^>]*>/g, "") ?? "",
                thumbnail: httpsLink(info?.imageLinks?.thumbnail),
                infoLink: httpsLink(info?.infoLink),
            };
        });
        return reply({ books });
    } catch (error) {
        // Log only sanitized details, not the error object/stack or request URL.
        console.error("Book search processing failed:", {
            name: error instanceof Error ? error.name : "Unknown",
            message: error instanceof Error
                ? error.message
                    .split(apiKey).join("[REDACTED]")
                    .split(encodeURIComponent(apiKey)).join("[REDACTED]")
                    .replace(/https?:\/\/\S+/gi, "[URL REDACTED]")
                : "Unknown error",
        });
        return reply({ error: "Book search is unavailable or timed out. Please try again." }, 502);
    } finally {
        rateLimit.booksSearchBusy = false;
    }
}
