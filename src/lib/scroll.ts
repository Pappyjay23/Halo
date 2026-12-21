import { ScrollSmoother } from "./gsap";

export function prefersReducedMotion() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const PENDING_SCROLL_KEY = "halo.pendingScroll";

/** Remember a section to jump to after navigating back to the home page. */
export function queueSectionScroll(id: string) {
	if (typeof window === "undefined" || !id) return;
	try {
		window.sessionStorage.setItem(PENDING_SCROLL_KEY, id);
	} catch {
		// Storage may be blocked; navigation still works.
	}
}

export function peekPendingScroll() {
	if (typeof window === "undefined") return null;
	try {
		return window.sessionStorage.getItem(PENDING_SCROLL_KEY);
	} catch {
		return null;
	}
}

export function clearPendingScroll() {
	if (typeof window === "undefined") return;
	try {
		window.sessionStorage.removeItem(PENDING_SCROLL_KEY);
	} catch {
		// Ignore blocked storage.
	}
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

/** Clear a stale section hash left by a direct deep link. */
export function clearLocationHash() {
	if (typeof window === "undefined" || !window.location.hash) return;
	window.history.replaceState(
		null,
		"",
		`${window.location.pathname}${window.location.search}`
	);
}

export function scrollToSection(
	id: string,
	options: { focus?: boolean } = {}
) {
	const target = document.getElementById(id);
	if (!target) return false;
	scrollToElement(target, options);
	// Section navigation stays hash-free.
	clearLocationHash();
	return true;
}
