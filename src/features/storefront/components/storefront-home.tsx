import { BrandManifesto } from "./brand-manifesto";
import { CategorySection } from "./category-section";
import { EditorialShowcaseLoader } from "./editorial-showcase-loader";
import { HeroSection } from "./hero-section";
import { SectionReveal } from "./section-reveal";
import { StorefrontFooter } from "./storefront-footer";
import { StorefrontHomeClient } from "./storefront-home-client";
import { StreetMotionSection } from "./street-motion-section";

/**
 * Server Component composition root for the homepage so static sections
 * (CategorySection, StorefrontFooter) render purely on the server without
 * shipping component JS or running hydration.
 */
export function StorefrontHome() {
  return (
    <StorefrontHomeClient
      heroAndCategories={
        <>
          <HeroSection />
          <SectionReveal delayMs={80}>
            <CategorySection />
          </SectionReveal>
        </>
      }
      belowDrops={
        <>
          <EditorialShowcaseLoader />
          <SectionReveal delayMs={40}>
            <StreetMotionSection />
          </SectionReveal>
          <SectionReveal delayMs={40}>
            <BrandManifesto />
          </SectionReveal>
        </>
      }
      footer={
        <SectionReveal delayMs={20}>
          <StorefrontFooter />
        </SectionReveal>
      }
    />
  );
}
