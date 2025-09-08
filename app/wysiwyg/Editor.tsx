import { useEffect, useRef, useState } from "react";

type Props = {
  valueHtml: string;
  onChangeHtml: (html: string) => void;
};

export function Editor({ valueHtml, onChangeHtml }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState<
    "plain" | "bold" | "sansBold" | "mono" | "doubleStruck" | "fullwidth" | "circled" | "smallCaps"
  >("sansBold");
  const [history, setHistory] = useState<string[]>([]);
  const [future, setFuture] = useState<string[]>([]);
  const fontOptions = [
    { key: "bold", label: "Bold" },
    { key: "sansBold", label: "Sans Bold" },
    { key: "mono", label: "Monospace" },
    { key: "doubleStruck", label: "Double‑struck" },
    { key: "fullwidth", label: "Fullwidth" },
    { key: "circled", label: "Circled" },
    { key: "smallCaps", label: "Small Caps" },
    { key: "plain", label: "Plain" },
  ] as const;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement !== el) {
      el.innerHTML = valueHtml || "";
    }
  }, [valueHtml]);

  const exec = (cmd: string) => {
    document.execCommand(cmd, false, undefined);
    handleInput();
  };

  const [snapshot, setSnapshot] = useState<string>("");
  const takeSnapshot = () => {
    const el = ref.current; if (!el) return; setSnapshot(el.innerHTML);
  };
  const revertSnapshot = () => {
    const el = ref.current; if (!el || !snapshot) return; el.innerHTML = snapshot; handleInput();
  };

  const commitHistory = () => {
    const el = ref.current; if (!el) return;
    const current = el.innerHTML;
    setHistory(h => [...h, current]);
    setFuture([]);
  };
  const undo = () => {
    const el = ref.current; if (!el) return;
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setFuture(f => [el.innerHTML, ...f]);
    el.innerHTML = prev; handleInput();
  };
  const redo = () => {
    const el = ref.current; if (!el) return;
    if (future.length === 0) return;
    const next = future[0];
    setFuture(f => f.slice(1));
    setHistory(h => [...h, el.innerHTML]);
    el.innerHTML = next; handleInput();
  };

  const mapWith = (s: string, upperStart: number, lowerStart: number, digitStart?: number) =>
    s
      .replace(/[A-Z]/g, c => String.fromCodePoint(upperStart + (c.charCodeAt(0) - 0x41)))
      .replace(/[a-z]/g, c => String.fromCodePoint(lowerStart + (c.charCodeAt(0) - 0x61)))
      .replace(/[0-9]/g, c => (digitStart != null ? String.fromCodePoint(digitStart + (c.charCodeAt(0) - 0x30)) : c));
  const toBold = (s: string) => mapWith(s, 0x1D400, 0x1D41A, 0x1D7CE);
  const toSansBold = (s: string) => mapWith(s, 0x1D5D4, 0x1D5EE, 0x1D7EC);
  const toMono = (s: string) => mapWith(s, 0x1D670, 0x1D68A, 0x1D7F6);
  const toDouble = (s: string) => mapWith(s, 0x1D538, 0x1D552, 0x1D7D8);
  const toFull = (s: string) => mapWith(s, 0xFF21, 0xFF41, 0xFF10);
  const toCircled = (s: string) => s
    .replace(/[A-Z]/g, c => String.fromCodePoint(0x24B6 + (c.charCodeAt(0) - 0x41)))
    .replace(/[a-z]/g, c => String.fromCodePoint(0x24D0 + (c.charCodeAt(0) - 0x61)));
  const toSmallCaps = (s: string) => {
    const map: Record<string, string> = {
      a: "ᴀ", b: "ʙ", c: "ᴄ", d: "ᴅ", e: "ᴇ", f: "ꜰ", g: "ɢ", h: "ʜ", i: "ɪ", j: "ᴊ", k: "ᴋ", l: "ʟ", m: "ᴍ", n: "ɴ", o: "ᴏ", p: "ᴘ", q: "ǫ", r: "ʀ", s: "s", t: "ᴛ", u: "ᴜ", v: "ᴠ", w: "ᴡ", x: "x", y: "ʏ", z: "ᴢ",
    };
    return s.replace(/[a-z]/g, ch => map[ch] ?? ch);
  };

  const applyStyleToSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const text = range.toString();
    if (!text) return;
    const transformer = (input: string) => {
      switch (style) {
        case "bold": return toBold(input);
        case "sansBold": return toSansBold(input);
        case "mono": return toMono(input);
        case "doubleStruck": return toDouble(input);
        case "fullwidth": return toFull(input);
        case "circled": return toCircled(input);
        case "smallCaps": return toSmallCaps(input);
        case "plain": default: return input;
      }
    };
    const replacement = document.createTextNode(transformer(text));
    range.deleteContents();
    range.insertNode(replacement);
    sel.removeAllRanges();
    const newRange = document.createRange();
    newRange.setStartAfter(replacement);
    newRange.collapse(true);
    sel.addRange(newRange);
    handleInput();
  };

  const handleInput = () => {
    const el = ref.current;
    if (!el) return;
    onChangeHtml(el.innerHTML);
  };

  return (
    <div className="border-2 border-emerald-200 rounded-xl shadow-lg overflow-hidden">
      <div className="flex flex-wrap gap-3 p-4 border-b-2 border-emerald-200 items-center justify-between sticky top-0 bg-gradient-to-r from-emerald-50 to-teal-50 z-10">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-semibold text-slate-700">History</span>
          <button className="px-2 py-1 text-sm border-2 border-stone-200 rounded-lg hover:bg-stone-100" type="button" title="Undo" onClick={undo}>↶</button>
          <button className="px-2 py-1 text-sm border-2 border-stone-200 rounded-lg hover:bg-stone-100" type="button" title="Redo" onClick={redo}>↷</button>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-semibold text-slate-700">Basic Formatting</span>
          <button className="px-2 py-1 text-sm border-2 border-purple-200 rounded-lg hover:bg-purple-100" type="button" title="Bold" onClick={()=>{commitHistory(); exec("bold");}}>𝐁</button>
          <button className="px-2 py-1 text-sm border-2 border-blue-200 rounded-lg hover:bg-blue-100" type="button" title="Italic" onClick={()=>{commitHistory(); exec("italic");}}><i>I</i></button>
          <button className="px-2 py-1 text-sm border-2 border-green-200 rounded-lg hover:bg-green-100" type="button" title="Underline" onClick={()=>{commitHistory(); exec("underline");}}>U</button>
        </div>
        {/* Removed decorative icon row */}
        
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-semibold text-slate-700">Fonts</span>
          {fontOptions.map(opt => (
            <button
              key={opt.key}
              className={`px-2 py-1 text-sm rounded-lg border-2 ${style===opt.key ? "border-indigo-500 bg-indigo-50" : "border-indigo-200 hover:bg-indigo-50"}`}
              type="button"
              onClick={()=> setStyle(opt.key as any)}
              title={opt.label}
            >
              {opt.label}
            </button>
          ))}
          <button className="px-2 py-1 text-sm border-2 border-green-200 rounded-lg hover:bg-green-100" type="button" onClick={()=>{commitHistory(); applyStyleToSelection();}}>Apply</button>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <button className="px-2 py-1 text-sm border-2 border-orange-200 rounded-lg hover:bg-orange-100" type="button" title="Snapshot" onClick={takeSnapshot}>💾 Save</button>
          <button className="px-2 py-1 text-sm border-2 border-red-200 rounded-lg hover:bg-red-100" type="button" title="Revert" onClick={revertSnapshot}>↩️ Revert</button>
          <button className="px-2 py-1 text-sm border-2 border-teal-200 rounded-lg hover:bg-teal-100" type="button" onClick={async ()=>{ const el = ref.current; if(!el) return; await navigator.clipboard.writeText(el.innerText); }}>📋 Copy</button>
          <button className="px-2 py-1 text-sm border-2 border-teal-300 rounded-lg hover:bg-teal-100" type="button" title="Copy Unicode (Bold)" onClick={async ()=>{ const el = ref.current; if(!el) return; const text = el.innerText || ""; const mapWith = (s:string,u:number,l:number,d?:number)=> s.replace(/[A-Z]/g,c=>String.fromCodePoint(u+(c.charCodeAt(0)-0x41))).replace(/[a-z]/g,c=>String.fromCodePoint(l+(c.charCodeAt(0)-0x61))).replace(/[0-9]/g,c=> (d!=null? String.fromCodePoint(d+(c.charCodeAt(0)-0x30)): c)); const bold = (s:string)=> mapWith(s,0x1D400,0x1D41A,0x1D7CE); await navigator.clipboard.writeText(bold(text)); }}>🅤 Copy Unicode</button>
        </div>
      </div>
      <div
        ref={ref}
        className="min-h-48 p-4 outline-none bg-white focus:bg-gradient-to-br focus:from-white focus:to-slate-50 transition-all duration-200"
        contentEditable
        onInput={handleInput}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline
      />
    </div>
  );
}

