/*
"use client";

import React, { useState } from "react";
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async(e : FromEvent<HTMLFormElement>) : Promise<void> => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.push('/dashboard');
        } catch (error : any) {
            if (error.code === "auth/invalid-credential") {
                setError("Invalid email or password.");
            } else {
                setError(error.Message || "Something went wrong while logging in.");
            }
        } finally {
            setLoading(false);
        }
    }
}
*/