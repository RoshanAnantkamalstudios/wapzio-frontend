import type { LucideIcon } from "lucide-react";

/**
 * Help centre content model.
 *
 * The first generation of articles was a list of `{ heading, body[] }` sections,
 * which is all a prose FAQ needs. The Commerce guides are a different kind of
 * document: numbered setup steps, request payloads, header tables and warnings
 * that must not read like body copy. Rather than smuggling that into paragraphs
 * (bullets typed as "• …", warnings typed as "Note: …"), a section can now carry
 * typed blocks, and every existing article keeps working untouched.
 */

export type HelpNoteTone = "info" | "tip" | "warn" | "success";

export interface HelpStep {
  title: string;
  body?: string[];
  image?: string;
  imageAlt?: string;
  /** Rendered inside the step, after its body. */
  blocks?: HelpBlock[];
}

export type HelpBlock =
  | { kind: "text"; body: string[] }
  | { kind: "bullets"; items: string[]; ordered?: boolean }
  | { kind: "steps"; items: HelpStep[] }
  | { kind: "note"; tone: HelpNoteTone; title?: string; body: string[] }
  | { kind: "code"; label?: string; language?: string; code: string }
  | { kind: "table"; columns: string[]; rows: string[][]; caption?: string }
  | { kind: "faq"; items: { question: string; answer: string[] }[] }
  | { kind: "image"; src: string; alt?: string };

export interface HelpArticleSection {
  heading?: string;
  body?: string[];
  image?: string;
  imageAlt?: string;
  blocks?: HelpBlock[];
}

export interface HelpArticle {
  slug: string;
  title: string;
  summary: string;
  sections: HelpArticleSection[];
  /** Shown under the article title. ISO date, the day the copy was last true. */
  updated?: string;
  /** Reading time in minutes. Left out, it is estimated from the word count. */
  minutes?: number;
  /** Chips under the title: platforms or screens the guide is about. */
  tags?: string[];
}

export interface HelpCategory {
  slug: string;
  title: string;
  /** Shown on the category card and in the category page header. Kept short so the
   *  card stays readable — this is UI copy, not a search snippet. */
  description: string;
  /** Search snippet, used only by generateMetadata. `description` is written to fit
   *  a card, which left every category with a 55-68 character meta description —
   *  short enough that Google discards it and writes its own from the page body.
   *  This field carries the 120-155 characters a result listing actually wants,
   *  without lengthening the visible card copy. Falls back to `description`. */
  metaDescription?: string;
  icon: LucideIcon;
  articles: HelpArticle[];
}
