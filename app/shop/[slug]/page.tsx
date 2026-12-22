import { products } from "../../../components/shop/products";
import { Detail } from "../../../components/shop/Store";
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <Detail key={slug} product={products.find((p) => p.slug === slug)!} />;
}
