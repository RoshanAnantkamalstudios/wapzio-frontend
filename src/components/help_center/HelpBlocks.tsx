"use client";

import { AlertTriangle, Check, Copy, Info, Lightbulb } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

import type { HelpBlock, HelpNoteTone, HelpStep } from "@/src/data/help_center/types";

/**
 * Renderers for the help centre's content blocks.
 *
 * The guides are setup instructions, so the shapes here are the ones instructions
 * actually need — numbered steps, request payloads, header tables, warnings — each
 * visually distinct enough that a reader scanning for "what do I paste" finds it
 * without reading the prose around it.
 */

/** Paragraphs, with legacy "• " lines lifted out into a real list. */
export const Paragraphs = ({ lines }: { lines: string[] }) => {
  const groups: { bullets: boolean; lines: string[] }[] = [];

  lines.filter(Boolean).forEach((line) => {
    const isBullet = /^[•\-*]\s+/.test(line);
    const text = isBullet ? line.replace(/^[•\-*]\s+/, "") : line;
    const last = groups[groups.length - 1];
    if (last && last.bullets === isBullet) last.lines.push(text);
    else groups.push({ bullets: isBullet, lines: [text] });
  });

  return (
    <>
      {groups.map((group, idx) =>
        group.bullets ? (
          <BulletList key={idx} items={group.lines} />
        ) : (
          group.lines.map((line, lineIdx) => (
            <p key={`${idx}-${lineIdx}`} className="text-[15px] leading-7 text-slate-600">
              {line}
            </p>
          ))
        ),
      )}
    </>
  );
};

