export type StoryBeat = {
	id: string;
	time: string;
	lines: string[];
	frame: string;
	/** Lighter 1280px frame used by phones and the reduced-motion storyboard */
	mobileFrame: string;
	/** Tiny pre-blurred backdrop used behind the mobile stage */
	mobileBackdrop: string;
	imageAlt: string;
	focus?: string;
	accent: string;
	/** Cinematic colour wash over the frame to protect copy contrast */
	grade: string;
	closing?: boolean;
};

export const storyBeats: StoryBeat[] = [
	{
		id: "noise",
		time: "09:12",
		lines: ["The 9:12 is always like this."],
		frame: "/images/story/01-noise.webp",
		mobileFrame: "/images/story/m/01-noise.webp",
		mobileBackdrop: "/images/story/m/01-noise-blur.webp",
		imageAlt:
			"Film still of a crowded commuter train carriage in cold grey-green morning light, the commuter standing by the doors with pale blue Halo headphones around their neck",
		focus: "60% center",
		accent: "#a8dccd",
		grade: "linear-gradient(90deg, rgba(3, 9, 12, 0.82) 0%, rgba(4, 12, 15, 0.4) 46%, rgba(4, 10, 14, 0.45) 100%)",
	},
	{
		id: "reach",
		time: "09:14",
		lines: ["You reach for the one thing that turns it down."],
		frame: "/images/story/02-reach.webp",
		mobileFrame: "/images/story/m/02-reach.webp",
		mobileBackdrop: "/images/story/m/02-reach-blur.webp",
		imageAlt:
			"Film still of the commuter lifting a pale blue Halo earcup toward their ear in the crowded carriage",
		focus: "64% center",
		accent: "#b7e6e0",
		grade: "linear-gradient(90deg, rgba(3, 10, 13, 0.84) 0%, rgba(4, 12, 15, 0.36) 48%, rgba(4, 10, 14, 0.3) 100%)",
	},
	{
		id: "seal",
		time: "09:15",
		lines: ["And then… nothing. Just the song you pressed play on."],
		frame: "/images/story/03-seal.webp",
		mobileFrame: "/images/story/m/03-seal.webp",
		mobileBackdrop: "/images/story/m/03-seal-blur.webp",
		imageAlt:
			"Close-up film still of the Halo earcup sealing over the commuter's ear, hand resting on the shell, the carriage falling into shadow",
		focus: "64% center",
		accent: "#7fe6ff",
		grade: "linear-gradient(90deg, rgba(2, 4, 18, 0.9) 0%, rgba(4, 7, 28, 0.55) 44%, rgba(5, 8, 32, 0.2) 100%)",
	},
	{
		id: "ride",
		time: "09:32",
		lines: ["The train is still loud. You just stopped hearing it."],
		frame: "/images/story/04-ride.webp",
		mobileFrame: "/images/story/m/04-ride.webp",
		mobileBackdrop: "/images/story/m/04-ride-blur.webp",
		imageAlt:
			"Film still of the commuter seated by a rain-streaked train window wearing pale blue Halo headphones, calm in indigo and cyan city light",
		focus: "58% center",
		accent: "#9fd4ff",
		grade: "linear-gradient(90deg, rgba(3, 5, 24, 0.86) 0%, rgba(4, 8, 32, 0.42) 46%, rgba(5, 10, 38, 0.34) 100%)",
	},
	{
		id: "arrive",
		time: "09:41",
		lines: ["Shut out the noise.", "Be in your world."],
		frame: "/images/story/05-arrive.webp",
		mobileFrame: "/images/story/m/05-arrive.webp",
		mobileBackdrop: "/images/story/m/05-arrive-blur.webp",
		imageAlt:
			"Film still of the commuter stepping out of the train onto a misty morning station platform, Halo headphones around their neck",
		focus: "55% center",
		accent: "#84ffe8",
		grade: "linear-gradient(90deg, rgba(2, 5, 18, 0.88) 0%, rgba(4, 8, 28, 0.52) 48%, rgba(5, 10, 30, 0.25) 100%)",
		closing: true,
	},
];

export type NoiseFragment = {
	text: string;
	/** Base position as fraction of the stage */
	x: number;
	y: number;
	/** Font size in rem */
	size: number;
	/** Base rotation in degrees */
	rotate: number;
	phase: number;
	speed: number;
	tone: "light" | "green" | "cyan";
};

export const noiseFragments: NoiseFragment[] = [
	{ text: "Mind the gap.", x: 0.6, y: 0.105, size: 1.35, rotate: -4, phase: 0.4, speed: 1.3, tone: "light" },
	{ text: "Stand clear of the doors.", x: 0.855, y: 0.125, size: 0.86, rotate: 2, phase: 1.7, speed: 0.9, tone: "green" },
	{ text: "Sorry—", x: 0.36, y: 0.09, size: 1.6, rotate: -7, phase: 2.8, speed: 1.1, tone: "light" },
	{ text: "Hello? Can you hear me?", x: 0.82, y: 0.73, size: 0.92, rotate: 3, phase: 4.1, speed: 1.5, tone: "cyan" },
	{ text: "ding", x: 0.86, y: 0.24, size: 1.2, rotate: 8, phase: 5.3, speed: 1.7, tone: "cyan" },
	{ text: "next stop", x: 0.16, y: 0.26, size: 0.9, rotate: -3, phase: 0.9, speed: 1.0, tone: "green" },
	{ text: "tap tap tap", x: 0.2, y: 0.57, size: 0.78, rotate: -5, phase: 3.2, speed: 1.8, tone: "light" },
	{ text: "…", x: 0.92, y: 0.55, size: 2.2, rotate: 0, phase: 2.2, speed: 0.7, tone: "light" },
	{ text: "excuse me", x: 0.24, y: 0.46, size: 0.8, rotate: 4, phase: 4.7, speed: 1.2, tone: "light" },
	{ text: "beep", x: 0.56, y: 0.82, size: 0.82, rotate: -8, phase: 1.1, speed: 1.9, tone: "cyan" },
	{ text: "delay", x: 0.46, y: 0.18, size: 0.95, rotate: 2, phase: 3.7, speed: 1.0, tone: "green" },
	{ text: "Stand clear.", x: 0.68, y: 0.88, size: 0.88, rotate: -2, phase: 5.9, speed: 1.4, tone: "green" },
];
