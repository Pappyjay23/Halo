<div align="center">

# Halo

**More than sound. It’s an experience.**

An interactive digital experience showcase for a fictional over-ear headphone brand, told through one rainy morning commute.

[Live site](https://halo-vp.vercel.app) · [Prompt kit](docs/one-stop-prompts.md) · [Screenshots](docs/screenshots)

</div>

![Halo hero — pale-blue headphones floating above a dark blue-violet ring](docs/screenshots/hero-desktop.jpg)

## The idea

Halo is a design-engineering side project built the way a brand launch would be: identity, typography, product story and an experience map planned before the first component. The result is a single-page digital experience that plays like a short film — a live WebGL hero, an exploded technical plate, a scroll-scrubbed train story, colorways, voices, a closing statement, and a quiet interactive footer.

It is also a performance exercise: smooth scroll choreography on desktop, native sticky pinning on phones, reduced-motion storyboards, preloaded imagery and no layout-shifting interactions.

## The experience

- **Hero** — a live Three.js / React Three Fiber product stage framed by a blue-violet ring, backed by a poster-first crossfade, custom entrance veil, skip control and ambient sound toggle.
- **Specifications** — an exploded-view headphone plate that pans and zooms to each chapter with numbered hotspots, plus an accordion whose open row stays exactly where you tapped it. Chapter content plays in on a staggered wave and reverses on exit.
- **One Stop / Highlights** — five live-action film beats scrubbed by scroll: the 09:12, the reach, the seal, the ride and the arrival. Desktop uses a pinned ScrollTrigger stage with a canvas ring/noise layer; touch devices use a compositor-friendly sticky track with `100dvh` fit, pre-blurred backdrops and crossfades. Reduced motion gets a static vertical storyboard.
- **Products** — five colorways (Cryo, Titanium, Sand, Phantom, Solar) in a native free-scroll carousel with arrow controls, mouse drag and touch swipe. Palettes preload and decode before the section approaches, then crossfade over the previous image; the idle tilt pauses offscreen.
- **Testimonials** — “In their words.” An editorial panel with four voices, keyboard-accessible tabs and offset 4:5 portrait crossfades. No autoplay, no carousel library.
- **Closing CTA + Quiet Ring footer** — a dedicated earcup still on a rain-damp ledge, fading seamlessly into the footer. The Quiet Ring responds to a cursor “silence lens”: One Stop’s noise murmurs disappear inside the lens and the jagged waveform ring smooths into a luminous halo. Touch and reduced-motion visitors see a composed static ring.
- **Off the line / 404** — a custom not-found page with a full outlined `404`, ambient ring motif and section links that route home and jump to the right chapter without writing a hash into the URL.
- **Sound** — optional ambient bed (`/sounds/ambient.mp3`) plus a pooled `/sounds/click.wav` tick on interactive controls; sound off means complete silence.
- **Metadata** — a dedicated 1200×630 Open Graph image, refreshed titles/descriptions and a custom favicon.

## Snapshots

| Specs · exploded plate | One Stop · the seal |
| :---: | :---: |
| ![Exploded Specs with numbered hotspots](docs/screenshots/specs-desktop-open.jpg) | ![One Stop highlights section](docs/screenshots/highlights-desktop.jpg) |
| **One Stop · arrival** | **Products · colorways** |
| ![One Stop closing frame](docs/screenshots/highlights-desktop-closing.jpg) | ![Products colorway carousel](docs/screenshots/products-desktop.jpg) |
| **Testimonials · In their words.** | **Closing CTA** |
| ![Testimonials editorial panel](docs/screenshots/testimonials-desktop.jpg) | ![Closing CTA with earcup still](docs/screenshots/cta-desktop.jpg) |
| **Quiet Ring footer** | **Off the line · 404** |
| ![Quiet Ring footer with cursor silence lens](docs/screenshots/footer-ring-desktop.jpg) | ![Custom Off the line 404 page](docs/screenshots/not-found-desktop.jpg) |

| Hero · mobile | Specs · mobile | One Stop · mobile | Testimonials · mobile |
| :---: | :---: | :---: | :---: |
| ![Halo mobile hero](docs/screenshots/hero-mobile.jpg) | ![Specs mobile](docs/screenshots/specs-mobile-open.jpg) | ![One Stop mobile](docs/screenshots/highlights-mobile.jpg) | ![Testimonials mobile](docs/screenshots/testimonials-mobile.jpg) |

## Tech stack

- [Next.js 16.5](https://nextjs.org/) — App Router, Turbopack builds, `next/font`, custom metadata, `not-found`
- [React 19.3](https://react.dev/) + [TypeScript 5.9](https://www.typescriptlang.org/)
- [Tailwind CSS v4.3](https://tailwindcss.com/) — CSS-first theme setup with a custom canonical-class check
- [GSAP 3.15](https://gsap.com/) — ScrollTrigger, ScrollSmoother and `@gsap/react`
- [Three.js 0.182](https://threejs.org/) + [React Three Fiber 9](https://docs.pmnd.rs/react-three-fiber) + [Drei 10](https://github.com/pmndrs/drei) — live hero scene, GLB model and studio HDR environment
- [Motion](https://motion.dev/) — micro-interactions and the Lens hover magnifier
- [Sonner](https://sonner.emilkowal.ski/) — toast notifications
- [Playwright](https://playwright.dev/) + [Sharp](https://sharp.pixelplumbing.com/) — local verification, capture scripts and image optimisation
- [pnpm 11.9](https://pnpm.io/) — package manager (pinned via `packageManager`)
- [Vercel](https://vercel.com/) — hosting and preview deployments

## Run locally

**Prerequisites:** Node.js 22+ and pnpm 11 (the repo pins `pnpm@11.9.0` through Corepack). No environment variables are required.

```bash
git clone https://github.com/Pappyjay23/Halo.git
cd Halo
corepack enable
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
pnpm build      # production build + TypeScript check
pnpm start      # serve the production build
```

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Start the Next.js dev server |
| `pnpm build` | Build for production |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |
| `pnpm lint:tailwind` | Verify every Tailwind utility is canonical |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm capture:hero` | Render the hero poster/fallback stills |
| `pnpm capture:specs` | Capture the Specs product views |

## Project structure

```text
src/
  app/                 layout metadata, home page, custom 404, global styles
  components/
    sections/          Hero, Specs, Highlights, Products, Testimonials, CTA, Footer
    models/            Three.js hero scene + headphone model + capture scene
    shared/            SiteFrame (scroll/smoother), SoundProvider, IntroVeil
    ui/                Navbar, Lens, SectionLink
  lib/                 gsap setup, scroll helpers, specs/story/testimonials/footer data
public/
  images/              hero, specs, story (desktop + mobile + pre-blurred), testimonials, cta
  products/opt/        responsive 900w / 1660w colorway WebPs
  sounds/              ambient.mp3 + click.wav
  og-image.jpg         social share artwork
docs/
  screenshots/         current desktop + mobile captures
  one-stop-prompts.md  image-generation prompt kit (One Stop, exploded plate, CTA)
scripts/               asset capture + Tailwind canonical checks
```

`raw-assets/` holds ignored source generations; shipped assets in `public/` are optimised WebPs.

## Notes

- **Motion & accessibility** — reduced-motion users get static storyboards, no scroll-linked animation and instant navigation; focus states, semantic headings, keyboard tabs and labelled social controls are in place throughout.
- **Mobile scrolling** — touch Highlights sections use CSS sticky positioning rather than JS pin transforms, and replace live large-radius blurs with tiny pre-blurred backdrops so native scrolling stays on the compositor.
- **Concept project** — Halo is a fictional brand built for portfolio and design-engineering exploration. Product imagery and film stills were generated with Google Flow from local references, then optimised for the web.

## Credits

Designed and built by [@Pappyjay23](https://github.com/Pappyjay23).
