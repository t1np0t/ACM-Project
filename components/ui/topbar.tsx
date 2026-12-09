"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Topbar() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [signingOut, setSigningOut] = useState(false);

    useEffect(() => onAuthStateChanged(auth, currentUser => {
        setUser(currentUser);
        setLoading(false);
    }), []);

    async function handleSignOut() {
        setError("");
        setSigningOut(true);
        try {
            await signOut(auth);
            router.replace("/login");
        } catch {
            setError("Couldn't sign out. Please try again.");
            setSigningOut(false);
        }
    }

    return (
        <header className="flex min-h-16 flex-wrap items-center justify-end gap-3 border-b border-[#dce5f1] bg-white px-5 py-2 sm:px-7.5">
            {error && <span role="alert" className="text-sm text-red-700">{error}</span>}
            {loading ? <span className="text-sm text-[#798ba6]">Loading account...</span> : user ? (
                <div className="flex min-w-0 items-center gap-4 text-sm text-[#6f819f]">
                    <span className="truncate">{user.email ?? "Signed in"}</span>
                    <button type="button" onClick={handleSignOut} disabled={signingOut} className="shrink-0 text-[#284dce] hover:underline disabled:opacity-50">{signingOut ? "Signing out..." : "Sign out"}</button>
                </div>
            ) : <Link href="/login" className="text-sm font-medium text-[#284dce] hover:underline">Sign in</Link>}
        </header>
    );
}
