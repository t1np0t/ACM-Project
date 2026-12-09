"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, onAuthStateChanged } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { auth } from "@/lib/firebase";
import AuthLoading from "@/components/ui/auth-loading";

type Mode = "login" | "signup" | "reset";

export default function LoginPage() {
    const router = useRouter();
    const [checkSession, setCheckSession] = useState(true);
    const [mode, setMode] = useState<Mode>("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        router.prefetch("/dashboard");
        return onAuthStateChanged(auth, (user) => {
            if (user) {
                setCheckSession(true);
                router.replace("/dashboard");
            } else {
                setEmail("");
                setPassword("");
                setCheckSession(false);
            }
        })
    }, [router]);

    useEffect(() => {
        function clearRestoredForm(event: PageTransitionEvent) {
            if (event.persisted) {
                setEmail("");
                setPassword("");
            }
        }
        window.addEventListener("pageshow", clearRestoredForm);
        return () => window.removeEventListener("pageshow", clearRestoredForm);
    }, []);

    function changeMode(next: Mode) {
        setMode(next);
        setMessage("");
        setPassword("");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage("");
        setLoading(true);
        try {
            if (mode === "reset") {
                await sendPasswordResetEmail(auth, email.trim());
                setMessage("If an account exists for this email, a reset link will be sent.");
                return;
            }
            if (mode === "signup") {
                await createUserWithEmailAndPassword(auth, email.trim(), password);
            } else {
                await signInWithEmailAndPassword(auth, email.trim(), password);
            }
        } catch (error) {
            if (mode === "reset" && error instanceof FirebaseError && error.code === "auth/user-not-found") {
                setMessage("If an account exists for this email, a reset link will be sent.");
            } else if (error instanceof FirebaseError && error.code === "auth/weak-password") {
                setMessage("This password does not meet the account password requirements.");
            } else if (error instanceof FirebaseError && error.code === "auth/network-request-failed") {
                setMessage("Couldn't connect. Check your internet connection and try again.");
            } else {
                setMessage(mode === "login" ? "Couldn't sign in. Check your email and password and try again." : mode === "signup" ? "Couldn't create your account. Check your details and try again." : "Couldn't send the reset email. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    }

    const heading = mode === "login" ? "Welcome back" : mode === "signup" ? "Create an account" : "Reset your password";
    if (checkSession) {
        return <AuthLoading />;
    }
    return (
        <main className="flex min-h-screen items-center justify-center bg-[#f3f6fb] px-5 py-12 text-[#162f53] [color-scheme:light]">
            <div className="w-full max-w-md rounded-xl border border-[#dce5f1] bg-white p-7 shadow-sm sm:p-9">
                <Link href="/dashboard" className="text-sm font-semibold text-[#284dce]">Shelf</Link>
                <h1 className="mt-6 text-2xl font-semibold">{heading}</h1>
                <p className="mt-2 text-sm text-[#6f819f]">{mode === "reset" ? "Enter your email and we'll send a password reset link." : "Use your email and password to continue."}</p>
                <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
                        <input id="email" type="email" autoComplete="off" required value={email} onChange={event => setEmail(event.target.value)} className="w-full rounded-lg border border-[#dce5f1] px-3 py-2 outline-none focus:border-[#284dce] focus:ring-2 focus:ring-[#eaf0ff]" />
                    </div>
                    {mode !== "reset" && <div>
                        <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
                        <input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "off"} required value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-lg border border-[#dce5f1] px-3 py-2 outline-none focus:border-[#284dce] focus:ring-2 focus:ring-[#eaf0ff]" />
                    </div>}
                    {message && <p role="status" className="text-sm text-[#6f819f]">{message}</p>}
                    <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#284dce] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1c3daa] disabled:opacity-50">{loading ? "Please wait..." : mode === "login" ? "Sign in" : mode === "signup" ? "Sign up" : "Send reset link"}</button>
                </form>
                <div className="mt-5 flex flex-col items-start gap-3 text-sm text-[#284dce]">
                    <button type="button" disabled={loading} onClick={() => changeMode(mode === "signup" ? "login" : "signup")} className="hover:underline disabled:opacity-50">{mode === "signup" ? "Already have an account? Sign in" : "Need an account? Sign up"}</button>
                    <button type="button" disabled={loading} onClick={() => changeMode(mode === "reset" ? "login" : "reset")} className="hover:underline disabled:opacity-50">{mode === "reset" ? "Back to sign in" : "Forgot your password?"}</button>
                </div>
            </div>
        </main>
    );
}
