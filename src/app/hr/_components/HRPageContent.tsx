"use client";

import { MotionConfig } from "framer-motion";
import "../hr-page.css";
import ControlLayerSection from "./ControlLayerSection";
import CoverageSection from "./CoverageSection";
import CtaSection from "./CtaSection";

import HeroSection from "./HeroSection";
import PricingSection from "./PricingSection";
import WorkstreamsSection from "./WorkstreamsSection";

export default function HRPageContent() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="hr-page geist flex min-h-screen flex-col bg-white text-black">
        <nav aria-label="HR sections" className="flex flex-wrap justify-center gap-6 py-4 text-sm"><a href="#workflows">Product tour</a><a href="#coverage">Coverage</a><a href="#pricing">Plans</a></nav>
        <HeroSection />
        <WorkstreamsSection />
        <ControlLayerSection />
        <CoverageSection />
        <PricingSection />
        <CtaSection />
      </main>
    </MotionConfig>
  );
}
