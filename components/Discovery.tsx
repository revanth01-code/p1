"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Eye } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { editorial, services } from "./catalog";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
export function Discovery() {
  const [active, choose] = useState(0),
    root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      root.current!.querySelectorAll(".service").forEach((el, i) => {
        const followScroll = () => {
          if (!root.current?.contains(document.activeElement)) choose(i);
        };
        ScrollTrigger.create({
          trigger: el,
          start: "top 57%",
          end: "bottom 57%",
          onEnter: followScroll,
          onEnterBack: followScroll,
        });
      });
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="services" className="wrap block">
      <span className="eyebrow">Care directory</span>
      <h2 className="chapter">Our services</h2>
      <div className="discover" ref={root}>
        <div className="preview">
          {services.map((p, i) => (
            <Image
              key={p.id}
              className={active === i ? "chosen" : ""}
              src={"/care" + i + ".webp"}
              width={506}
              height={506}
              alt=""
            />
          ))}
          <span>{services[active].label}</span>
          <p>{editorial[services[active].id]}</p>
        </div>
        <div>
          {services.map((p, i) => (
            <div
              className="service"
              key={p.id}
              data-active={active === i}
              onPointerMove={(e) => {
                if (e.pointerType === "mouse") choose(i);
              }}
              onFocus={() => choose(i)}
            >
              <button
                aria-label={"Preview " + p.label}
                aria-pressed={active === i}
                onClick={() => choose(i)}
              >
                <Eye size={18} />
              </button>
              <Link href={p.path}>
                <small>0{i + 1}</small>
                {p.label}
                <ArrowUpRight strokeWidth={1.2} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

