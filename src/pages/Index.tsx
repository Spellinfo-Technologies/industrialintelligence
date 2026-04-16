import SEOHead from "@/components/SEOHead";
import HUDNavbar from "@/components/HUDNavbar";
import HeroSection from "@/components/sections/HeroSection";
import IntelligenceGrid from "@/components/animations/IntelligenceGrid";
import TrustedBySection from "@/components/sections/TrustedBySection";
import SolutionsSection from "@/components/sections/SolutionsSection";
import IndustriesHomeSection from "@/components/sections/IndustriesHomeSection";
import HighValueIndustriesSection from "@/components/sections/HighValueIndustriesSection";
import PlatformSection from "@/components/sections/PlatformSection";
import ExecutiveROIDashboard from "@/components/sections/ExecutiveROIDashboard";
import ExecutiveDashboardPreview from "@/components/sections/ExecutiveDashboardPreview";
import IndustryBenchmarkComparison from "@/components/sections/IndustryBenchmarkComparison";
import ValueSection from "@/components/sections/ValueSection";
import CustomerStoriesSection from "@/components/sections/CustomerStoriesSection";
import CapabilitiesSection from "@/components/sections/CapabilitiesSection";
import WhyUsSection from "@/components/sections/WhyUsSection";
import CTASection from "@/components/sections/CTASection";
import EnterpriseReadinessSection from "@/components/sections/EnterpriseReadinessSection";
import EnterpriseProofSection from "@/components/sections/EnterpriseProofSection";
import Footer from "@/components/sections/Footer";
import { StickyCTA } from "@/components/ConversionCTA";

const Index = () => {
  return (
    <>
      <SEOHead path="/" />

      <div className="min-h-screen bg-arc-black relative">
        <IntelligenceGrid />
        <HUDNavbar />
        <StickyCTA />
        <main>
          {/* 1. HERO - Cinematic Arc Reactor Brain */}
          <HeroSection />

          {/* 2. TRUSTED BY - CEO-Level Social Proof */}
          <TrustedBySection />

          {/* 3. SOLUTIONS */}
          <SolutionsSection />

          {/* 4. INDUSTRIES - Current Focus */}
          <IndustriesHomeSection />

          {/* 4.5 HIGH-VALUE INDUSTRIES - New Industrial 5.0 Sectors */}
          <HighValueIndustriesSection />

          {/* 5. PLATFORM */}
          <PlatformSection />

          {/* 5.5 EXECUTIVE DASHBOARD PREVIEW - Reactor-Style Charts */}
          <ExecutiveDashboardPreview />

          {/* 5.6 EXECUTIVE ROI DASHBOARD - Psychologically Addictive */}
          <ExecutiveROIDashboard />

          {/* 5.7 INDUSTRY BENCHMARK COMPARISON - Competitive Psychology */}
          <IndustryBenchmarkComparison />

          {/* 6. VALUE & ROI */}
          <ValueSection />

          {/* 7. CUSTOMER STORIES */}
          <CustomerStoriesSection />

          {/* 8. CAPABILITIES */}
          <CapabilitiesSection />

          {/* 9. WHY US */}
          <WhyUsSection />

          {/* 10. ENTERPRISE TRUST & PROOF */}
          <EnterpriseProofSection />

          {/* 11. CTA */}
          <CTASection />

          {/* 12. ENTERPRISE READINESS */}
          <EnterpriseReadinessSection />
        </main>

        {/* 13. FOOTER */}
        <Footer />
      </div>
    </>
  );
};

export default Index;
