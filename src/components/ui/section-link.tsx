"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { queueSectionScroll } from "@/lib/scroll";

type SectionLinkProps = ComponentProps<typeof Link> & {
	sectionId: string;
};

/**
 * Navigates to a route (usually "/") and queues a section jump on arrival,
 * keeping the URL free of a section hash.
 */
export function SectionLink({
	sectionId,
	onClick,
	...props
}: SectionLinkProps) {
	const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
		if (
			event.button === 0 &&
			!event.metaKey &&
			!event.ctrlKey &&
			!event.shiftKey &&
			!event.altKey
		) {
			queueSectionScroll(sectionId);
		}
		onClick?.(event);
	};

	return <Link {...props} onClick={handleClick} />;
}
