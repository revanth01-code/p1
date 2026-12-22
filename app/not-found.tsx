import Link from "next/link";
export default function Missing() {
  return (
    <section className="wrap block">
      <h1>Page unavailable</h1>
      <p>
        <Link href="/">Home</Link> ·{" "}
        <Link href="/#services">Explore services</Link>
      </p>
    </section>
  );
}
