"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useDemo } from "../../../components/demo";
import { Detail } from "../../../components/shop/Store";
function Preview() {
  const id = useSearchParams().get("id");
  const product = useDemo().items.find((p) => p.slug === id);
  return product ? (
    <Detail product={product} />
  ) : (
    <p>Sample unavailable in this browser</p>
  );
}
export default function Page() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
