// Animated page-wide changes (theme / language) using the View Transitions API.
// The browser snapshots the page, we apply the change, then we animate a
// clip-path on the NEW snapshot so it "wipes" over the old one.

type Doc = Document & {
  startViewTransition?: (cb: () => Promise<void> | void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

const canAnimate = () =>
  typeof document !== "undefined" &&
  typeof (document as Doc).startViewTransition === "function" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Resolves when one of the <html> attributes changes (or after a safety timeout).
function waitForHtmlChange(attrs: string[], timeout = 3000) {
  return new Promise<void>((resolve) => {
    const el = document.documentElement;
    const done = () => {
      mo.disconnect();
      clearTimeout(timer);
      // NOT requestAnimationFrame: rendering is paused while the transition's
      // update callback is pending, so a rAF here would never fire and the
      // whole transition would hang. A short timer lets React finish committing.
      setTimeout(resolve, 40);
    };
    const mo = new MutationObserver(done);
    mo.observe(el, { attributes: true, attributeFilter: attrs });
    const timer = setTimeout(done, timeout);
  });
}

// Both changes (theme + language) share ONE motion, in the site's own shape
// language (rounded panels): the pressed button grows into a rounded window
// that opens to fill the screen with the new page.
const DURATION = 800;
const EASING = "cubic-bezier(0.6, 0, 0.15, 1)";

function panelFrom(
  origin: HTMLElement,
  waitFor: string[],
  apply: () => void,
  timeout: number,
) {
  if (!canAnimate()) return apply();

  const r = origin.getBoundingClientRect();
  const from = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round ${r.height / 2}px)`;

  const vt = (document as Doc).startViewTransition!(async () => {
    const changed = waitForHtmlChange(waitFor, timeout);
    apply();
    await changed;
  });

  vt.finished.catch(() => {});
  vt.ready
    .then(() => {
      const el = document.documentElement;
      el.animate(
        [
          { clipPath: from, offset: 0 },
          { clipPath: "inset(0px 0px 0px 0px round 56px)", offset: 0.7 },
          { clipPath: "inset(0px 0px 0px 0px round 0px)", offset: 1 },
        ],
        {
          duration: DURATION,
          easing: EASING,
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});
}

/** Theme: dark/light spreads out from the toggle. */
export function transitionTheme(origin: HTMLElement, apply: () => void) {
  panelFrom(origin, ["class"], apply, 800);
}

/** Language: a plain, soft crossfade. (No sliding: offsetting the two page
 *  snapshots exposed the gap between their backgrounds.) */
export function transitionLocale(apply: () => void) {
  if (!canAnimate()) return apply();

  const vt = (document as Doc).startViewTransition!(async () => {
    const changed = waitForHtmlChange(["lang", "dir"], 3000);
    apply();
    await changed;
  });
  vt.finished.catch(() => {});
  vt.ready
    .then(() => {
      document.documentElement.animate(
        { opacity: [0, 1] },
        {
          duration: 500,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});
}
