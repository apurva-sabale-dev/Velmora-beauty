"use client";

import dynamic from "next/dynamic";

const HomePage = dynamic(
  () => import("@/components/home-page").then((mod) => mod.HomePage),
  {
    ssr: false,
    loading: () => <div className="min-h-screen bg-background" aria-hidden="true" />,
  },
);

export default function Page() {
  return <HomePage />;
}
