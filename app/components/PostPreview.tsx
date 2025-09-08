import { useMemo } from "react";

import { useMemo as useMemoAlias, useState } from "react";
import { htmlToPlainText } from "../utils/text-utils";

type Props = {
	html: string;
	userName?: string;
	timestamp?: string;
	className?: string;
};

export function PostPreview({ html, userName = "User Name", timestamp = "12h", className }: Props) {
	const text = useMemoAlias(() => htmlToPlainText(html), [html]);
	const [likes] = useState(57);
	const [comments] = useState(24);
	const [reposts] = useState(6);

	const copy = async () => {
		try { await navigator.clipboard.writeText(text); } catch {}
	};

	return (
		<div className={className}>
			<div className="rounded-2xl border border-stone-200 bg-white shadow-lg">
				<div className="p-6">
					<div className="flex items-center gap-3 mb-4">
						<div className="h-10 w-10 rounded-full bg-slate-300" />
						<div className="flex flex-col">
							<div className="flex items-center gap-1">
								<span className="font-semibold text-slate-800">{userName}</span>
								<span className="text-sky-500">●</span>
							</div>
							<div className="text-slate-500 text-sm">{timestamp}</div>
						</div>
					</div>
					<div className="whitespace-pre-wrap text-slate-800 leading-7 text-[15px]">
						{text || ""}
					</div>
				</div>
				<div className="border-t border-stone-200 px-6 py-3 text-slate-500 text-sm flex items-center gap-6">
					<span>{likes}</span>
					<span>· {comments} comments</span>
					<span>· {reposts} reposts</span>
				</div>
			</div>
			<div className="mt-3 rounded-xl bg-blue-100 border border-blue-200 p-3 text-center">
				<button onClick={copy} className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold shadow hover:shadow-md transition-all">Copy Text</button>
			</div>
		</div>
	);
}

export default PostPreview;


