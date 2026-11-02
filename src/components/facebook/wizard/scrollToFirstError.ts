/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Taking the client to the field that is wrong.
 *
 * The wizard validates a whole step in one go, so a field left empty near the
 * top used to be a toast and nothing else — "Please fill all required fields"
 * while the field itself sat off-screen above the button that was just
 * pressed. Yup hands its errors back as a tree; this flattens that tree into
 * Formik's own paths, finds which of them have a place on the page, and
 * scrolls to whichever of those comes first in the document.
 *
 * Fields are found by `data-field` on the block that wraps them, falling back
 * to `name` on the control itself. Most of the wizard's inputs are custom
 * components that carry no name attribute, which is why the anchor lives on
 * the wrapper. A path with no anchor is skipped rather than guessed at, so a
 * step whose errors are all unanchored behaves exactly as it did before.
 */

/** Every leaf of Yup's error tree, written as a Formik path. */
export const errorPaths = (errors: any, prefix = ""): string[] => {
  if (errors === null || errors === undefined) return [];
  if (typeof errors === "string") return prefix ? [prefix] : [];
  if (Array.isArray(errors)) {
    return errors.flatMap((entry, i) => errorPaths(entry, `${prefix}[${i}]`));
  }
  if (typeof errors === "object") {
    return Object.keys(errors).flatMap((key) =>
      errorPaths(errors[key], prefix ? `${prefix}.${key}` : key),
    );
  }
  return [];
};

/**
 * The path, then each shorter prefix of it.
 *
 * `ad_sets[0].targeting.age_range[1]` is one input, but the pair of them
 * share a block — the anchor sits on the block, so the trimmed path is what
 * matches it.
 */
const anchorCandidates = (path: string): string[] => {
  const out = [path];
  let rest = path;
  for (;;) {
    const cut = Math.max(rest.lastIndexOf("."), rest.lastIndexOf("["));
    if (cut <= 0) break;
    rest = rest.slice(0, cut);
    out.push(rest);
  }
  return out;
};

/** Paths carry [ ] and . but never a quote or a backslash; guard anyway. */
const forSelector = (value: string) => value.replace(/["\\]/g, "\\$&");

/**
 * The wizard's own form, so a `name` on some dialog's input elsewhere on the
 * page cannot be mistaken for one of the wizard's fields.
 */
const formRoot = (): ParentNode =>
  document.querySelector<HTMLElement>("[data-wizard-form]") || document;

const findAnchor = (path: string, root: ParentNode): HTMLElement | null => {
  for (const candidate of anchorCandidates(path)) {
    const quoted = forSelector(candidate);
    const el =
      root.querySelector<HTMLElement>(`[data-field="${quoted}"]`) ||
      root.querySelector<HTMLElement>(`[name="${quoted}"]`);
    if (el) return el;
  }
  return null;
};

const FOCUSABLE =
  'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [role="combobox"]:not([disabled])';

/**
 * The element that actually scrolls.
 *
 * The dashboard shell is `h-screen overflow-hidden` and the page sits inside
 * an `overflow-y-auto` div (`app/(mainLayout)/LayoutClient.tsx`), so the
 * window never scrolls at all — `window.scrollTo` on this layout is a no-op,
 * which is why moving between wizard steps never returned to the top either.
 * Everything here scrolls that container by hand instead.
 */
const scrollParent = (el: HTMLElement): HTMLElement | null => {
  let node = el.parentElement;
  while (node) {
    const { overflowY } = getComputedStyle(node);
    if (
      (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
      node.scrollHeight > node.clientHeight
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
};

/** Back to the top of the step, however the page is scrolled. */
export const scrollWizardToTop = () => {
  if (typeof document === "undefined") return;
  // After the frame the new step renders on: the container it will scroll is
  // the one holding the step that is arriving, not the one leaving.
  requestAnimationFrame(() => {
    const form = document.querySelector<HTMLElement>("[data-wizard-form]");
    const container = form ? scrollParent(form) : null;
    if (container) container.scrollTo({ top: 0, behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });
};

/**
 * Scrolls the first erroring field into view and puts the cursor in it.
 *
 * Call it right after `setTouched(errors)`: the anchors are always rendered,
 * but the red wording under them is not, and measuring on the next frame
 * means the field is placed where it will actually sit.
 */
export const scrollToFirstError = (errors: any) => {
  if (typeof document === "undefined") return;

  const root = formRoot();
  const anchors = errorPaths(errors)
    .map((path) => findAnchor(path, root))
    .filter((el): el is HTMLElement => !!el);
  if (!anchors.length) return;

  // Document order, not the order Yup happened to report the errors in: the
  // client's eye goes to the topmost red field, so that is the one to land on.
  const first = anchors.reduce((best, el) =>
    best.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING ? el : best,
  );

  requestAnimationFrame(() => {
    // The container is scrolled by hand rather than through scrollIntoView:
    // on this layout the scroller is a div several levels up, and the figure
    // wanted is its own scrollTop, not the window's.
    const container = scrollParent(first);
    if (container) {
      const box = first.getBoundingClientRect();
      const frame = container.getBoundingClientRect();
      const centred =
        container.scrollTop +
        (box.top - frame.top) -
        Math.max(0, (container.clientHeight - box.height) / 2);
      container.scrollTo({ top: Math.max(0, centred), behavior: "smooth" });
    } else {
      first.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    // Focused without a scroll of its own, which would fight the smooth one
    // above and leave the page halfway between the two.
    const target = first.matches(FOCUSABLE)
      ? first
      : first.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus?.({ preventScroll: true });
  });
};
