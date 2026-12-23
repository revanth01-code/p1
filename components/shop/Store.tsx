"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Plus, Star } from "lucide-react";

import Viewer from "./Viewer";
import { add, Quantity } from "./Bag";
import { useDemo, useOrders, stock } from "../demo";
import { products, money, photo, type Product } from "./products";
function revealCard(card: HTMLElement | null) {
  if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    card.animate(
      [
        { opacity: 0, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 350, easing: "ease-out" },
    );
  });
  observer.observe(card);
  return () => observer.disconnect();
}
function Rating({ p }: { p: Product }) {
  return (
    <span className="rating">
      <Star size={15} fill="currentColor" />
      {p.rating} / 5 · Sample rating
    </span>
  );
}
function Collection({ except }: { except?: Product }) {
  const products = useDemo().items.filter((p) => !p.hidden);
  const orders = useOrders();
  const [filter, set] = useState("All");
  return (
    <section className="wrap collection" id="collection">
      <div className="row">
        <h2>{except ? "More to explore" : "Bestsellers"}</h2>
        {!except && (
          <div className="filters">
            {["All", ...new Set(products.map((p) => p.category))].map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => set(f)}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>
      <small>Demo collection · Fictional products, rankings and prices</small>
      <div className="items">
        {products
          .filter(
            (p) =>
              p.slug !== except?.slug &&
              (filter === "All" || filter === p.category),
          )
          .map((p) => (
            <article key={p.slug} ref={revealCard}>
              <Link
                prefetch={false}
                href={
                  p.slug.startsWith("local-")
                    ? "/shop/preview?id=" + p.slug
                    : "/shop/" + p.slug
                }
              >
                <div className="pack" style={{ backgroundColor: p.surface }}>
                  <span>{p.type}</span>
                  <ArrowUpRight />
                  <Image alt={p.name} fill src={photo(p)} />
                </div>
                <h3>{p.name}</h3>
                {p.sizes[0]} ml · {money(p.prices[0])}
              </Link>
              <button
                aria-label={"Add " + p.name + " " + p.sizes[0] + " ml to cart"}
                disabled={!stock(p, 0, orders)}
                onClick={() => add(p, 0)}
              >
                <Plus />
              </button>
            </article>
          ))}
      </div>
    </section>
  );
}
function Answers({ pairs }: { pairs: string[][] }) {
  return (
    <div>
      {pairs.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
export function Shop() {
  const catalog = useDemo().items;
  const p = catalog.find((x) => x.slug === products[0].slug) || products[0];
  const archived = catalog.find((x) => x.slug === p.slug)?.hidden;
  return (
    <>
      {!archived && (
        <section className="shopHero">
          <div className="wrap">
            <div className="pitch">
              <span className="eyebrow">Personal care · Demo shop</span>
              <h1>
                Dewdrop
                <br />
                <em>Serum</em>
              </h1>
              <p>A water-light facial serum for a soft, dewy finish.</p>
              <div className="actions">
                <Link className="pill" href="/shop/dewdrop-serum">
                  Shop serum <ArrowRight size={18} />
                </Link>
                <Link prefetch={false} className="inline" href="#collection">
                  Shop all
                </Link>
              </div>
              <small>Sample product · 30 ml · {money(1290)}</small>
            </div>
            <Viewer product={p} mode="hero" />
          </div>
        </section>
      )}
      <Collection />
      {!archived && (
        <section className="craft" id="design">
          <Viewer mode="story" product={p} />
          <div>
            <span className="eyebrow">01 / The glass</span>
            <h2>Blush, in the round.</h2>
            <p>
              A curved shoulder catches the light as the bottle turns. The
              frosted pink finish softens the reflection.
            </p>
          </div>
          <div>
            <span className="eyebrow">02 / The dropper</span>
            <h2>One drop at a time.</h2>
            <p>
              A soft squeeze bulb sits above a polished rose gold collar. Turn
              the bottle yourself to see the details.
            </p>
            <Link
              prefetch={false}
              className="inline"
              href="/shop/dewdrop-serum"
            >
              Explore in 3D <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      )}
      <section className="wrap samples">
        <h2>Sample reviews</h2>
        <p>Fictional customer feedback for this demo.</p>
        <div className="items">
          {catalog
            .filter((p) => !p.hidden && !p.slug.startsWith("local-"))
            .map((p) => (
              <div key={p.slug}>
                <Rating p={p} />
                <blockquote>“{p.review}”</blockquote>
                {p.name}
              </div>
            ))}
        </div>
      </section>
      <section className="wrap questions" id="faq">
        <h2>Shop FAQ</h2>
        <Answers
          pairs={[
            [
              "Are these real Alovia products?",
              "No. The products, prices, reviews and ratings are fictional examples for this independent design project.",
            ],
            [
              "Can I place an order?",
              "Checkout is a local preview. There is no delivery, payment or order processing.",
            ],
            [
              "Where is my cart saved?",
              "Items stay in this browser when local storage is available. Remove an item using the bin icon in your cart.",
            ],
            [
              "How can I explore a bottle?",
              "Drag sideways or focus the viewer and use the arrow keys. Choose a thumbnail on the product page for a close-up or back view. Static views replace 3D when reduced motion is enabled or WebGL is unavailable.",
            ],
          ]}
        />
      </section>
    </>
  );
}
export function Detail({ product: original }: { product: Product }) {
  const p = useDemo().items.find((x) => x.slug === original.slug);
  const orders = useOrders();
  const [v, choose] = useState(0),
    [n, set] = useState(1);
  if (!p || p.hidden) return <p className="wrap">Product unavailable</p>;
  return (
    <>
      <div className="wrap">
        <Link prefetch={false} href="/shop#collection" className="back">
          ← Collection
        </Link>
        <div className="purchase">
          <div className="studio" style={{ backgroundColor: p.surface }}>
            {p.slug.startsWith("local-") ? (
              <Image
                width={320}
                height={380}
                src={photo(p, v)}
                alt="Sample packaging"
              />
            ) : (
              <Viewer product={p} variant={v} />
            )}
          </div>
          <section>
            <span className="eyebrow">Demo product · {p.type}</span>
            <h1>{p.name}</h1>
            <Rating p={p} />
            <p>{p.description}</p>
            <strong className="price">
              {money(p.prices[v])} <small>Sample price</small>
            </strong>
            <div className="filters" role="group" aria-label="Bottle size">
              {p.sizes.map((s, i) => (
                <button
                  key={s}
                  aria-pressed={i === v}
                  onClick={() => choose(i)}
                >
                  {s} ml
                </button>
              ))}
            </div>
            <div className="buy">
              <Quantity n={n} set={set} />
              <button
                className="pill"
                onTouchEnd={(event) => {
                  // Chromium can suppress the first synthesized click after a WebGL drag.
                  const touch = event.changedTouches[0];
                  if (
                    event.touches.length ||
                    !event.cancelable ||
                    !event.currentTarget.contains(
                      document.elementFromPoint(touch.clientX, touch.clientY),
                    )
                  )
                    return;
                  event.preventDefault();
                  event.currentTarget.focus({ preventScroll: true });
                  event.currentTarget.click();
                }}
                disabled={stock(p, v, orders) < n}
                onClick={() => add(p, v, n)}
              >
                {stock(p, v, orders) < n
                  ? "Insufficient stock"
                  : "Add to cart · " + money(p.prices[v] * n)}
              </button>
            </div>
            <Answers
              pairs={[
                [
                  "Texture and scent",
                  p.description +
                    " Scent notes include " +
                    p.note.toLowerCase().replace(" · ", " and ") +
                    ".",
                ],
                [
                  "Packaging",
                  "A frosted glass dropper bottle in " +
                    p.sizes.join(" or ") +
                    " ml. Select a size to see the difference.",
                ],
                [
                  "About this demo",
                  "This fictional product and its sample rating are for design exploration only. No orders or payments are accepted.",
                ],
              ]}
            />
          </section>
        </div>
      </div>
      <Collection except={p} />
    </>
  );
}
