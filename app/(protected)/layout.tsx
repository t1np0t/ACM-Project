"use client"

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import AuthLoading from "@/components/ui/auth-loading";

export default function ProtectedLayout({
    children,
} : {
    children: ReactNode;
}) {
    const router = useRouter();
    const [status, setStatus] = useState<"loading" | "signedIn" | "signedOut">(
        "loading"
    );

    useEffect(() => {
        router.prefetch("/login");
        return onAuthStateChanged(auth, (user) => {
            if (user) {
                setStatus("signedIn");
            } else {
                setStatus("signedOut");
                router.replace("/login")
            }
        })
    }, [router]);

    if (status !== "signedIn") {
        return <AuthLoading />;
    }
    return <>{children}</>
}
