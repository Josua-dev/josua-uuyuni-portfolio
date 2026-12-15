import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { PressureTypeHero } from "@/components/ui/pressure-type-hero";
import { DaylightRevealHero } from "@/components/ui/daylight-reveal-hero";

// The daylight hero runs behind the pressure headline as a living backdrop: its own
// headline and stone CTA are hidden in index.css, leaving the wall, the branch photo
// and its wandering reveal. Pointer moves land on the pressure section on top, so
// they are forwarded to the daylight section to keep its reveal steering with the cursor.
export default function App() {
  const wrapRef = useRef<HTMLDivElement>(null);

  const forwardToDaylight = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Ignore our own forwarded events (they target the daylight root and bubble back
    // up here) — without this guard the forwarding recurses until the stack blows.
    if ((e.target as Element).closest(".dlr-bg")) return;
    const root = wrapRef.current?.querySelector<HTMLElement>(".dlr-bg .dlr-root");
    if (!root) return;
    root.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        cancelable: true,
        clientX: e.clientX,
        clientY: e.clientY,
        pointerType: e.pointerType,
      }),
    );
  };

  return (
    <div ref={wrapRef} className="hero-stack relative overflow-hidden" onPointerMove={forwardToDaylight}>
      <div className="dlr-bg absolute inset-0" aria-hidden>
        <DaylightRevealHero headline={[]} ctaLabel="" ctaHref="#work" />
      </div>
      <PressureTypeHero
        className="relative z-10 bg-transparent!"
        title="Turning business problems into"
        accent="digital solutions."
        description="Software developer based in Windhoek, Namibia, building thoughtful digital experiences, software, and systems that solve real-world problems."
        primaryCta={{ label: "Explore My Work", href: "#work" }}
        secondaryCta={{ label: "About Me", href: "about.html" }}
      />
    </div>
  );
}
