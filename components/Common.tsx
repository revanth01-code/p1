import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type Page, childrenOf } from "./catalog";
export function Art({ index = 0 }: { index?: number }) {
  return (
    <div className="reveal">
      <Image
        src={index ? "/care" + (index - 1) + ".webp" : "/exam.webp"}
        width={index ? 506 : 1536}
        height={index ? 506 : 1024}
        loading="eager"
        alt=""
      />
    </div>
  );
}
export function Topics({ page, except }: { page: Page; except?: string }) {
  return (
    <div className="topics">
      {childrenOf(page)
        .filter((p) => p.id !== except)
        .map((p) => (
          <Link
            prefetch={false}
            transitionTypes={["deeper"]}
            key={p.id}
            href={p.path}
          >
            {p.label}
            <ArrowUpRight size={18} />
          </Link>
        ))}
    </div>
  );
}
