import { modules } from "../routes";
import Dashboard from "../Dashboard";
export function generateStaticParams() {
  return modules.map((module) => ({ module }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  return <Dashboard tab={(await params).module} />;
}
