import { animate } from "motion";
import { motionDuration, motionEase } from "./motion-tokens";
import { prefersReducedMotion } from "./motion-preferences";

export function confirmElement(element: Element | null): void {
  if (!element || prefersReducedMotion()) return;
  animate(element, { transform: ["scale(0.985)", "scale(1)"] } as never, { duration: motionDuration.standard / 1000, ease: motionEase.mechanical } as never);
}

export function signalElement(element: Element | null): void {
  if (!element || prefersReducedMotion()) return;
  animate(element, { opacity: [0.55, 1, 0.8] } as never, { duration: motionDuration.fast / 1000, ease: motionEase.snap } as never);
}
