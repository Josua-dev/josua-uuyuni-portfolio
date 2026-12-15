/* Portfolio usage: the home hero headline. The weight animation needs a
   variable font — Inter carries every weight from 100 to 900 in one file
   (load it in layout.tsx via next/font/google, or with the @import below).
   No eyebrow: it was removed from the live hero. The accent renders in the
   component's serif italic blue; on the static site it is muted grey instead. */
import { PressureTypeHero } from "@/components/ui/pressure-type-hero";

export function PressureHero() {
  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');`}</style>
      <PressureTypeHero
        title="Turning business problems into"
        accent="digital solutions."
        description="Software developer based in Windhoek, Namibia, building thoughtful digital experiences, software, and systems that solve real-world problems."
        primaryCta={{ label: "Explore My Work", href: "#work" }}
        secondaryCta={{ label: "About Me", href: "about.html" }}
      />
    </div>
  );
}
