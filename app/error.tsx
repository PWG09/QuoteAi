"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="page container">
      <h1>Something went wrong</h1>
      <p className="muted">We couldn&apos;t load this page. Please try again.</p>
      <button className="btn primary" onClick={reset}>Try again</button>
    </main>
  );
}
