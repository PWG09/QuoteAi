import Link from "next/link";
import { requireSession } from "@/lib/auth";

const LINKS = ["Dashboard", "Customers", "Services", "Quotes", "Settings"];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return (
    <>
      <nav className="nav container" aria-label="Main">
        <Link href="/dashboard" className="brand">Quote<span>AI</span></Link>
        <div className="navlinks">
          {LINKS.map((label) => <Link key={label} href={`/${label.toLowerCase()}`}>{label}</Link>)}
          <form action="/auth/signout" method="post"><button className="linkbtn">Sign out</button></form>
        </div>
      </nav>
      <main className="page container">{children}</main>
    </>
  );
}
