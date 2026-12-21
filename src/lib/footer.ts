export type FooterNoiseTone = "light" | "green" | "cyan";

export type FooterNoiseFragment = {
	text: string;
	/** Position as a percentage of the footer ring stage */
	x: number;
	y: number;
	/** Font size in rem */
	size: number;
	rotate: number;
	tone: FooterNoiseTone;
};

/** Carriage murmurs from the One Stop story, scattered around the quiet ring. */
export const footerNoiseFragments: FooterNoiseFragment[] = [
	{ text: "Mind the gap.", x: 10, y: 24, size: 1.02, rotate: -6, tone: "light" },
	{ text: "Stand clear of the doors.", x: 74, y: 13, size: 0.8, rotate: 3, tone: "green" },
	{ text: "excuse me", x: 17, y: 72, size: 0.82, rotate: 4, tone: "light" },
	{ text: "tap tap tap", x: 84, y: 69, size: 0.8, rotate: -5, tone: "light" },
	{ text: "ding", x: 89, y: 40, size: 1.05, rotate: 8, tone: "cyan" },
	{ text: "Hello? Can you hear me?", x: 43, y: 94, size: 0.8, rotate: -3, tone: "cyan" },
	{ text: "next stop", x: 52, y: 5, size: 0.82, rotate: -2, tone: "green" },
	{ text: "beep", x: 8, y: 50, size: 0.9, rotate: 7, tone: "cyan" },
	{ text: "…", x: 94, y: 83, size: 1.8, rotate: 0, tone: "light" },
];
