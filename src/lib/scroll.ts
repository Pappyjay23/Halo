import { ScrollSmoother } from "./gsap";

export function prefersReducedMotion() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Scrolls to an element using ScrollSmoother when active, falling back to
 * native scrolling. Optionally moves keyboard focus to the destination.
 */
export function scrollToElement(
	target: HTMLElement,
	options: { focus?: boolean } = {}
) {
	const reduced = prefersReducedMotion();
	const smoother = ScrollSmoother.get();
	if (smoother && !reduced) {
		smoother.scrollTo(target, true, "top top");
	} else {
		target.scrollIntoView({
			behavior: reduced ? "auto" : "smooth",
			block: "start",
		});
	}
	if (options.focus) {
		if (!target.hasAttribute("tabindex")) {
			target.setAttribute("tabindex", "-1");
		}
		target.focus({ preventScroll: true });
	}
}

export function scrollToSection(
	id: string,
	options: { focus?: boolean } = {}
) {
	const target = document.getElementById(id);
	if (!target) return false;
	scrollToElement(target, options);
	window.history.replaceState(null, "", `#${id}`);
	return true;
}
