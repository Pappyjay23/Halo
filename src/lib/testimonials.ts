export type Testimonial = {
	id: string;
	index: string;
	/** Short theme label shown above the quote */
	tag: string;
	quote: string;
	/** Substring of quote rendered with the cyan accent */
	highlight: string;
	name: string;
	role: string;
	city: string;
	image: string;
	imageAlt: string;
};

export const testimonials: Testimonial[] = [
	{
		id: "maya",
		index: "01",
		tag: "Noise cancelling",
		quote:
			"The 9:12 is still packed. I just get off feeling like I left the noise on the platform.",
		highlight: "left the noise on the platform.",
		name: "Maya R.",
		role: "Architect",
		city: "London",
		image: "/images/testimonials/01-maya.webp",
		imageAlt:
			"Film still portrait of Maya, an architect, beside a rain-streaked train window with pale blue Halo headphones around her neck",
	},
	{
		id: "theo",
		index: "02",
		tag: "Studio detail",
		quote:
			"I played a record I’ve known for fifteen years and heard the room it was recorded in.",
		highlight: "heard the room it was recorded in.",
		name: "Theo M.",
		role: "Mixing Engineer",
		city: "Berlin",
		image: "/images/testimonials/02-theo.webp",
		imageAlt:
			"Film still portrait of Theo, a mixing engineer, wearing pale blue Halo headphones at a studio console",
	},
	{
		id: "nadia",
		index: "03",
		tag: "Long-haul travel",
		quote:
			"Fourteen hours of travel, one charge. They’re the only piece of kit I never think about.",
		highlight: "the only piece of kit I never think about.",
		name: "Nadia K.",
		role: "Documentary Photographer",
		city: "Lisbon",
		image: "/images/testimonials/03-nadia.webp",
		imageAlt:
			"Film still portrait of Nadia, a documentary photographer, standing beside station glass at dusk with Halo headphones around her neck",
	},
	{
		id: "elias",
		index: "04",
		tag: "Everyday build",
		quote:
			"Most headphones feel like gadgets. These feel like something I’ll still be reaching for in ten years.",
		highlight: "something I’ll still be reaching for in ten years.",
		name: "Elias V.",
		role: "Record Shop Owner",
		city: "Amsterdam",
		image: "/images/testimonials/04-elias.webp",
		imageAlt:
			"Film still portrait of Elias, a record shop owner, browsing vinyl with pale blue Halo headphones around his neck",
	},
];
