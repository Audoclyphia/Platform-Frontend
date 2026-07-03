"use client";

import { BrandLogo } from "@/components/brand/BrandLogo";

export default function LogoDebugPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#1A1817] gap-20 p-20">
      <div id="logo-xl">
        <BrandLogo size="xl" />
      </div>
      
      <div id="logo-lg">
        <BrandLogo size="lg" />
      </div>

      <div id="logo-icon-only">
        <BrandLogo size="xl" showIcon={true} className="flex-col" layout="stacked" />
      </div>
    </div>
  );
}
