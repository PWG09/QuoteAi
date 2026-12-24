"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const router = useRouter();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    setLoading(true);
    setError("");

    const { auth } = createClient();
    const { data, error } = signup
      ? await auth.signUp({ email, password, options: { data: { full_name: String(form.get("name")).trim() } } })
      : await auth.signInWithPassword({ email, password });

    if (data.session) {
      router.replace("/dashboard");
      return router.refresh();
    }
    if (error) setError(error.name === "AuthRetryableFetchError" ? "We can't reach the server. Please try again soon." : error.message);
    else setNotice("Account created. Check your email, confirm it, then sign in.");
    setLoading(false);
  }

  return (
    <main className="auth">
      <div className="authbox">
        <Link href="/" className="brand">Quote<span>AI</span></Link>
        <h1>{signup ? "Create your workspace" : "Welcome back"}</h1>
        <p className="muted">{signup ? "Start sending professional estimates." : "Sign in to your workspace."}</p>
        <form className="form" onSubmit={submit}>
          {signup && <label className="label">Name<input className="input" name="name" autoComplete="name" required maxLength={120} /></label>}
          <label className="label">Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
          <label className="label">
            Password
            <input className="input" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : undefined} required />
          </label>
          {error && <div className="error" role="alert">{error}</div>}
          {notice && <div className="success" role="status">{notice}</div>}
          <button className="btn primary" disabled={loading}>{loading ? "One moment…" : signup ? "Create account" : "Sign in"}</button>
        </form>
        <p className="small muted">
          {signup ? "Already registered? " : "No account? "}
          <Link className="link" href={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create one"}</Link>
        </p>
      </div>
    </main>
  );
}
