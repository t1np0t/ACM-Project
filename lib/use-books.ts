"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, Timestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { parseBook, type Book, type BookCollection } from "@/lib/recently-viewed";

type BookState = { userId: string | null; books: Book[]; status: "loading" | "ready" | "error" };

export function useBooks(collectionName: BookCollection): BookState {
    const [state, setState] = useState<BookState>({ userId: null, books: [], status: "loading" });

    useEffect(() => {
        let unsubscribeBooks: (() => void) | undefined;
        let active = true;
        const unsubscribeAuth = onAuthStateChanged(auth, user => {
            unsubscribeBooks?.();
            if (!active) return;
            setState({ userId: user?.uid ?? null, books: [], status: "loading" });
            if (!user) return;
            const uid = user.uid;
            unsubscribeBooks = onSnapshot(collection(db, "users", uid, collectionName), snapshot => {
                if (!active || auth.currentUser?.uid !== uid) return;
                const items: { book: Book; time: number; slot: string }[] = [];
                for (const item of snapshot.docs) {
                    const data = item.data({ serverTimestamps: "estimate" });
                    const book = parseBook(data);
                    if (!book || (collectionName === "recentBooks" && !(data.viewedAt instanceof Timestamp))) {
                        setState({ userId: uid, books: [], status: "error" });
                        return;
                    }
                    items.push({ book, time: data.viewedAt instanceof Timestamp ? data.viewedAt.toMillis() : 0, slot: item.id });
                }
                if (collectionName === "recentBooks") items.sort((a, b) => b.time - a.time || a.slot.localeCompare(b.slot));
                setState({ userId: uid, books: items.map(item => item.book), status: "ready" });
            }, () => {
                if (active && auth.currentUser?.uid === uid) setState({ userId: uid, books: [], status: "error" });
            });
        });
        return () => { active = false; unsubscribeBooks?.(); unsubscribeAuth(); };
    }, [collectionName]);

    return state;
}
