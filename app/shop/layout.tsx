import { Drawer } from "../../components/shop/Bag";
import "./shop.css";
export const metadata = {
  title: "Alovia | Personal care shop demo",
  description:
    "Explore a sample collection in 3D. All products, prices and reviews are fictional.",
};
export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="store">
      {children}
      <Drawer />
    </div>
  );
}
