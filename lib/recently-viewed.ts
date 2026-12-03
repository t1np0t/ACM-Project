export type Book = {
    id: string;
    title: string;
    authors: string[];
    publishedDate: string;
    description: string;
    thumbnail: string | null;
    infoLink: string | null;
};

const STORAGE_KEY = "acm-project:recently-viewed";
const CHANGED_EVENT = "acm-project:recently-viewed-changed";
export const MAX_RECENT_BOOKS = 6;

export function subscribeToRecentBooks(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(CHANGED_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(CHANGED_EVENT, callback);
    };
}

export function readRecentBooksSnapshot() {
    try {
        return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
    } catch {
        return "unavailable";
    }
}

function safeUrl(value: unknown): value is string | null {
    if (value === null) return true;
    if (typeof value !== "string") return false;
    try {
        return new URL(value).protocol === "https:";
    } catch {
        return false;
    }
}

export function parseRecentBooks(snapshot: string | null): Book[] {
    if (!snapshot) return [];
    try {
        const data: unknown = JSON.parse(snapshot);
        if (!Array.isArray(data)) return [];
        const books: Book[] = [];
        const seen = new Set<string>();
        for (const book of data) {
            if (!book || typeof book !== "object" ||
                typeof book.id !== "string" || typeof book.title !== "string" ||
                !Array.isArray(book.authors) || !book.authors.every((author: unknown) => typeof author === "string") ||
                typeof book.publishedDate !== "string" || typeof book.description !== "string" ||
                !safeUrl(book.thumbnail) || !safeUrl(book.infoLink)) continue;
            const identity = book.id || book.infoLink;
            if (!identity || seen.has(identity)) continue;
            seen.add(identity);
            books.push(book);
            if (books.length === MAX_RECENT_BOOKS) break;
        }
        return books;
    } catch {
        return [];
    }
}

export function recordViewedBook(book: Book): boolean {
    try {
        const current = parseRecentBooks(readRecentBooksSnapshot());
        const identity = book.id || book.infoLink;
        if (!identity) return false;
        const next = [book, ...current.filter(item => (item.id || item.infoLink) !== identity)]
            .slice(0, MAX_RECENT_BOOKS);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(CHANGED_EVENT));
        return true;
    } catch {
        // Tracking must never prevent the external book link from opening.
        return false;
    }
}
