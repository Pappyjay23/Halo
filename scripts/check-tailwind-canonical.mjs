/**
 * Fails when any utility class in src/ has a canonical Tailwind v4 equivalent
 * (the same diagnostic Tailwind CSS IntelliSense reports as
 * `tailwindcss(suggestCanonicalClasses)`).
 */
import { __unstable__loadDesignSystem } from "tailwindcss";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const root = process.cwd();
const cssPath = path.join(root, "src", "app", "globals.css");
const tailwindCss = require.resolve("tailwindcss/index.css");

const designSystem = await __unstable__loadDesignSystem(
	fs.readFileSync(cssPath, "utf8"),
	{
		base: path.dirname(cssPath),
		from: cssPath,
		loadStylesheet: async (id) => {
			if (id === "tailwindcss") {
				return {
					path: tailwindCss,
					base: path.dirname(tailwindCss),
					content: fs.readFileSync(tailwindCss, "utf8"),
				};
			}
			throw new Error(`Unexpected stylesheet import: ${id}`);
		},
	}
);

function walk(dir) {
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...walk(full));
		else if (/\.(tsx?|jsx?|mjs)$/.test(entry.name)) out.push(full);
	}
	return out;
}

const files = walk(path.join(root, "src"));
const found = new Map(); // canonical diff -> [{file,line,candidate,canonical}]

for (const file of files) {
	const source = fs.readFileSync(file, "utf8");
	const lines = source.split(/\r?\n/);
	// Static string literals and template literal chunks; drop interpolations
	// so class tokens around `${...}` are still examined.
	const stripped = source.replace(/\$\{[^}]*\}/g, " ");
	const literalRegex =
		/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g;
	const seenInFile = new Set();
	let match;
	while ((match = literalRegex.exec(stripped))) {
		const literal = match[0].slice(1, -1);
		const tokens = literal.split(/\s+/).filter(Boolean);
		for (const rawToken of tokens) {
			const token = rawToken.replace(/^class(Name)?=/, "").replace(/[),]+$/, "");
			if (!token || seenInFile.has(token)) continue;
			if (!/^[!a-zA-Z0-9_:/[\]().,%#&*+=<>~-]+$/.test(token)) continue;
			const parsed = designSystem.parseCandidate(token);
			if (parsed.length === 0) continue;
			seenInFile.add(token);
			const [canonical] = designSystem.canonicalizeCandidates([token], {
				rem: 16,
				collapse: false,
			});
			if (!canonical || canonical === token) continue;
			// Skip variant-only differences where Tailwind returned an unrelated
			// form for a non-class token.
			const lineIndex = lines.findIndex((line) => line.includes(token));
			const key = `${token} -> ${canonical}`;
			if (!found.has(key)) found.set(key, []);
			found
				.get(key)
				.push(`${path.relative(root, file)}:${lineIndex + 1}`);
		}
	}
}

if (found.size === 0) {
	console.log("Tailwind canonical classes: 0 suggestions");
	process.exit(0);
}

let total = 0;
for (const [key, locations] of [...found.entries()].sort()) {
	total += locations.length;
	console.error(`  ${key}  (${[...new Set(locations)].slice(0, 4).join(", ")})`);
}
console.error(
	`\n${found.size} non-canonical Tailwind class(es) found (${total} occurrences).`
);
process.exit(1);
