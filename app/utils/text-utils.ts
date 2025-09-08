// Text transform utilities used across the app

export function htmlToPlainText(inputHtml: string): string {
	const parser = new DOMParser();
	const doc = parser.parseFromString(`<div>${inputHtml}</div>`, "text/html");
	const root = doc.body.firstChild as HTMLElement | null;
	if (!root) return "";
	const walk = (node: Node): string => {
		if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
		if (node.nodeType === Node.ELEMENT_NODE) {
			const el = node as HTMLElement;
			let out = "";
			for (const child of Array.from(el.childNodes)) out += walk(child);
			if (el.tagName === "BR") return "\n";
			if (el.tagName === "P" || el.tagName === "DIV") return out + "\n\n";
			return out;
		}
		return "";
	};
	return walk(root).replace(/\n{3,}/g, "\n\n").trim();
}

function mapWith(text: string, upperStart: number, lowerStart: number, digitStart?: number): string {
	return text
		.replace(/[A-Z]/g, c => String.fromCodePoint(upperStart + (c.charCodeAt(0) - 0x41)))
		.replace(/[a-z]/g, c => String.fromCodePoint(lowerStart + (c.charCodeAt(0) - 0x61)))
		.replace(/[0-9]/g, c => (digitStart != null ? String.fromCodePoint(digitStart + (c.charCodeAt(0) - 0x30)) : c));
}

export const transform = {
	boldMath: (s: string) => mapWith(s, 0x1D400, 0x1D41A, 0x1D7CE),
	sans: (s: string) => mapWith(s, 0x1D5A0, 0x1D5BA, 0x1D7E2),
	sansBold: (s: string) => mapWith(s, 0x1D5D4, 0x1D5EE, 0x1D7EC),
	italicMath: (s: string) => mapWith(s, 0x1D434, 0x1D44E),
	boldItalicMath: (s: string) => mapWith(s, 0x1D468, 0x1D482),
	sansItalic: (s: string) => mapWith(s, 0x1D608, 0x1D622),
	sansBoldItalic: (s: string) => mapWith(s, 0x1D63C, 0x1D656),
	doubleStruck: (s: string) => mapWith(s, 0x1D538, 0x1D552, 0x1D7D8),
	fullwidth: (s: string) => mapWith(s, 0xFF21, 0xFF41, 0xFF10),
	uppercase: (s: string) => s.toUpperCase(),
	lowercase: (s: string) => s.toLowerCase(),
	underline: (s: string) => addCombining(s, "\u0332"),
	strikethrough: (s: string) => addCombining(s, "\u0336"),
};

// Mathematical Script has holes in the block. Provide explicit mapping for good coverage.
const scriptUpperMap: Record<string, string> = {
	A: "\uD835\uDC9C", B: "\u212C", C: "\uD835\uDC9E", D: "\uD835\uDC9F", E: "\u2130", F: "\u2131", G: "\uD835\uDCA2", H: "\u210B", I: "\u2110", J: "\uD835\uDCA5", K: "\uD835\uDCA6", L: "\u2112", M: "\u2133", N: "\uD835\uDCA9", O: "\uD835\uDCAA", P: "\uD835\uDCAB", Q: "\uD835\uDCAC", R: "\u211B", S: "\uD835\uDCAE", T: "\uD835\uDCAF", U: "\uD835\uDCB0", V: "\uD835\uDCB1", W: "\uD835\uDCB2", X: "\uD835\uDCB3", Y: "\uD835\uDCB4", Z: "\uD835\uDCB5",
};
const scriptLowerMap: Record<string, string> = {
	a: "\uD835\uDCB6", b: "\uD835\uDCB7", c: "\uD835\uDCB8", d: "\uD835\uDCB9", e: "\uD835\uDCBA", f: "\uD835\uDCBB", g: "\u210A", h: "\uD835\uDCBD", i: "\uD835\uDCBE", j: "\uD835\uDCBF", k: "\uD835\uDCC0", l: "\uD835\uDCC1", m: "\uD835\uDCC2", n: "\uD835\uDCC3", o: "\uD835\uDCC4", p: "\uD835\uDCC5", q: "\uD835\uDCC6", r: "\uD835\uDCC7", s: "\uD835\uDCC8", t: "\uD835\uDCC9", u: "\uD835\uDCCA", v: "\uD835\uDCCB", w: "\uD835\uDCCC", x: "\uD835\uDCCD", y: "\uD835\uDCCE", z: "\uD835\uDCCF",
};

