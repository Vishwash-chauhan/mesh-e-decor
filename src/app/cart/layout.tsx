import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart | Mesh ‘E’ Decor",
  description: "Review your selected Mesh ‘E’ Decor pieces and place your order.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
