import Link from "next/link";

const FEATURES = [
  ["Your data stays yours", "Each business only ever sees its own customers, services and quotes."],
  ["Quotes in minutes", "Reuse saved services and prices, then share a private link with your customer."],
  ["AI drafts, you decide", "Describe the job, get suggested line items, and edit everything before sending."],
];

export default function Home() {
  return (
    <>
      <nav className="nav container" aria-label="Main">
        <Link href="/" className="brand">Quote<span>AI</span></Link>
        <div className="navlinks">
          <Link href="/login">Sign in</Link>
          <Link href="/signup">Create account</Link>
        </div>
      </nav>
      <main>
        <section className="hero container">
          <div className="eyebrow">By CBDEVS</div>
          <h1>Quotes that move your business forward.</h1>
          <p>Turn customers and services into clear, professional estimates your customers can open from a link.</p>
          <div className="actions">
            <Link className="btn primary" href="/signup">Start building quotes</Link>
            <Link className="btn" href="/login">Sign in</Link>
          </div>
        </section>
        <section className="container grid grid3">
          {FEATURES.map(([title, text]) => (
            <div className="card" key={title}><h2 className="cardtitle">{title}</h2><p className="muted small">{text}</p></div>
          ))}
        </section>
      </main>
      <footer className="footer container">© CBDEVS · QuoteAI</footer>
    </>
  );
}
