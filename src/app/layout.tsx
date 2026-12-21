import type { Metadata, Viewport } from "next";
import {
	DM_Sans,
	Geist_Mono,
	Manrope,
	Plus_Jakarta_Sans,
} from "next/font/google";

import { Toaster } from "sonner";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
	variable: "--font-plus-jakarta-sans",
	subsets: ["latin"],
	display: "swap",
});

const manrope = Manrope({
	variable: "--font-manrope",
	subsets: ["latin"],
	display: "swap",
});

const dmSans = DM_Sans({
	variable: "--font-dm-sans",
	subsets: ["latin"],
	display: "swap",
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
	display: "swap",
});

const siteUrl = "https://halo-vp.vercel.app";

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: "Halo — Shut out the noise. Be in your world.",
	description:
		"One morning commute, one pair of Halo headphones, and a quieter world on the other side. Explore the One Stop story, exploded specs, colorways and more.",

	openGraph: {
		title: "Halo — Shut out the noise. Be in your world.",
		description:
			"One morning commute, one pair of Halo headphones, and a quieter world on the other side. Explore the One Stop story and the concept behind Halo.",
		url: "/",
		siteName: "Halo",
		images: [
			{
				url: "/og-image.jpg",
				width: 1200,
				height: 630,
				alt: "Halo headphones resting on a rain-damp stone ledge beside a station window at blue hour — Shut out the noise. Be in your world.",
			},
		],
		locale: "en_US",
		type: "website",
	},

	twitter: {
		card: "summary_large_image",
		title: "Halo — Shut out the noise. Be in your world.",
		description:
			"One morning commute, one pair of Halo headphones, and a quieter world on the other side.",
		images: ["/og-image.jpg"],
	},

	icons: {
		icon: "/favicon.ico",
	},
};

export const viewport: Viewport = {
	themeColor: "#02000f",
	colorScheme: "dark",
};

/**
 * Chooses the entrance mode before first paint so the veil never flashes:
 *  - static: reduced motion or non-home routes (no veil)
 *  - hero:   returning visit in this session or a deep link (no veil)
 *  - intro:  first visit this session (aperture veil plays)
 */
const entryBoot = `(function(){try{var root=document.documentElement;var entry="static";try{var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;var seen=false;try{seen=sessionStorage.getItem("halo.entry.seen")==="1";}catch(e){}var hash=window.location.hash&&window.location.hash!=="#";var onHome=window.location.pathname.replace(/\\/+$/,"")==="";if(reduced||!onHome){entry="static";}else if(hash||seen){entry="hero";}else{entry="intro";try{sessionStorage.setItem("halo.entry.seen","1");}catch(e){}}}catch(e){entry="static";}root.dataset.entry=entry;}catch(e){document.documentElement.dataset.entry="static";}})();`;

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en' suppressHydrationWarning>
			<body
				className={`${geistMono.variable} ${dmSans.variable} ${manrope.variable} ${plusJakartaSans.variable} antialiased`}>
				<script dangerouslySetInnerHTML={{ __html: entryBoot }} />
				{children}
				<Toaster
					position='top-center'
					toastOptions={{
						style: {
							background: "transparent",
							border: "none",
							boxShadow: "none",
						},
					}}
				/>
			</body>
		</html>
	);
}
