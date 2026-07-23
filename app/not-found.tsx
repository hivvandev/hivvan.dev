import Link from "next/link";
import { siteMeta } from "@/lib/site";

export default function NotFound() {
  return (
    <main className="site-main" id="main-content">
      <section className="not-found-page" aria-labelledby="not-found-title">
        <p className="not-found-domain">{siteMeta.domain}</p>
        <h1 id="not-found-title">404</h1>
        <p className="not-found-copy">
          This page does not exist in the portfolio.
        </p>
        <nav className="not-found-actions" aria-label="404 navigation">
          <Link href="/">home</Link>
          <Link href="/#projects">projects</Link>
          <Link href="/#contact">contact</Link>
        </nav>
      </section>
    </main>
  );
}
