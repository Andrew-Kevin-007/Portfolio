/** A slow connection gets the plain swap: the page is frozen while a fade waits, so it waits no longer than this. */
const PATIENCE = 800;

interface Change {
  to: string;
  restorePlace: () => void;
  landed: () => void;
}

let change: Change | undefined;

/** The change of language now being drawn, if that is what this page is. */
const arriving = () =>
  change?.to === document.documentElement.lang ? change : undefined;

/** Entrances belong to a new page. This is the same page in other words, so they are already over. */
function skipEntrances() {
  for (const animation of document.getAnimations())
    if (animation.effect?.getComputedTiming().endTime !== Infinity)
      animation.finish();
}

/**
 * Both languages have the same blocks at different lengths, so the reader's
 * place is a block and where it sat on screen, not a distance from the top.
 * Blocks are counted from the end: German pages can open with an extra note.
 */
function rememberPlace(): () => void {
  const top = window.scrollY;
  const blocks = () => [
    ...document.querySelectorAll(":is(#main, footer) :is(h1, h2, h3, p, li, figure)"),
  ];
  const before = blocks();
  const index = before.findIndex((el) => el.getBoundingClientRect().bottom > 96);
  const fromEnd = index - before.length;
  const offset = before[index]?.getBoundingClientRect().top;

  return () => {
    const now = blocks().at(fromEnd)?.getBoundingClientRect().top;
    const moved = top > 24 && now !== undefined && offset !== undefined;
    window.scrollTo({
      top: moved ? window.scrollY + now - offset : top,
      behavior: "instant",
    });
  };
}

/** Swaps the words in place: the reader keeps their spot and one language fades into the other. */
export function changeLanguage(to: string, navigate: () => void) {
  const restorePlace = rememberPlace();
  const swap = async () => {
    const landing = new Promise<void>((landed) => {
      change = { to, restorePlace, landed };
    });
    navigate();
    await Promise.race([
      landing,
      new Promise((resolve) => setTimeout(resolve, PATIENCE)),
    ]);
  };

  if (
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    void swap();
  else
    document.startViewTransition(swap).ready.catch(() => {
      // skipped (a hidden tab, or a second click): the language itself still changes
    });
}

/** Before anything on the new page measures itself. */
export function keepPlace() {
  const now = arriving();
  if (!now) return;
  skipEntrances();
  now.restorePlace();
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
