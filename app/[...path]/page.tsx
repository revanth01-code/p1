import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import {
  get,
  all,
  editorial,
  services,
  childrenOf,
  type Page,
} from "../../components/catalog";
import { Art, Topics } from "../../components/Common";
import { artworkStyle } from "../../components/artwork";
import { Payment, Review } from "../../components/Demos";
import { Stage, ScrollArt } from "../../components/ServiceExperience";
type Props = { params: Promise<{ path: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return all
    .filter((x) => x.path !== "/")
    .map((x) => ({ path: x.path.slice(1).split("/") }));
}
async function record({ params }: Props) {
  const key = "/" + (await params).path.join("/");
  return all.find((x) => x.path === key) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return { title: (await record(props)).label + " | Alovia Healthcare" };
}
function Categories({ except }: { except?: Page }) {
  return (
    <section className="dark">
      <div className="wrap split block">
        <h2>{except ? "Other services" : "Our services"}</h2>
        <div>
          {services
            .filter((p) => p !== except)
            .map((p) => (
              <Link
                prefetch={false}
                key={p.id}
                className="direct"
                href={p.path}
              >
                {p.label}
                <ArrowUpRight />
              </Link>
            ))}
        </div>
      </div>
    </section>
  );
}
const utility: Record<string, string> = {
  P41: "Current clinic address, telephone number, email and social profiles are awaiting confirmation.",
  P49: "The complete original privacy policy is unavailable. This preview does not establish a privacy policy.",
  P50: "The original terms and conditions are unavailable. This page is a preview only.",
  P03: "Preview the review form for a service and city.",
  P42: "Explore the payment interface without entering personal or financial details.",
};
export default async function Destination(props: Props) {
  const page = await record(props);
  const family = services.find((p) => p.id === (page.parent || page.id));
  const index = family ? services.indexOf(family) + 1 : 0;
  const study = [2, 3, 4, 6].indexOf(index);
  const service = family && family === page;
  const related = family ? childrenOf(family) : [];
  const topics = related.length > 0;
  const ordinal = related.indexOf(page) + 1;
  const legal = ["P49", "P50"].includes(page.id);
  return (
    <ViewTransition
      key={page.id}
      default="none"
      enter={{ deeper: "deeper", up: "returning", default: "arrive" }}
      exit={{ deeper: "recede", default: "none" }}
    >
      <article>
        <ScrollArt />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="crumb">
            <Link prefetch={false} href="/">
              Home
            </Link>
            {family && (
              <Link prefetch={false} href="/#services">
                Services
              </Link>
            )}
            {page.parent && (
              <Link
                prefetch={false}
                transitionTypes={["up"]}
                href={get(page.parent).path}
              >
                {get(page.parent).label}
              </Link>
            )}
            <span aria-current="page">{page.label}</span>
          </nav>
          <div className={"destination " + (family && !service ? "topic" : "")}>
            <div>
              <span className="eyebrow">
                {family
                  ? service
                    ? "Our services"
                    : family.label +
                      " · " +
                      String(ordinal).padStart(2, "0") +
                      " / " +
                      related.length
                  : "Alovia Healthcare"}
              </span>
              <h1>{page.label}</h1>
              <p>
                {editorial[page.id] ||
                  utility[page.id] ||
                  "Full details for this topic are unavailable in this preview."}
              </p>
              {legal ? (
                <Link prefetch={false} className="inline" href="/">
                  Return home <ArrowUpRight size={18} />
                </Link>
              ) : (
                <Link
                  prefetch={false}
                  className="pill"
                  href={family ? "/#consult-" + family.id : "/#consult"}
                >
                  Consultation preview <ArrowUpRight size={18} />
                </Link>
              )}
              {page.id === "P02" && (
                <Link prefetch={false} className="inline" href="/reviews">
                  Review <ArrowUpRight size={18} />
                </Link>
              )}
              {topics && (
                <a className="inline" href="#related">
                  {service ? "View treatments" : "Explore " + family?.label}{" "}
                  <ArrowUpRight size={17} />
                </a>
              )}
            </div>
            {page.id === "P42" ? (
              <Payment />
            ) : page.id === "P03" ? (
              <Review />
            ) : page.id === "P41" ? (
              <div className="contact">
                <h2>Reach us</h2>
                <p>Historical location · Gachibowli, Hyderabad</p>
                <h2>Follow us</h2>
                <p>Facebook · Instagram · LinkedIn · Twitter</p>
                <small>
                  Historical listings only. Active profiles and visiting
                  arrangements are unverified.
                </small>
              </div>
            ) : legal ? null : (
              <div
                className="illustration"
                style={family && artworkStyle(family.id)}
              >
                <Art index={index} />
                <small>
                  AI illustration · {family?.label || "Skin assessment"}
                </small>
              </div>
            )}
          </div>
          {topics && family && (
            <section id="related" className="block related">
              <h2 className="chapter">
                {service ? "Treatment directory" : "More in " + family.label}
              </h2>
              <Topics page={family} except={page.id} />
              {!service && (
                <Link
                  prefetch={false}
                  className="inline"
                  transitionTypes={["up"]}
                  href={family.path}
                >
                  Back to {family.label} <ArrowUpRight size={17} />
                </Link>
              )}
            </section>
          )}
        </div>
        {service && study >= 0 && <Stage initial={study} />}
        {(family || page.id === "P02") && <Categories except={family} />}
      </article>
    </ViewTransition>
  );
}
