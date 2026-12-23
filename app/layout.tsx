import "./globals.css";
import "./experience.css";
import localFont from "next/font/local";
import Link from "next/link";
import { Header, Brand } from "../components/Header";
import { services, get } from "../components/catalog";
const sans = localFont({
  src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  variable: "--sans",
  weight: "100 900",
  display: "swap",
});
export const metadata = {
  title: "Alovia Healthcare | Aesthetics & Wellness",
  description:
    "Explore cosmetic care, physiotherapy and Ayurveda with Alovia Healthcare.",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body className={sans.variable}>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="demoBar" id="top">
          Independent redesign demo <span>·</span> No live bookings or payments
        </div>
        <Header />
        <main id="main">{children}</main>
        <footer>
          <div className="wrap">
            <a className="topLink" href="#top">
              Back to top ↑
            </a>
            <div className="columns">
              <div>
                <Brand />
                <p>
                  Healthcare, aesthetics
                  <br />
                  and wellness
                </p>
              </div>
              {[
                [
                  "Information",
                  ...["P02", "P03", "P41", "P49", "P50", "P42"].map(get),
                ],
                ["Services", ...services],
              ].map(([title, ...links]) => (
                <div key={String(title)}>
                  <strong>{String(title)}</strong>
                  {links.map(
                    (p) =>
                      typeof p !== "string" && (
                        <Link prefetch={false} key={p.id} href={p.path}>
                          {p.label}
                        </Link>
                      ),
                  )}
                </div>
              ))}
              <div>
                <strong>Reach us</strong>
                <Link prefetch={false} href="/contact">
                  Contact information ↗
                </Link>
                <p>
                  Phone, email, address and social profiles await confirmation.
                </p>
                <Link prefetch={false} href="/#consult">
                  Consultation preview ↗
                </Link>
              </div>
            </div>
            <Link prefetch={false} href="/admin">
              Company dashboard · Demo access
            </Link>
            <small>
              Alovia Healthcare · Independent redesign demo · No bookings or
              payments · AI illustrations depict fictional people and settings.
            </small>
          </div>
        </footer>
      </body>
    </html>
  );
}
