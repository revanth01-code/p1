"use client";
import { canRender } from "../rendering";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  useRef,
  useState,
  useEffect,
  useCallback,
  Component,
  type ReactNode,
} from "react";
import {
  Rotate3D,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { photo, type Product } from "./products";
const Bottle = dynamic(() => import("./Bottle"), { ssr: false });
class SafeScene extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function Viewer({
  product,
  variant = 0,
  mode = "detail",
}: {
  product: Product;
  variant?: number;
  mode?: "detail" | "hero" | "story";
}) {
  const hero = mode === "hero",
    story = mode === "story";
  const box = useRef<HTMLDivElement>(null);
  const pose = useRef({
    angle: 0,
    tilt: hero ? -0.24 : 0,
    pitch: 0.08,
    y: 0,
    zoom: hero ? 1.03 : 1,
    light: -4,
    instant: true,
    visible: true,
    draw: null as null | (() => void),
  });
  const [live, setLive] = useState(false),
    [loaded, show] = useState(false),
    [view, pick] = useState(0),
    [zoom, scale] = useState(1);
  const start = useRef<number | null>(null);
  const ready = useCallback(() => show(true), []);
  const fail = useCallback(() => {
    pose.current.instant = true;
    setLive(false);
    show(false);
  }, []);
  useEffect(() => {
    const el = box.current!,
      t = pose.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let trigger: ScrollTrigger | undefined;
    let capable = false;
    let prev = 0;
    let revision = 0;
    async function setup() {
      const current = ++revision;
      trigger?.kill();
      capable = !reduce.matches;
      if (!capable) {
        fail();
        return;
      }
      if (hero || story) {
        const { ScrollTrigger } = await import("./story");
        if (current !== revision) return;

        trigger = ScrollTrigger.create({
          trigger: story ? el.parentElement! : el,
          start: story ? "top bottom" : "top top",
          end: "bottom top",
          onUpdate: ({ progress: p }) => {
            t.angle += (p - prev) * (story ? Math.PI * 2 : 1.9);
            prev = p;
            t.tilt = hero ? -0.24 + p * 0.48 : 0.25 - p * 0.5;
            t.zoom = hero ? 1.03 + p * 0.28 : 1 + p * 0.66;
            t.y = story ? -p * 0.7 : p * 0.36;
            t.light = -4 + p * 8;
            el.style.setProperty("--drift", p * 80 + "px");
            if (t.visible && !document.hidden) t.draw?.();
          },
        });
      }
    }
    void setup();
    const obs = new IntersectionObserver(
      ([entry]) => {
        t.visible = entry.isIntersecting;
        if (t.visible) {
          if (capable && canRender()) setLive(true);
          t.draw?.();
        }
      },
      { rootMargin: "0px" },
    );
    obs.observe(el);
    const visibility = () => {
      if (!document.hidden && t.visible) t.draw?.();
    };
    document.addEventListener("visibilitychange", visibility);
    const change = () => {
      void setup();
      obs.unobserve(el);
      obs.observe(el);
    };
    reduce.addEventListener("change", change);
    return () => {
      revision++;
      obs.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      trigger?.kill();
      reduce.removeEventListener("change", change);
    };
  }, [hero, story, fail]);
  function rotate(by: number) {
    if (!loaded) {
      pick((i) => (i + (by > 0 ? 1 : 2)) % 3);
      return;
    }
    const t = pose.current;
    t.angle += by;
    t.draw?.();
  }
  function changeZoom(value: number) {
    scale(value);
    pose.current.zoom = value;
    pose.current.draw?.();
  }
  function select(i: number) {
    pick(i);
    Object.assign(pose.current, {
      angle: i === 1 ? Math.PI : 0,
      tilt: i === 2 ? -0.24 : 0,
      pitch: i === 2 ? 0.34 : 0.08,
      y: i === 2 ? -0.95 : 0,
    });
    changeZoom(i === 2 ? 1.6 : 1);
  }
  return (
    <div className={"productView " + mode} ref={box}>
      {hero && (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className={"pearl orb" + i} />
          ))}
        </>
      )}
      <div
        className="rotation"
        role="group"
        tabIndex={0}
        aria-label={
          product.name + " product viewer. Use left and right arrows to turn."
        }
        onKeyDown={(e) => {
          if (["ArrowRight", "ArrowLeft", "Home"].includes(e.key)) {
            e.preventDefault();
            if (e.key === "Home") {
              select(0);
              if (hero) pose.current.tilt = -0.24;
            } else rotate(e.key === "ArrowLeft" ? -0.6 : 0.6);
          }
        }}
        onPointerDown={(e) => {
          start.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onLostPointerCapture={() => (start.current = null)}
        onPointerMove={(e) => {
          const t = pose.current;
          if (start.current !== null) {
            const d = e.clientX - start.current;
            if (loaded || Math.abs(d) > 45) {
              rotate(d * 0.016);
              start.current = e.clientX;
            }
          } else if (loaded && e.pointerType === "mouse") {
            t.light =
              -5 +
              (4 * (e.clientX - e.currentTarget.getBoundingClientRect().left)) /
                e.currentTarget.clientWidth;
            t.draw?.();
          }
        }}
      >
        <div
          className="still"
          style={{
            opacity: loaded ? 0 : 1,
            transform: "scale(" + (view === 2 ? zoom / 1.6 : zoom) + ")",
          }}
        >
          <Image
            src={photo(product, variant, view)}
            alt={product.name + " " + product.sizes[variant] + " ml"}
            fill
            loading={story ? "lazy" : "eager"}
            fetchPriority={story ? "auto" : "high"}
            draggable={false}
          />
        </div>
        {live && (
          <SafeScene fail={fail}>
            <Bottle
              product={product}
              variant={variant}
              pose={pose}
              ready={ready}
              fail={fail}
            />
          </SafeScene>
        )}
      </div>
      {mode === "detail" && (
        <span className="viewHint">
          <Rotate3D size={17} />
          {loaded ? "Drag to rotate" : "Static views"}
        </span>
      )}{" "}
      {!story && (
        <div className="turnTools">
          {hero ? (
            <button onClick={() => rotate(Math.PI)}>
              <Rotate3D size={20} />
              {loaded ? "Drag to rotate" : "Change view"}
            </button>
          ) : (
            <>
              <button aria-label="Rotate left" onClick={() => rotate(-0.65)}>
                <ChevronLeft />
              </button>
              <button
                aria-label="Zoom out"
                disabled={zoom <= 0.8}
                onClick={() => changeZoom(Math.max(0.8, zoom - 0.2))}
              >
                <ZoomOut />
              </button>
              <button aria-label="Reset view" onClick={() => select(0)}>
                <RotateCcw />
              </button>
              <button
                aria-label="Zoom in"
                disabled={zoom >= 2}
                onClick={() => changeZoom(Math.min(2, zoom + 0.2))}
              >
                <ZoomIn />
              </button>
              <button aria-label="Rotate right" onClick={() => rotate(0.65)}>
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      )}
      {mode === "detail" && (
        <div className="gallery">
          {["Front", "Back", "Detail"].map((label, i) => (
            <button
              key={i}
              aria-label={label + " view"}
              aria-pressed={view === i}
              onClick={() => select(i)}
            >
              <Image
                src={photo(product, variant, i)}
                width={62}
                height={68}
                alt={label}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
