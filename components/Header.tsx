"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, useEffect } from "react";
import { ChevronDown, ArrowUpRight, Menu, X } from "lucide-react";
import { primary, childrenOf } from "./catalog";
import { CartButton } from "./shop/Bag";
export function Brand() {
  return (
    <Link prefetch={false} href="/" className="brand" aria-label="Alovia home">
      <svg viewBox="0 0 60 52" aria-hidden>
        {[1, -1].map((n) => (
          <g
            key={n}
            transform={n === 1 ? "" : "translate(60 0) scale(-1 1)"}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M30 30Q21 6 2 3C4 24 11 25 25 29C8 24 6 36 13 46Q27 45 30 30ZM30 30Q23 21 10 12M30 30Q19 31 15 40M30 30Q29 17 24 13" />
          </g>
        ))}
      </svg>
      Alovia
    </Link>
  );
}
export function Header() {
  const path = usePathname();
  const shop = path.startsWith("/shop");
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, set] = useState("");
  const wrap = useRef<HTMLElement>(null);
  function close() {
    set("");
    dialog.current?.close();
  }
  useEffect(() => {
    function outside(e: Event) {
      if (!wrap.current?.contains(e.target as Node)) set("");
    }
    function resize() {
      if (innerWidth >= 1200 && dialog.current?.open) close();
    }
    if (open) document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", resize);
    };
  }, [open]);
  function nav(mode: string) {
    return (
      <nav aria-label={mode === "desktop" ? "Main" : "Mobile"}>
        <ul>
          {shop
            ? [
                ["Shop", "/shop"],
                ["Collection", "/shop#collection"],
                ["The bottle", "/shop#design"],
                ["FAQ", "/shop#faq"],
                ["Healthcare ↗", "/"],
              ].map(([title, url]) => (
                <li key={url}>
                  <Link
                    prefetch={false}
                    href={url}
                    onClick={close}
                    aria-current={path === url ? "page" : undefined}
                  >
                    {title}
                  </Link>
                </li>
              ))
            : primary.map((p) => {
                const kids = childrenOf(p),
                  id = mode + p.id,
                  active = open === id;
                return (
                  <li
                    key={id}
                    onBlur={(e) => {
                      if (
                        mode === "desktop" &&
                        !e.currentTarget.contains(e.relatedTarget)
                      )
                        set("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && active) {
                        e.preventDefault();
                        set("");
                        document.getElementById(id + "btn")?.focus();
                      }
                    }}
                  >
                    <Link
                      prefetch={false}
                      href={p.path}
                      onClick={close}
                      aria-current={path === p.path ? "page" : undefined}
                    >
                      {p.label}
                    </Link>
                    {kids.length > 0 && (
                      <>
                        <button
                          id={id + "btn"}
                          aria-label={p.label + " menu"}
                          aria-expanded={active}
                          aria-controls={id}
                          onClick={() => set(active ? "" : id)}
                        >
                          <ChevronDown size={15} />
                        </button>
                        <div className="mega" hidden={!active} id={id}>
                          <div>
                            <span className="eyebrow">Explore</span>
                            <h2>{p.label}</h2>
                          </div>
                          <ul>
                            {kids.map((k) => (
                              <li key={k.id}>
                                <Link
                                  prefetch={false}
                                  href={k.path}
                                  onClick={close}
                                >
                                  {k.label}
                                  <ArrowUpRight size={16} />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
          {!shop && (
            <li>
              <Link prefetch={false} href="/shop" onClick={close}>
                Shop
              </Link>
            </li>
          )}
        </ul>
      </nav>
    );
  }
  if (path.startsWith("/admin")) return null;
  return (
    <header ref={wrap} className={shop ? "shopHead" : undefined}>
      <div className="bar">
        <Brand />
        {nav("desktop")}
        {shop ? (
          <CartButton />
        ) : (
          <Link
            prefetch={false}
            className="pill"
            href="/#consult"
            onClick={close}
          >
            Consultation <ArrowUpRight size={17} />
          </Link>
        )}
        <button
          className="burger"
          aria-label="Open navigation"
          onClick={() => {
            set("");
            dialog.current?.showModal();
          }}
        >
          <Menu />
        </button>
      </div>
      <dialog ref={dialog} aria-label="Navigation" onClose={() => set("")}>
        <div>
          <div className="row">
            <span className="eyebrow">Menu</span>
            <button aria-label="Close navigation" onClick={close}>
              <X />
            </button>
          </div>
          {nav("mobile")}
        </div>
      </dialog>
      <noscript>
        <Link prefetch={false} href="/#directory">
          Service directory
        </Link>
      </noscript>
    </header>
  );
}