export function toScript(text: string): string {
	return text
		.replace(/[A-Z]/g, c => scriptUpperMap[c] ?? c)
		.replace(/[a-z]/g, c => scriptLowerMap[c] ?? c);
}

function addCombining(input: string, combining: string): string {
	let out = "";
	for (const ch of input) {
		if (/\s/.test(ch)) { out += ch; continue; }
		out += ch + combining;
	}
	return out;
}

export type WholeStyleKey =
	| "normal" | "bold" | "boldSans" | "italic" | "italicSans" | "boldItalic" | "boldItalicSans" | "sans" | "underline" | "strikethrough" | "script" | "doubleStruck" | "fullwidth" | "uppercase" | "lowercase";

export function applyWholeTextStyle(input: string, style: WholeStyleKey): string {
	switch (style) {
		case "normal": return input;
		case "bold": return transform.boldMath(input);
		case "boldSans": return transform.sansBold(input);
		case "italic": return transform.italicMath(input);
		case "italicSans": return transform.sansItalic(input);
		case "boldItalic": return transform.boldItalicMath(input);
		case "boldItalicSans": return transform.sansBoldItalic(input);
		case "sans": return transform.sans(input);
		case "underline": return transform.underline(input);
		case "strikethrough": return transform.strikethrough(input);
		case "script": return toScript(input);
		case "doubleStruck": return transform.doubleStruck(input);
		case "fullwidth": return transform.fullwidth(input);
		case "uppercase": return transform.uppercase(input);
		case "lowercase": return transform.lowercase(input);
	}
}

export function numberedList(input: string): string {
	const lines = input.split(/\r?\n/);
	let index = 1;
	return lines.map(line => line.trim().length === 0 ? "" : `${index++}. ${line}`).join("\n");
}

export function bulletList(input: string): string {
	return input.split(/\r?\n/).map(line => line.trim().length === 0 ? "" : `• ${line}`).join("\n");
}

export function checklist(input: string): string {
	return input.split(/\r?\n/).map(line => line.trim().length === 0 ? "" : `☐ ${line}`).join("\n");
}

export function sortAscending(input: string): string {
	const lines = input.split(/\r?\n/);
	return [...lines].sort((a, b) => a.localeCompare(b)).join("\n");
}

export function sortDescending(input: string): string {
	const lines = input.split(/\r?\n/);
	return [...lines].sort((a, b) => b.localeCompare(a)).join("\n");
}

export type StyleVariant = { key: WholeStyleKey; label: string; text: string };

export function generateWholeTextVariants(plainText: string): StyleVariant[] {
	const keys: Array<{ key: WholeStyleKey; label: string }> = [
		{ key: "normal", label: "Normal" },
		{ key: "bold", label: "Bold" },
		{ key: "boldSans", label: "Bold Sans" },
		{ key: "italic", label: "Italic" },
		{ key: "italicSans", label: "Italic Sans" },
		{ key: "boldItalic", label: "Bold Italic" },
		{ key: "boldItalicSans", label: "Bold Italic Sans" },
		{ key: "sans", label: "Sans" },
		{ key: "underline", label: "Underline" },
		{ key: "strikethrough", label: "Strikethrough" },
		{ key: "script", label: "Script" },
		{ key: "doubleStruck", label: "Doublestruck" },
		{ key: "fullwidth", label: "Fullwidth" },
		{ key: "uppercase", label: "Uppercase" },
		{ key: "lowercase", label: "Lowercase" },
	];
	return keys.map(({ key, label }) => ({ key, label, text: applyWholeTextStyle(plainText, key) }));
}


