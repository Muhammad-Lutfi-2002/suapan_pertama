import {
  DsFooter,
  DsHeader,
  DsHero,
  DsToc,
  SECTION_LINKS,
} from '../components/design-system/DesignSystemChrome';
import {
  AccessibilitySection,
  ColorSection,
  IconographySection,
  MotionSection,
  PrinciplesSection,
  SpaceShapeSection,
  TypographySection,
} from '../components/design-system/FoundationsSections';
import { ComponentsSection } from '../components/design-system/ComponentSections';
import { ChipRail } from '../components/ui';

export function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-pill focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten
      </a>

      <DsHeader />

      <main id="konten">
        <DsHero />

        <div className="container-page grid gap-10 py-10 md:py-14 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
          <aside className="hidden lg:block">
            <DsToc />
          </aside>

          <div className="min-w-0">
            <nav aria-label="Daftar isi cepat" className="lg:hidden">
              <ChipRail>
                {SECTION_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    className="inline-flex h-10 shrink-0 items-center rounded-pill border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:border-primary hover:text-primary"
                  >
                    {link.label}
                  </a>
                ))}
              </ChipRail>
            </nav>

            <div className="mt-10 space-y-16 md:space-y-24 lg:mt-0">
              <PrinciplesSection />
              <ColorSection />
              <TypographySection />
              <SpaceShapeSection />
              <IconographySection />
              <ComponentsSection />
              <MotionSection />
              <AccessibilitySection />
            </div>
          </div>
        </div>
      </main>

      <DsFooter />
    </div>
  );
}
