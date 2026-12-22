"use client";
import dynamic from "next/dynamic";
import {
  useRef,
  useState,
  useEffect,
  useCallback,
  Component,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
const Model = dynamic(() => import("./ClinicalModel"), { ssr: false });
class Guard extends Component<{ children: ReactNode; onFail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
import { services, editorial } from "./catalog";
import Link from "next/link";
const labels = ["Dermis", "Hair root", "Treatment window", "Patella · kneecap"];
const studies = [
  {
    i: 1,
    title: "Skin layers",
    note: "From the surface down, explore the epidermis, dermis and fatty tissue underneath.",
  },
  {
    i: 2,
    title: "Hair follicles",
    note: "Follow a hair shaft beneath the scalp to the root inside its follicle.",
  },
  {
    i: 3,
    title: "Laser handpiece",
    note: "A generic laser handpiece with a grip and treatment window. Equipment at Alovia is unconfirmed.",
  },
  {
    i: 5,
    title: "Knee movement",
    note: "See how the lower leg moves relative to the thigh as the knee bends.",
  },
];
export function Stage({ initial }: { initial?: number }) {
  const [index, select] = useState(initial ?? 0);
  const { title, note, i } = studies[index],
    page = services[i];
  const [marked, mark] = useState(false);
  const pin = useRef<HTMLButtonElement>(null);
  const positionPin = useCallback((x: number, y: number, visible: boolean) => {
    const node = pin.current;
    if (!node) return;
    node.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    node.style.visibility = visible ? "visible" : "hidden";
  }, []);
  const el = useRef<HTMLDivElement>(null);
  const control = useRef({
    p: 0,
    target: 0,
    base: 0,
    zoom: 1,
    tilt: 0,
    visible: true,
    draw: () => {},
    drag: null as null | { id: number; x: number; base: number },
  });
  const [enabled, enable] = useState(false),
    [live, show] = useState(false);
  const ready = useCallback(() => {
    show(true);
    ScrollTrigger.refresh();
  }, []);
  const bind = useCallback((draw: () => void) => {
    control.current.draw = draw;
  }, []);
  const lost = useCallback(() => {
    show(false);
    enable(false);
  }, []);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(),
      node = el.current!,
      s = control.current;
    const observer = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting;
      if (s.visible) s.draw();
    });
    observer.observe(node);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let stop = () => {};
      const nav = navigator as Navigator & {
        deviceMemory?: number;
        connection?: { saveData?: boolean };
      };
      if ((nav.deviceMemory ?? 8) > 2 && !nav.connection?.saveData) {
        const near = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return;
            near.disconnect();
            const gl = document.createElement("canvas").getContext("webgl2");
            if (gl) {
              gl.getExtension("WEBGL_lose_context")?.loseContext();
              enable(true);
            }
          },
          { rootMargin: "750px" },
        );
        near.observe(node);
        stop = () => near.disconnect();
      }
      const update = (p: number) => {
        s.p = p;
        if (s.visible) s.draw();
      };
      ScrollTrigger.create({
        trigger: node,
        start: "top 85%",
        end: "bottom 15%",
        onUpdate: (self) => update(self.progress),
        onRefresh: (self) => update(self.progress),
      });
      return () => {
        stop();
        lost();
        update(0);
      };
    });
    let mounted = true;
    document.fonts.ready.then(() => {
      if (mounted) ScrollTrigger.refresh();
    });
    return () => {
      mounted = false;
      observer.disconnect();
      mm.revert();
    };
  }, [lost]);
  useEffect(() => {
    if (live) control.current.draw();
  }, [live]);
  function zoom(step: number) {
    const s = control.current;
    s.zoom = Math.max(0.8, Math.min(1.45, s.zoom + step));
    s.draw();
  }
  function turn(by: number) {
    const s = control.current;
    if (!by) {
      s.zoom = 1;
      mark(false);
    }
    s.base = by ? s.base + by : 0;
    s.target = s.base;
    s.tilt = 0;
    s.draw();
  }
  return (
    <section className="study" id="illustrations">
      <div className="wrap block lab">
        <div>
          <span className="eyebrow">Interactive illustrations</span>
          <h2 className="chapter">
            A closer <em>look</em>
          </h2>
          <div className="switches">
            {studies.map((item, j) => (
              <button
                key={item.i}
                aria-pressed={index === j}
                onClick={() => {
                  select(j);
                  turn(0);
                }}
              >
                {item.title}
              </button>
            ))}
          </div>
          <p>{editorial[page.id]}</p>
          <Link
            className="inline"
            href={initial === index ? "/#consult-" + page.id : page.path}
          >
            {initial === index
              ? "Consultation preview"
              : "Explore " + page.label}{" "}
            ↗
          </Link>
        </div>
        <div>
          <div className="stage" ref={el}>
            <div
              className={"viewer " + (live && enabled ? "live" : "")}
              role="img"
              aria-label={title}
              style={{
                backgroundImage: live
                  ? "none"
                  : "url(/study" + index + ".webp)",
              }}
              onPointerDown={(e) => {
                const s = control.current;
                if (!live || !e.isPrimary || s.drag) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                s.drag = { id: e.pointerId, x: e.clientX, base: s.base };
              }}
              onPointerMove={(e) => {
                const s = control.current;
                if (!e.isPrimary) return;
                if (s.drag) {
                  s.target = s.base =
                    s.drag.base + (e.clientX - s.drag.x) * 0.011;
                } else if (e.pointerType === "mouse") {
                  const r = e.currentTarget.getBoundingClientRect();
                  s.target =
                    s.base + ((e.clientX - r.left) / r.width - 0.5) * 0.28;
                  s.tilt = ((e.clientY - r.top) / r.height - 0.5) * 0.2;
                }
                s.draw();
              }}
              onLostPointerCapture={() => {
                control.current.drag = null;
              }}
              onPointerLeave={() => {
                const s = control.current;
                s.target = s.base;
                s.tilt = 0;
                s.draw();
              }}
            >
              {enabled && (
                <Guard onFail={lost}>
                  <Model
                    index={index}
                    positionPin={positionPin}
                    bind={bind}
                    control={control}
                    ready={ready}
                    lost={lost}
                  />
                </Guard>
              )}
            </div>
            {enabled && live && (
              <>
                <button
                  className="pin"
                  ref={pin}
                  onClick={() => mark((v) => !v)}
                  aria-expanded={marked}
                  aria-label={"Identify " + labels[index]}
                >
                  <Plus size={16} />
                </button>
                <div className="modelTag" aria-live="polite">
                  {marked ? labels[index] : "Drag to rotate"}
                </div>
                <div
                  className="turn"
                  role="group"
                  aria-label="Illustration controls"
                >
                  <button aria-label="Zoom out" onClick={() => zoom(-0.15)}>
                    <ZoomOut size={18} />
                  </button>
                  <button aria-label="Rotate left" onClick={() => turn(-0.48)}>
                    <ChevronLeft size={19} />
                  </button>
                  <button aria-label="Reset rotation" onClick={() => turn(0)}>
                    <RotateCcw size={16} />
                  </button>
                  <button aria-label="Rotate right" onClick={() => turn(0.48)}>
                    <ChevronRight size={19} />
                  </button>
                  <button aria-label="Zoom in" onClick={() => zoom(0.15)}>
                    <ZoomIn size={18} />
                  </button>
                </div>
              </>
            )}
          </div>
          <p className="caption" aria-live="polite">
            {note} Simplified, not to scale.
          </p>
        </div>
      </div>
    </section>
  );
}
export function ScrollArt() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion:no-preference) and (hover:hover) and (pointer:fine)",
      () => {
        const hero = document.querySelector<HTMLElement>(".clinic");
        if (!hero) return;
        const options = { duration: 0.65, ease: "power3.out" };
        const pan = gsap.quickTo(".depth", "x", options),
          rise = gsap.quickTo(".depth", "y", options);
        const track = (e: PointerEvent) => {
          const r = hero.getBoundingClientRect();
          pan((e.clientX / r.width - 0.5) * 18);
          rise(((e.clientY - r.top) / r.height - 0.5) * 12);
        };
        const reset = () => {
          pan(0);
          rise(0);
        };
        const button = hero.querySelector<HTMLElement>(".actions .pill")!;
        const pull = gsap.quickTo(button, "x", {
          duration: 0.3,
          ease: "power3.out",
        });
        const attract = (e: PointerEvent) => {
          const r = button.getBoundingClientRect();
          pull(((e.clientX - r.left) / r.width - 0.5) * 10);
        };
        const release = () => pull(0);
        button.addEventListener("pointermove", attract);
        button.addEventListener("pointerleave", release);
        hero.addEventListener("pointermove", track);
        hero.addEventListener("pointerleave", reset);
        return () => {
          button.removeEventListener("pointermove", attract);
          button.removeEventListener("pointerleave", release);
          hero.removeEventListener("pointermove", track);
          hero.removeEventListener("pointerleave", reset);
        };
      },
    );
    let active = true;
    const images = Array.from(document.images).filter(
      (img) => !img.width || !img.height,
    );
    const refresh = () => {
      if (active) ScrollTrigger.refresh();
    };
    images.forEach((img) =>
      img.addEventListener("load", refresh, { once: true }),
    );
    document.fonts.ready.then(refresh);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (document.querySelector(".clinic")) {
        const scrollTrigger = {
          trigger: ".clinic",
          start: "top top",
          end: "bottom top",
          scrub: true,
        };
        const exit = gsap.timeline({
          scrollTrigger,
          defaults: { ease: "none" },
        });
        exit
          .to(".exam img", { scale: 1.18, yPercent: 7 }, 0)
          .to(
            ".clinic .lead",
            { yPercent: -10, rotationX: 8, transformPerspective: 900 },
            0,
          )
          .to(".lead h1 em", { xPercent: 5 }, 0)
          .to(".studyLink", { y: -32 }, 0);
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#about",
              start: "top bottom",
              end: "bottom 38%",
              scrub: true,
            },
            defaults: { ease: "none" },
          })
          .fromTo(
            ".inset",
            { yPercent: 24, rotate: 4 },
            { yPercent: -16, rotate: -2 },
            0,
          )
          .fromTo(
            ".introCopy h2",
            {
              letterSpacing: "-.018em",
              rotationX: 15,
              transformPerspective: 700,
            },
            { letterSpacing: "-.052em", rotationX: 0 },
            0,
          )
          .fromTo(".introCopy p", { y: 34 }, { y: -6 }, 0);
      }
      document.querySelectorAll(".reveal").forEach((el) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 94%",
            end: "top 18%",
            scrub: true,
          },
        });
        tl.fromTo(
          el,
          { clipPath: "inset(9% 13% 12% 0 round 6% 6% 6% 6%)" },
          { clipPath: "inset(0% 0% 0% 0% round 0% 0% 0 0)", ease: "none" },
          0,
        ).fromTo(
          el.querySelector("img"),
          { scale: 1.24, yPercent: 7 },
          { scale: 1, yPercent: 0, ease: "none" },
          0,
        );
      });
      document.querySelectorAll(".chapter").forEach((el) => {
        gsap.from(el, {
          y: 42,
          letterSpacing: "-.01em",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "top 65%",
            scrub: true,
          },
        });
      });
    });
    return () => {
      active = false;
      images.forEach((img) => img.removeEventListener("load", refresh));
      mm.revert();
    };
  }, []);
  return null;
}
