"use client";

import { AnimatedLogo } from "@/components/brand/AnimatedLogo";

export default function LogoDebugPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#1A1817] gap-20 p-20">
      <div id="logo-xl">
        <AnimatedLogo size="xl" />
      </div>
      
      <div id="logo-lg">
        <AnimatedLogo size="lg" />
      </div>

      <div id="logo-icon-only">
        <AnimatedLogo size="xl" showIcon={true} className="flex-col" layout="stacked" />
      </div>
    </div>
  );
}
