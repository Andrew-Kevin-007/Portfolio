/** A slow connection gets the plain swap: the page is frozen while it waits, so it waits no longer than this. */
const PATIENCE = 800;
const BAR = ".site-bar";
const REGIONS = [BAR, "#main", "footer"];

/** A piece of the page as it stood before the change. Its element is gone by the time it is needed. */
interface Part {
  kind: string;
  text: string;
  top: number;
  bottom: number;
}

type Styled = HTMLElement | SVGElement;

interface Change {
  to: string;
  land: () => void;
  landed: () => void;
}

let change: Change | undefined;

/** The change of language now being drawn, if that is what this page is. */
const arriving = () =>
  change?.to === document.documentElement.lang ? change : undefined;

/** Drawn around words rather than holding them: the bar with its fade, a row with its divider. */
function isFrame(el: Element) {
  if (el.matches(BAR)) return true;
  const { borderTopWidth, borderBottomWidth } = getComputedStyle(el);
  return parseFloat(borderTopWidth) + parseFloat(borderBottomWidth) > 0;
}

/** Everything that can need to move, in reading order: frames, icons, and the outermost elements with words of their own. */
function parts(region: string): Styled[] {
  const found: Styled[] = [];
  let spoken: Styled | undefined;
  for (const el of document.querySelectorAll<Styled>(
    `:is(${region}, ${region} *):not(script, style, svg *)`
  )) {
    if (spoken?.contains(el)) continue;
    const speaks = [...el.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
    );
    if (speaks) spoken = el;
    if (speaks || el.matches("svg") || isFrame(el)) found.push(el);
  }
  return found;
}

const describe = (el: Element): Part => {
  const { top, bottom } = el.getBoundingClientRect();
  return {
    // the bar marks the current page and language with classes, so there the tag has to do
    kind: el.closest(BAR) ? el.tagName : `${el.tagName} ${el.getAttribute("class")}`,
    // a frame reads the same whatever is inside it: its words have layers of their own
    text: isFrame(el) ? "" : (el.textContent ?? ""),
    top,
    bottom,
  };
};

/** Finds each old part in the new page. German pages can add a note, so they are matched from both ends towards it. */
function match(before: Part[], after: Styled[]): (Styled | undefined)[] {
  const kinds = after.map((el) => describe(el).kind);
  const pairs = new Array<Styled | undefined>(before.length);
  const shorter = Math.min(before.length, after.length);
  let start = 0;
  while (start < shorter && before[start].kind === kinds[start]) {
    pairs[start] = after[start];
    start++;
  }
  for (let back = 1; back <= shorter - start; back++) {
    if (before.at(-back)?.kind !== kinds.at(-back)) break;
    pairs[before.length - back] = after.at(-back);
  }
  return pairs;
}

/** Gives a part its own layer, so it can glide to its new place. */
function lift(el: Styled, name: string, how: "same" | "words") {
  el.style.setProperty("view-transition-name", name);
  el.style.setProperty("view-transition-class", how);
}

function settle(el: Styled) {
  el.style.removeProperty("view-transition-name");
  el.style.removeProperty("view-transition-class");
}

const onScreen = ({ top, bottom }: Part) =>
  bottom > top && bottom > 0 && top < window.innerHeight;

/** Entrances belong to a new page. This is the same page in other words, so they are already over. */
function skipEntrances() {
  for (const animation of document.getAnimations())
    if (animation.effect?.getComputedTiming().endTime !== Infinity)
      animation.finish();
}

/**
 * Swaps the words in place. The reader keeps their spot, what reads the same in
 * both languages does not move, and the rest turns into its translation.
 */
export function changeLanguage(to: string, navigate: () => void) {
  const animate =
    "startViewTransition" in document &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // the open phone menu covers the page: lifted text would show through it
  const glide = animate && !document.getElementById("main")?.inert;
  const scroll = window.scrollY;
  let lifted: Styled[] = [];

  const page = REGIONS.map((region, r) => {
    const elements = parts(region);
    const before = elements.map(describe);
    if (glide)
      elements.forEach((el, i) => {
        if (onScreen(before[i])) lift(el, `part-${r}-${i}`, "words");
      });
    return { region, before };
  });

  const land = () => {
    const after = page.map(({ region }) => parts(region));
    const pairs = page.map(({ before }, r) => match(before, after[r]));

    // The languages differ in length, so the reader's place is a part and where it sat, not a distance from the top.
    let moved = scroll - window.scrollY;
    if (scroll > 24)
      for (const [r, { region, before }] of page.entries()) {
        const i = before.findIndex((p, at) => region !== BAR && p.bottom > 96 && pairs[r][at]);
        if (i < 0) continue;
        moved = (pairs[r][i]?.getBoundingClientRect().top ?? 0) - before[i].top;
        break;
      }
    window.scrollTo({ top: window.scrollY + moved, behavior: "instant" });

    if (!glide) return;
    lifted = [];
    page.forEach(({ before }, r) =>
      after[r].forEach((el, n) => {
        const now = describe(el);
        if (!onScreen(now)) return;
        const i = pairs[r].indexOf(el);
        // only in this language, or scrolled in: it fades in where it stands
        const isNew = i < 0 || !onScreen(before[i]);
        const same = !isNew && now.text === before[i].text;
        lift(el, isNew ? `new-${r}-${n}` : `part-${r}-${i}`, same ? "same" : "words");
        lifted.push(el);
      })
    );
  };

  const swap = async () => {
    const landing = new Promise<void>((landed) => {
      change = { to, land, landed };
    });
    navigate();
    await Promise.race([
      landing,
      new Promise((resolve) => setTimeout(resolve, PATIENCE)),
    ]);
  };

  if (!animate) return void swap();
  const transition = document.startViewTransition(swap);
  transition.ready.catch(() => {
    // skipped (a hidden tab, or a second click): the language itself still changes
  });
  void transition.finished.finally(() => lifted.forEach(settle));
}

/** Before anything on the new page measures itself. */
export function keepPlace() {
  const now = arriving();
  if (!now) return;
  skipEntrances();
  now.land();
}

/** Once the new page has set itself up. Returns whether it was a change of language. */
export function landLanguageChange(): boolean {
  const now = arriving();
  if (!now) return false;
  // after the renders those set-ups asked for
  setTimeout(() => {
    skipEntrances();
    now.landed();
    if (change === now) change = undefined;
  });
  return true;
}