export function toUnicodeBoldFromHTML(htmlText: string) {
  // Convert <b>/<strong> ranges to bold Unicode while leaving others normal
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${htmlText}</div>`, "text/html");

  const mapWith = (s: string, upperStart: number, lowerStart: number, digitStart?: number) =>
    s
      .replace(/[A-Z]/g, c => String.fromCodePoint(upperStart + (c.charCodeAt(0) - 0x41)))
      .replace(/[a-z]/g, c => String.fromCodePoint(lowerStart + (c.charCodeAt(0) - 0x61)))
      .replace(/[0-9]/g, c => (digitStart != null ? String.fromCodePoint(digitStart + (c.charCodeAt(0) - 0x30)) : c));
  const boldMap = (s: string) => mapWith(s, 0x1D400, 0x1D41A, 0x1D7CE);

  const walk = (node: Node, isBold = false): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent ?? "");
      return isBold ? boldMap(txt) : txt;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const nextBold = isBold || el.tagName === "B" || el.tagName === "STRONG";
      let out = "";
      for (const child of Array.from(el.childNodes)) out += walk(child, nextBold);
      if (el.tagName === "BR") return "\n";
      return out;
    }
    return "";
  };

  const root = doc.body.firstChild as HTMLElement | null;
  if (!root) return "";
  return walk(root);
}


