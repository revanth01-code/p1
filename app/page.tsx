import { ViewTransition } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Scale,
  ScanFace,
  Waves,
  ScanLine,
  Leaf,
  Activity,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { about, faq, services, childrenOf, get } from "../components/catalog";
import { Stage, ScrollArt } from "../components/Stage";
import { Topics } from "../components/Common";
import { Discovery } from "../components/Discovery";
import { Consult } from "../components/Demos";
export default function Home() {
  return (
    <ViewTransition
      enter="arrive"
      exit={{ deeper: "recede", default: "none" }}
      default="none"
    >
      <div>
        <ScrollArt />
        <section className="clinic">
          <div className="exam">
            <picture className="depth">
              <source
                media="(max-width: 480px)"
                sizes="110vw"
                srcSet="/exam-960.webp 960w, /exam.webp 1536w"
              />
              <Image
                loading="eager"
                fetchPriority="high"
                fill
                src="/exam.webp"
                alt="Illustrative skin assessment with a handheld scope"
              />
            </picture>
          </div>
          <div className="wrap lead">
            <span className="eyebrow">Alovia Healthcare</span>
            <h1>
              <span>
                <b>Aesthetics &amp;</b>
              </span>{" "}
              <span>
                <em>Wellness</em>
              </span>
            </h1>
            <p>
              Cosmetic treatments, physiotherapy and holistic care for your
              skin, hair and body.
            </p>
            <div className="actions">
              <a className="pill" href="#services">
                Explore treatments <ArrowUpRight size={18} />
              </a>
              <a className="pill outline" href="#consult">
                <CalendarDays size={17} />
                Consultation
              </a>
            </div>
          </div>
          <a className="studyLink" href="#illustrations">
            <ScanLine size={19} /> Explore in 3D <ArrowDown size={16} />
          </a>
          <small>AI illustration</small>
        </section>
        <nav className="quick" aria-label="Explore services">
          {services.map((p, i) => {
            const Icon = [Scale, ScanFace, Waves, ScanLine, Leaf, Activity][i];
            return (
              <Link prefetch={false} key={p.id} href={p.path}>
                <Icon strokeWidth={1.35} />
                {p.label}
                <ArrowUpRight size={15} />
              </Link>
            );
          })}
        </nav>
        <div className="wrap">
          <section id="about">
            <div className="portrait">
              <div className="reveal">
                <Image
                  src="/care5.webp"
                  width={506}
                  height={506}
                  alt="Illustration of a guided mobility exercise"
                />
              </div>
              <Image
                className="inset"
                src="/care1.webp"
                alt="Illustrated skin assessment"
                width={506}
                height={506}
              />
            </div>
            <div className="introCopy">
              <span className="eyebrow">About us</span>
              <h2>
                Alovia <em>Healthcare</em>
              </h2>
              <p>{about}</p>
              <div className="aboutLinks">
                <Link prefetch={false} className="inline" href="/about">
                  About Alovia <ArrowUpRight size={17} />
                </Link>
                <a className="inline" href="#directory">
                  Find a treatment <ArrowDown size={16} />
                </a>
              </div>
            </div>
          </section>
        </div>
        <Discovery />
        <Stage />
        <section className="feature wrap block">
          <div className="reveal">
            <Image
              src="/care0.webp"
              width={506}
              height={506}
              alt="Illustrative nutrition consultation"
            />
          </div>
          <div>
            <span className="eyebrow">Slimming</span>
            <h2 className="chapter">
              Weight loss <em>programs</em>
            </h2>
            <p>
              Explore Alovia’s approach to individual weight management goals.
            </p>
            <Link prefetch={false} className="pill" href={get("P05").path}>
              Weight Loss Management <ArrowUpRight size={18} />
            </Link>
          </div>
        </section>
        <section className="dark" id="directory">
          <div className="wrap block split">
            <h2 className="chapter">
              Treatment <em>directory</em>
            </h2>
            <div>
              {services.map((p) =>
                childrenOf(p).length ? (
                  <details key={p.id}>
                    <summary>{p.label}</summary>
                    <Topics page={p} />
                  </details>
                ) : (
                  <Link
                    prefetch={false}
                    key={p.id}
                    className="direct"
                    href={p.path}
                  >
                    {p.label}
                    <ArrowUpRight />
                  </Link>
                ),
              )}
            </div>
          </div>
        </section>
        <Consult />
        <section className="wrap block split">
          <h2 className="chapter">FAQs</h2>
          <div>
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="reviews">
          <div className="wrap row">
            <h2>Reviews</h2>
            <Link prefetch={false} className="inline" href="/reviews">
              Preview review form <ArrowUpRight size={18} />
            </Link>
          </div>
        </section>
      </div>
    </ViewTransition>
  );
}