export const BulletList = ({ items, ordered }: { items: string[]; ordered?: boolean }) => {
  if (ordered) {
    return (
      <ol className="space-y-2.5">
        {items.map((item, idx) => (
          <li key={idx} className="flex gap-3 text-[15px] leading-7 text-slate-600">
            <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-700">
              {idx + 1}
            </span>
            <span className="min-w-0">{item}</span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ul className="space-y-2.5">
      {items.map((item, idx) => (
        <li key={idx} className="flex gap-3 text-[15px] leading-7 text-slate-600">
          <span className="mt-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Check size={11} strokeWidth={3} />
          </span>
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
};

const NOTE_STYLES: Record<HelpNoteTone, { wrap: string; icon: React.ReactNode; label: string }> = {
  info: {
    wrap: "border-sky-200 bg-sky-50/70 text-sky-950",
    icon: <Info size={15} className="text-sky-600" />,
    label: "Good to know",
  },
  tip: {
    wrap: "border-emerald-200 bg-emerald-50/70 text-emerald-950",
    icon: <Lightbulb size={15} className="text-emerald-600" />,
    label: "Tip",
  },
  warn: {
    wrap: "border-amber-200 bg-amber-50/70 text-amber-950",
    icon: <AlertTriangle size={15} className="text-amber-600" />,
    label: "Watch out",
  },
  success: {
    wrap: "border-emerald-200 bg-emerald-50/70 text-emerald-950",
    icon: <Check size={15} className="text-emerald-600" />,
    label: "Done right",
  },
};

export const Note = ({ tone, title, body }: { tone: HelpNoteTone; title?: string; body: string[] }) => {
  const style = NOTE_STYLES[tone];

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 ${style.wrap}`}>
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/80 shadow-xs">{style.icon}</span>
        <span className="text-xs font-bold uppercase tracking-wider">{title || style.label}</span>
      </div>
      <div className="mt-2 space-y-2 text-[14px] leading-relaxed opacity-90">
        {body.filter(Boolean).map((line, idx) => (
          <p key={idx}>{line}</p>
        ))}
      </div>
    </div>
  );
};

export const CodeBlock = ({ code, label }: { code: string; label?: string }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard access can be refused outright (an insecure origin, a locked-down
      // browser). The code is selectable on screen, so there is nothing to recover
      // from and nothing worth interrupting the reader about.
    }
  };

  return (
    <figure className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
        <figcaption className="min-w-0 truncate font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {label || "Code"}
        </figcaption>
        <button
          type="button"
          onClick={copy}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-bold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 text-[12.5px] leading-6 text-slate-100">
        <code className="font-mono">{code}</code>
      </pre>
    </figure>
  );
};

export const Table = ({
  columns,
  rows,
  caption,
}: {
  columns: string[];
  rows: string[][];
  caption?: string;
}) => (
  <div>
    <div className="overflow-x-auto rounded-2xl border border-slate-200">
      <table className="w-full min-w-[34rem] border-collapse text-left">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                className="border-b border-slate-200 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="align-top odd:bg-white even:bg-slate-50/50">
              {row.map((cell, cellIdx) => (
                <td
                  key={cellIdx}
                  className={`border-b border-slate-100 px-4 py-3 text-[13.5px] leading-6 last:border-r-0 ${
                    cellIdx === 0 ? "font-semibold text-slate-800" : "text-slate-600"
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {caption && <p className="mt-2 text-xs text-slate-400">{caption}</p>}
  </div>
);

const Faq = ({ items }: { items: { question: string; answer: string[] }[] }) => (
  <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
    {items.map((item, idx) => (
      <div key={idx} className="p-4 sm:p-5">
        <h4 className="text-[14.5px] font-bold text-slate-900">{item.question}</h4>
        <div className="mt-1.5 space-y-2">
          {item.answer.map((line, lineIdx) => (
            <p key={lineIdx} className="text-[14px] leading-relaxed text-slate-600">
              {line}
            </p>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const Screenshot = ({ src, alt }: { src: string; alt: string }) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2">
    <Image
      src={src}
      alt={alt}
      width={960}
      height={600}
      className="h-auto w-full rounded-xl object-contain"
      unoptimized
    />
  </div>
);

/** A numbered step, with whatever blocks belong inside it. */
const Steps = ({ items }: { items: HelpStep[] }) => (
  <ol className="space-y-5">
    {items.map((step, idx) => (
      <li key={idx} className="relative flex gap-4">
        {/* The rail is drawn per step rather than behind the list so it stops at
            the last number instead of trailing into the next section. */}
        {idx < items.length - 1 && (
          <span className="absolute left-[15px] top-9 bottom-[-1.25rem] w-px bg-slate-200" aria-hidden />
        )}
        <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[13px] font-bold text-white shadow-sm shadow-emerald-900/20">
          {idx + 1}
        </span>
        <div className="min-w-0 flex-1 pb-1">
          <h4 className="text-[15px] font-bold text-slate-900">{step.title}</h4>
          {!!step.body?.length && (
            <div className="mt-1.5 space-y-2">
              <Paragraphs lines={step.body} />
            </div>
          )}
          {step.image && (
            <div className="mt-3">
              <Screenshot src={step.image} alt={step.imageAlt || step.title} />
            </div>
          )}
          {!!step.blocks?.length && <HelpBlocks blocks={step.blocks} className="mt-3" />}
        </div>
      </li>
    ))}
  </ol>
);

const Block = ({ block }: { block: HelpBlock }) => {
  switch (block.kind) {
    case "text":
      return (
        <div className="space-y-3">
          <Paragraphs lines={block.body} />
        </div>
      );
    case "bullets":
      return <BulletList items={block.items} ordered={block.ordered} />;
    case "steps":
      return <Steps items={block.items} />;
    case "note":
      return <Note tone={block.tone} title={block.title} body={block.body} />;
    case "code":
      return <CodeBlock code={block.code} label={block.label} />;
    case "table":
      return <Table columns={block.columns} rows={block.rows} caption={block.caption} />;
    case "faq":
      return <Faq items={block.items} />;
    case "image":
      return <Screenshot src={block.src} alt={block.alt || ""} />;
    default:
      return null;
  }
};

const HelpBlocks = ({ blocks, className = "" }: { blocks: HelpBlock[]; className?: string }) => (
  <div className={`space-y-4 ${className}`}>
    {blocks.map((block, idx) => (
      <Block key={idx} block={block} />
    ))}
  </div>
);

export default HelpBlocks;
