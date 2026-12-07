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
