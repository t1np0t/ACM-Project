import { doc, runTransaction, serverTimestamp, Timestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export type Book = {
    id: string;
    title: string;
    authors: string[];
    publishedDate: string;
    description: string;
    thumbnail: string | null;
    infoLink: string | null;
};

export const MAX_RECENT_BOOKS = 6;
export const MAX_SAVED_BOOKS = 10;
export type BookCollection = "savedBooks" | "recentBooks";

function safeUrl(value: unknown): value is string | null {
    if (value === null) return true;
    if (typeof value !== "string") return false;
    try { return new URL(value).protocol === "https:"; } catch { return false; }
}

export function parseBook(value: unknown): Book | null {
    if (!value || typeof value !== "object") return null;
    const book = value as Record<string, unknown>;
    if (typeof book.id !== "string" || typeof book.title !== "string" ||
        !Array.isArray(book.authors) || !book.authors.every(author => typeof author === "string") ||
        typeof book.publishedDate !== "string" || typeof book.description !== "string" ||
        !safeUrl(book.thumbnail) || !safeUrl(book.infoLink) || !(book.id || book.infoLink)) return null;
    return { id: book.id, title: book.title, authors: book.authors, publishedDate: book.publishedDate,
        description: book.description, thumbnail: book.thumbnail, infoLink: book.infoLink };
}

function identity(book: Book) { return book.id || book.infoLink; }

async function updateBook(userId: string, book: Book, collectionName: BookCollection, remove = false) {
    if (auth.currentUser?.uid !== userId) throw new Error("not-signed-in");
    const valid = parseBook(book);
    if (!valid) throw new Error("invalid-book");
    const count = collectionName === "savedBooks" ? MAX_SAVED_BOOKS : MAX_RECENT_BOOKS;
    await runTransaction(db, async transaction => {
        const slots = Array.from({ length: count }, (_, index) => doc(db, "users", userId, collectionName, String(index)));
        const snapshots = await Promise.all(slots.map(slot => transaction.get(slot)));
        const existing = snapshots.find(snapshot => {
            if (!snapshot.exists()) return false;
            const data = snapshot.data();
            return (data.id || data.infoLink) === identity(valid);
        });
        if (remove) {
            if (existing) transaction.delete(existing.ref);
            return;
        }
        const empty = snapshots.find(snapshot => !snapshot.exists());
        if (collectionName === "savedBooks") {
            const target = existing ?? empty;
            if (!target) throw new Error("saved-book-limit");
            transaction.set(target.ref, valid);
            return;
        }
        const oldest = snapshots.filter(snapshot => snapshot.exists()).sort((a, b) => {
            const first = a.data()?.viewedAt;
            const second = b.data()?.viewedAt;
            return (first instanceof Timestamp ? first.toMillis() : 0) - (second instanceof Timestamp ? second.toMillis() : 0);
        })[0];
        const target = existing ?? empty ?? oldest;
        if (!target) throw new Error("no-recent-slot");
        transaction.set(target.ref, { ...valid, viewedAt: serverTimestamp() });
    });
}

export function saveViewedBook(userId: string, book: Book) { return updateBook(userId, book, "savedBooks"); }
export function removeSavedBook(userId: string, book: Book) { return updateBook(userId, book, "savedBooks", true); }
export function recordViewedBook(userId: string, book: Book) { return updateBook(userId, book, "recentBooks"); }
