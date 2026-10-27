import { useEffect, useState, type RefObject } from "react";

const svgUrl = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

// Signed distance from (x, y) to the edge of a w×h rounded rect — negative
// inside, so `-sdf` is how deep into the glass a pixel sits.
function roundedRectSdf(x: number, y: number, w: number, h: number, r: number) {
  const qx = Math.abs(x - w / 2) - (w / 2 - r);
  const qy = Math.abs(y - h / 2) - (h / 2 - r);
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  return outside + Math.min(Math.max(qx, qy), 0) - r;
}

// Displacement map for a convex lens: neutral grey (no shift) in the middle,
// and within `bezel` px of the rim each pixel samples from further inward
// along the surface normal. The pull is strongest right at the edge and eases
// to zero as the surface flattens out, so the backdrop gets squeezed and
// magnified around the curve the way it does through a real glass lip.
function lensMap(w: number, h: number, radius: number, bezel: number) {
  const dpr = 2; // render at 2× so the bend is smooth, not stair-stepped
  const cw = w * dpr;
  const ch = h * dpr;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(cw, ch);
  const d = img.data;

  for (let py = 0; py < ch; py++) {
    for (let px = 0; px < cw; px++) {
      const x = (px + 0.5) / dpr;
      const y = (py + 0.5) / dpr;
      const depth = -roundedRectSdf(x, y, w, h, radius);
      let dx = 0;
      let dy = 0;
      if (depth > 0 && depth < bezel) {
        // Inward normal from the SDF gradient (central differences).
        const nx =
          roundedRectSdf(x - 0.5, y, w, h, radius) -
          roundedRectSdf(x + 0.5, y, w, h, radius);
        const ny =
          roundedRectSdf(x, y - 0.5, w, h, radius) -
          roundedRectSdf(x, y + 0.5, w, h, radius);
        const len = Math.hypot(nx, ny) || 1;
        // Slope of a convex squircle-ish profile: steep at the lip, flat inside.
        const strength = Math.pow(1 - depth / bezel, 2.5);
        dx = (nx / len) * strength;
        dy = (ny / len) * strength;
      }
      const i = (py * cw + px) * 4;
      d[i] = 128 + dx * 127;
      d[i + 1] = 128 + dy * 127;
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

// Each colour channel is displaced by a slightly different amount, then the
// three are screened back together — that split is the chromatic fringe.
function refractionFilter(w: number, h: number, radius: number, scale: number) {
  // The bezel is the curved band at the rim; inside it the glass is flat, so
  // the nav labels never sit on warped content.
  const map = lensMap(w, h, radius, Math.min(16, radius - 4));
  const channel = (s: number, matrix: string, name: string) =>
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${s}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix type="matrix" values="${matrix}" result="${name}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><filter id="displace" color-interpolation-filters="sRGB"><feImage x="0" y="0" width="${w}" height="${h}" href="${map}" result="map"/>${channel(scale, "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0", "r")}${channel(scale * 0.95, "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0", "g")}${channel(scale * 0.9, "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0", "b")}<feBlend in="r" in2="g" mode="screen"/><feBlend in2="b" mode="screen"/></filter></defs></svg>`;
}

// Only Chromium renders SVG filters inside `backdrop-filter`; Safari and
// Firefox drop the whole declaration (losing the blur too). The refraction is
// also kept off touch devices, where re-filtering a fixed element every
// scroll frame brings back the dock judder.
function supportsRefraction() {
  const brands = (
    navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }
  ).userAgentData?.brands;
  const isChromium = !!brands?.some((b) => b.brand === "Chromium");
  return isChromium && window.matchMedia("(pointer: fine)").matches;
}

/**
 * Applies an SVG-refraction backdrop filter to a pill-shaped element by
 * writing it to `--lg-filter`. Returns whether it's active so the caller can
 * add the `lg-active` class (which switches the CSS over to the filter).
 */
export function useLiquidGlass(
  ref: RefObject<HTMLElement | null>,
  scale = 40,
) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !supportsRefraction()) return;

    const update = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const filter = svgUrl(refractionFilter(w, h, h / 2, scale));
      el.style.setProperty(
        "--lg-filter",
        // Blur first, then refract: the centre reads as frosted glass behind
        // the labels, and the rim bends that frosted backdrop.
        `blur(4px) url("${filter}#displace") saturate(170%)`,
      );
    };

    update();
    setActive(true);
    // The pill's width changes with locale and breakpoint — the map must
    // match it exactly or the refraction lands off the rim.
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, scale]);

  return active;
}
