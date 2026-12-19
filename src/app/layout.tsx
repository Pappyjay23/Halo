import type { Metadata, Viewport } from "next";
import {
	Geist_Mono,
	Manrope,
	Plus_Jakarta_Sans,
} from "next/font/google";

import { Toaster } from "sonner";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
	variable: "--font-jakarta-face",
	subsets: ["latin"],
	display: "swap",
});

const manrope = Manrope({
	variable: "--font-manrope-face",
	subsets: ["latin"],
	display: "swap",
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono-face",
	subsets: ["latin"],
	display: "swap",
});

const siteUrl = "https://halo-vp.vercel.app";
const siteTitle = "Halo — Concept 01 · Pure Immersive Sound";
const siteDescription =
	"Halo is a concept-art study of a fictional over-ear headphone: a real-time 3D object built around silence, warm metal and a single ring of light. A concept study — not for sale.";
const ogImageAlt =
	"Halo One concept headphones floating in front of a ring of light on an obsidian background";

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: siteTitle,
	description: siteDescription,
	applicationName: "Halo",
	alternates: {
		canonical: "/",
	},
	openGraph: {
		title: siteTitle,
		description: siteDescription,
		url: "/",
		siteName: "Halo",
		locale: "en_US",
		type: "website",
		images: [
			{
				url: "/og/halo-og.jpg",
				width: 1200,
				height: 630,
				alt: ogImageAlt,
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: siteTitle,
		description: siteDescription,
		images: ["/og/halo-og.jpg"],
	},
	icons: {
		icon: "/favicon.ico",
	},
};

export const viewport: Viewport = {
	themeColor: "#050507",
	colorScheme: "dark",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en' className='bg-obsidian'>
			<body
				className={`${jakarta.variable} ${manrope.variable} ${geistMono.variable} bg-obsidian text-ink antialiased`}>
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
