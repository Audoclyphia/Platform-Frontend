import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Audoclyphia",
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
