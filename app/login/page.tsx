"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("Logging in...");

    try {
      const cleanEmail = email.trim();

      const userCredential = await signInWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );

      const user = userCredential.user;

      // Email verification check
      if (!user.emailVerified) {
        setMessage(
          "Please verify your email first. Check your inbox for the verification email."
        );

        // Send verification email again
        try {
          await sendEmailVerification(user);
        } catch {
          // Don't replace the main message if sending fails
        }

        setLoading(false);
        return;
      }

      setMessage("Login successful!");

      router.push("/dashboard");
    } catch (error: any) {
      console.error("Firebase login error:", error);

      const code = error?.code;

      if (code === "auth/invalid-credential") {
        setMessage("Invalid email or password.");
      } else if (code === "auth/user-disabled") {
        setMessage("This account has been disabled.");
      } else if (code === "auth/too-many-requests") {
        setMessage("Too many attempts. Please try again later.");
      } else if (code === "auth/network-request-failed") {
        setMessage("Network error. Please check your internet connection.");
      } else {
        setMessage(error?.message || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setMessage("Please enter your email address first.");
      return;
    }

    try {
      setMessage("Sending password reset email...");

      await sendPasswordResetEmail(auth, cleanEmail);

      setMessage(
        "Password reset email sent. Please check your inbox."
      );
    } catch (error: any) {
      console.error("Password reset error:", error);

      setMessage(
        error?.message || "Unable to send password reset email."
      );
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow">
        <h1 className="mb-6 text-3xl font-bold">Login</h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border p-3"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border p-3"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-black p-3 text-white disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleForgotPassword}
          className="mt-4 text-sm font-semibold underline"
        >
          Forgot Password?
        </button>

        {message && (
          <p className="mt-4 text-sm">
            {message}
          </p>
        )}

        <p className="mt-4 text-sm">
          Account nahi hai?{" "}
          <a href="/signup" className="font-semibold underline">
            Sign up
          </a>
        </p>
      </div>
    </main>
  );
}