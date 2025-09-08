import { useMemo } from "react";
import { generateWholeTextVariants, htmlToPlainText } from "../utils/text-utils";
import type { StyleVariant } from "../utils/text-utils";

type Props = { html: string };

export default function StyleCards({ html }: Props) {
	const plain = useMemo(() => htmlToPlainText(html) || "Start writing and your post will appear here..", [html]);
	const variants = useMemo<StyleVariant[]>(() => generateWholeTextVariants(plain), [plain]);

	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
			{variants.map(v => (
				<div key={v.key} className="rounded-xl border border-stone-200 bg-white shadow p-4 flex items-center justify-between">
					<div className="min-w-0 pr-3">
						<div className="text-xs text-slate-500 mb-1">{v.label}</div>
						<div className="text-slate-800 text-sm leading-6 break-words">{v.text}</div>
					</div>
					<button
						className="shrink-0 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:shadow"
						onClick={async ()=>{ try { await navigator.clipboard.writeText(v.text); } catch {} }}
					>
						Copy
					</button>
				</div>
			))}
		</div>
	);
}


