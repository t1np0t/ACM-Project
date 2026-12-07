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
const SAVED_STORAGE_KEY = "acm-project:saved-books";
const SAVED_CHANGED_EVENT = "acm-project:saved-books-changed";
export const MAX_RECENT_BOOKS = 6;
export const MAX_SAVED_BOOKS = 10;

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
    return parseBooks(snapshot, MAX_RECENT_BOOKS);
}

export function parseSavedBooks(snapshot: string | null): Book[] {
    return parseBooks(snapshot, MAX_SAVED_BOOKS);
}

function parseBooks(snapshot: string | null, limit: number): Book[] {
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
            if (books.length === limit) break;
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

export function saveViewedBook(book: Book) : boolean {
    try {
        const current = parseSavedBooks(readSavedBooksSnapshot());
        const identity = book.id || book.infoLink;
        if (!identity) return false;
        const existing = current.some(item => (item.id || item.infoLink) === identity);
        if (!existing && current.length >= MAX_SAVED_BOOKS) return false;
        const next = existing
            ? current.map(item => (item.id || item.infoLink) === identity ? book : item)
            : [...current, book];
        window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(SAVED_CHANGED_EVENT));
        return true;
    } catch {
        return false;
    }
}

export function subscribeToSavedBooks(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(SAVED_CHANGED_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(SAVED_CHANGED_EVENT, callback);
    };
}

export function readSavedBooksSnapshot() {
    try {
        return window.localStorage.getItem(SAVED_STORAGE_KEY) ?? "[]";
    } catch {
        return "unavailable";
    }
}

export function removeSavedBook(book: Book): boolean {
    try {
        const identity = book.id || book.infoLink;
        if (!identity) return false;
        const next = parseSavedBooks(readSavedBooksSnapshot())
            .filter(item => (item.id || item.infoLink) !== identity);
        window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(SAVED_CHANGED_EVENT));
        return true;
    } catch {
        return false;
    }
}
