"use client";

import { useEffect, useRef } from "react";
import rough from "roughjs/bundled/rough.esm.js";

const NS = "http://www.w3.org/2000/svg";

/* Wobbly, hand-drawn frame that hugs whatever box it sits in.
   Draws 1–3 seed variants; CSS shows variant 0 at rest and cycles them
   ("boiling line") only while the parent surface is hovered/focused. */
export function SketchFrame({
  stroke = "#63697b",
  strokeWidth = 1.8,
  roughness = 1.9,
  bowing = 1.4,
  seed = 1,
  fill = null,
  fillStyle = "zigzag",
  fillWeight = 2.2,
  hachureGap = 7,
  hachureAngle = -38,
  hatch = null,
  hatchOpacity = 0.45,
  inset = 3,
  variants = 3,
  className = "",
}) {
  const ref = useRef(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cycles = reduced ? 1 : Math.max(1, variants);
    let raf = 0;
    let lastKey = "";

    const draw = () => {
      const w = Math.round(svg.clientWidth);
      const h = Math.round(svg.clientHeight);
      if (!w || !h) return;
      const key = `${w}x${h}`;
      if (key === lastKey) return;
      lastKey = key;
      while (svg.firstChild) svg.removeChild(svg.firstChild);

      for (let v = 0; v < cycles; v += 1) {
        const scratch = document.createElementNS(NS, "svg");
        const rc = rough.svg(scratch);
        const base = {
          stroke,
          strokeWidth,
          roughness,
          bowing,
          seed: seed + v * 53,
          preserveVertices: true,
        };
        const rectOpts = { ...base };
        if (fill) {
          Object.assign(rectOpts, { fill, fillStyle, fillWeight, hachureGap, hachureAngle });
        }
        const group = document.createElementNS(NS, "g");
        group.setAttribute("class", `boil boil-${v}`);
        group.appendChild(
          rc.rectangle(inset, inset, Math.max(1, w - inset * 2), Math.max(1, h - inset * 2), rectOpts)
        );
        if (hatch) {
          const hatchNode = rc.rectangle(
            inset + 2,
            inset + 2,
            Math.max(1, w - inset * 2 - 4),
            Math.max(1, h - inset * 2 - 4),
            {
              ...base,
              seed: seed + v * 53 + 17,
              stroke: "none",
              fill: hatch,
              fillStyle: "zigzag",
              fillWeight: 1.8,
              hachureGap: 9,
              hachureAngle: -34,
            }
          );
          hatchNode.setAttribute("opacity", String(hatchOpacity));
          group.appendChild(hatchNode);
        }
        svg.appendChild(group);
      }
    };

    draw();
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    });
    ro.observe(svg);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [
    stroke,
    strokeWidth,
    roughness,
    bowing,
    seed,
    fill,
    fillStyle,
    fillWeight,
    hachureGap,
    hachureAngle,
    hatch,
    hatchOpacity,
    inset,
    variants,
  ]);

  return (
    <svg
      ref={ref}
      className={`sketch-frame${className ? ` ${className}` : ""}`}
      aria-hidden="true"
      focusable="false"
    />
  );
}

/* Hero night-sketch drawing: dark-mode laptop, muted books, walnut shelf, crescent moon & stars.
   Rough.js renders it once on mount; strokes then sketch themselves in. */
export function CrayonShelf() {
  const ref = useRef(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const ink = "#13151b";
    const chalk = "#9ca3b5";

    const filled = (color, extra = {}) => ({
      fill: color,
      fillStyle: "solid",
      stroke: ink,
      strokeWidth: 2.2,
      roughness: 1.5,
      bowing: 1.2,
      ...extra,
    });
    const pen = (extra = {}) => ({
      stroke: ink,
      strokeWidth: 2.1,
      roughness: 1.4,
      bowing: 1,
      ...extra,
    });
    const add = (node) => {
      svg.appendChild(node);
      return node;
    };

    // shelf board + wood grain
    add(rc.rectangle(44, 286, 412, 17, filled("#6d553e", { stroke: "#2b241d", strokeWidth: 2, seed: 31 })));
    add(rc.line(70, 294, 210, 293, pen({ stroke: "#967657", strokeWidth: 1.8, seed: 33 })));
    add(rc.line(300, 295, 430, 294, pen({ stroke: "#967657", strokeWidth: 1.8, seed: 35 })));
    // soft subtle ground chalk lines
    add(rc.line(96, 319, 212, 319, pen({ strokeWidth: 1.6, stroke: "rgba(168,184,220,.22)", seed: 37 })));
    add(rc.line(264, 320, 410, 319, pen({ strokeWidth: 1.6, stroke: "rgba(168,184,220,.22)", seed: 38 })));

    // upright books (muted matte dark-mode spines)
    const books = [
      { x: 66, w: 36, h: 120, c: "#c98577", seed: 41 },
      { x: 106, w: 32, h: 86, c: "#cfb46c", seed: 43 },
      { x: 142, w: 40, h: 138, c: "#8ca0ca", seed: 45 },
    ];
    books.forEach((b) => {
      const top = 286 - b.h;
      add(rc.rectangle(b.x, top, b.w, b.h, filled(b.c, { stroke: "#181a22", seed: 41 + b.x })));
      add(rc.line(b.x + 7, top + 20, b.x + b.w - 7, top + 21, pen({ strokeWidth: 1.9, seed: b.seed + 1 })));
      add(rc.line(b.x + 7, top + 29, b.x + b.w - 11, top + 29, pen({ strokeWidth: 1.9, seed: b.seed + 2 })));
      add(rc.line(b.x + 9, 286 - 26, b.x + b.w - 9, 286 - 26, pen({ strokeWidth: 1.9, seed: b.seed + 3 })));
    });

    // leaning mint book
    add(rc.polygon([[190, 286], [212, 286], [251, 182], [231, 172]], filled("#82b892", { stroke: "#181a22", seed: 47 })));
    add(rc.line(205, 276, 235, 196, pen({ strokeWidth: 1.9, seed: 48 })));
    add(rc.line(214, 280, 244, 199, pen({ strokeWidth: 1.9, seed: 49 })));

    // dark-mode laptop (dark slate chassis, glowing mint & periwinkle code glyphs)
    add(rc.rectangle(294, 176, 122, 86, filled("#232732", { stroke: "#697187", strokeWidth: 2, roughness: 1.4, seed: 51 })));
    add(rc.rectangle(303, 185, 104, 68, filled("#12141c", { stroke: "#3b4152", strokeWidth: 1.4, roughness: 1.2, seed: 52 })));
    // tiny window dots
    add(rc.circle(312, 194, 4, filled("#d88c82", { stroke: "none", seed: 81 })));
    add(rc.circle(320, 194, 4, filled("#e6c87a", { stroke: "none", seed: 82 })));
    add(rc.circle(328, 194, 4, filled("#9fd0ad", { stroke: "none", seed: 83 })));
    // code brackets </>
    add(rc.linearPath([[332, 210], [318, 224], [332, 238]], pen({ stroke: "#a8b8dc", strokeWidth: 4.2, seed: 53 })));
    add(rc.linearPath([[378, 210], [392, 224], [378, 238]], pen({ stroke: "#a8b8dc", strokeWidth: 4.2, seed: 54 })));
    add(rc.line(364, 205, 347, 242, pen({ stroke: "#9fd0ad", strokeWidth: 4.2, seed: 55 })));
    // laptop deck
    add(rc.polygon([[286, 262], [424, 262], [450, 281], [264, 281]], filled("#2e3342", { stroke: "#697187", strokeWidth: 2, seed: 57 })));
    add(rc.line(322, 269, 388, 269, pen({ stroke: chalk, strokeWidth: 1.5, seed: 58 })));
    add(rc.line(346, 275, 368, 275, pen({ stroke: "#5c6478", strokeWidth: 1.5, seed: 59 })));

    // crescent moon (soft warm amber)
    add(
      rc.path("M426 42a28 28 0 1 0 22 44a22 22 0 1 1 -22 -44z", {
        fill: "#e6c87a",
        fillStyle: "solid",
        stroke: "#c9ae68",
        strokeWidth: 1.8,
        roughness: 1.3,
        seed: 61,
      })
    );

    // subtle night-sky stars + wisp
    add(rc.curve([[62, 76], [86, 62], [112, 74], [136, 63], [160, 75]], pen({ stroke: "rgba(168,184,220,.38)", strokeWidth: 2.2, seed: 66 })));
    add(rc.line(342, 70, 342, 86, pen({ stroke: "#a8b8dc", strokeWidth: 2, seed: 71 })));
    add(rc.line(334, 78, 350, 78, pen({ stroke: "#a8b8dc", strokeWidth: 2, seed: 72 })));
    add(rc.line(196, 108, 196, 118, pen({ stroke: "#e6c87a", strokeWidth: 1.8, seed: 73 })));
    add(rc.line(191, 113, 201, 113, pen({ stroke: "#e6c87a", strokeWidth: 1.8, seed: 74 })));
    add(
      rc.polygon(
        [[252, 78], [257, 90], [270, 92], [260, 101], [263, 114], [252, 107], [241, 114], [244, 101], [234, 92], [247, 90]],
        filled("#9fd0ad", { stroke: "#181a22", strokeWidth: 1.6, seed: 68 })
      )
    );

    // sketch-in the strokes (skipped entirely under reduced motion)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let step = 0;
    svg.querySelectorAll("path").forEach((p) => {
      const stroke = p.getAttribute("stroke");
      if (!stroke || stroke === "none") return;
      const len = p.getTotalLength ? p.getTotalLength() : 0;
      if (!len) return;
      p.animate(
        [
          { strokeDasharray: `${len} ${len}`, strokeDashoffset: len },
          { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 },
        ],
        {
          duration: 650,
          delay: 90 + step * 24,
          easing: "cubic-bezier(.2,.8,.2,1)",
          fill: "backwards",
        }
      );
      step += 1;
    });
  }, []);

  return (
    <svg
      ref={ref}
      className="crayon-shelf"
      viewBox="0 0 500 330"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    />
  );
}

export function CrayonTexture() {
  return (
    <svg className="crayon-texture" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id="crayon-a" width="72" height="72" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
          <path d="M-6 10 Q 18 7 40 11 T 78 9" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" opacity="0.22" strokeDasharray="38 4 22 6" />
          <path d="M-6 28 Q 24 25 46 29 T 78 26" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity="0.16" strokeDasharray="26 7 40 5" />
          <path d="M-6 48 Q 20 45 44 49 T 78 46" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" opacity="0.2" strokeDasharray="45 6 18 5" />
          <path d="M-6 64 Q 26 62 50 65 T 78 62" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.14" strokeDasharray="18 5 32 8" />
        </pattern>
        <pattern id="crayon-b" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(27)">
          <path d="M0 12 L48 10 M0 34 L48 36" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.12" strokeDasharray="14 4 9 3" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#crayon-a)" />
      <rect width="100%" height="100%" fill="url(#crayon-b)" />
    </svg>
  );
}

export function SketchStar() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path
        d="M10 2.1l2.3 4.9 5.3.6-3.9 3.6 1.1 5.2L10 14.1l-4.8 2.3 1.1-5.2L2.4 7.6l5.3-.6z"
        fill="var(--pastel)"
        stroke="var(--ink)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* Four-panel animated sketchbook story of Mo finding a repo on the shelf,
   tuned for dark charcoal with crisp solid face/hair fills and chalk ink. */
const STORY_INK = "#cfd3dc";
const STORY_FACE_INK = "#1b1d26";
const O = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
// Each shape tuple: [d, fill?, opts?]
const boy = (x, arms, mouth) => [
  [O(x, 70, 18), "#e3c1a0", { fillStyle: "solid" }],
  [`M${x - 18} 66q4-28 32-16l5 12q-20-3-37 4z`, "#7d563c", { fillStyle: "solid" }],
  [`M${x - 7} 71h2.5M${x + 5.5} 71h2.5`, undefined, { stroke: STORY_FACE_INK, strokeWidth: 2.6, roughness: 0.4 }],
  [`M${x - 7} ${mouth}`, undefined, { stroke: STORY_FACE_INK, strokeWidth: 2.2, roughness: 0.5 }],
  [`M${x - 14} 89h28l6 46h-40z`, "#96a8d1"],
  [`M${x - 9} 135l-8 45M${x + 9} 135l10 45`],
  [arms],
];
const STORY_FLOOR = ["M20 182Q300 179 580 182", undefined, { stroke: "#5c6273", strokeWidth: 1.5, roughness: 0.5, bowing: 0.4 }];
const STORIES = [
  [
    "1. Mo wants to build something, but search gives him a mess.",
    [
      STORY_FLOOR,
      ...boy(200, "M188 96l-24-20 12-18M212 96l26 30", "82q7-6 14 0"),
      ["M300 40h80v55h-80zM300 55h80", "#6f82ad"],
      ["M350 70h90v60h-90zM350 85h90", "#cfb46c"],
      ["M420 25h85v55h-85zM420 40h85", "#c98597"],
      ["M250 30q0-18 16-14t-6 22v8M260 58v2"],
    ],
  ],
  [
    "2. Then he finds the shelf and picks one good repo.",
    [
      STORY_FLOOR,
      ["M330 40v142M520 40v142M330 90h190M330 140h190"],
      ["M345 48h24v42h-24z", "#c98577"],
      ["M375 56h24v34h-24z", "#82b892"],
      ["M450 105h24v35h-24z", "#a896cc"],
      ...boy(220, "M208 96l-20 30M232 96l50-12", "80q7 8 14 0"),
      ["M282 62h26v40h-26z", "#cfb46c"],
    ],
  ],
  [
    "3. He clones it, tinkers, breaks it and fixes it.",
    [
      STORY_FLOOR,
      ...boy(230, "M218 96l24 36 40 2M242 96l30 26 30 4", "80q7 6 14 0"),
      ["M290 135h70l22-50h-70zM255 138h200M275 138v44M435 138v44", "#556078"],
      ["M400 60l-22 16 22 16M440 60l22 16-22 16M428 52l-14 50"],
      ["M160 120h24v18q-12 8-24 0zM184 124q14 2 0 12", "#c98597"],
    ],
  ],
  [
    "4. It works! Mo ships it and celebrates.",
    [
      STORY_FLOOR,
      ...boy(230, "M218 96l-30-28M242 96l32-26", "78q7 10 14 0"),
      ["M188 68q-14-20-6-34M274 70q18-14 16-30"],
      [O(182, 20, 16), "#c98577"],
      [O(292, 24, 16), "#82b892"],
      ["M430 30q34 30 20 82h-40q-14-52 20-82zM410 90l-20 34 24-10M450 90l20 34-24-10", "#cfb46c"],
      [O(430, 68, 10), "#96a8d1"],
      ["M418 118l5 30 7-18 7 18 5-30", "#cf9670"],
    ],
  ],
];

function StoryPanel({ text, shapes }) {
  const svgRef = useRef(null);
  const inkRef = useRef(null);
  const penRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    const g = inkRef.current;
    const pen = penRef.current;
    if (!svg || !g) return;

    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);
    for (const [d, fill, extra] of shapes) {
      g.appendChild(
        rc.path(d, {
          stroke: STORY_INK,
          strokeWidth: 1.9,
          roughness: 1,
          seed: 4,
          fill,
          fillStyle: "zigzag",
          fillWeight: 2.4,
          hachureGap: 5,
          ...extra,
        })
      );
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined" || !pen) {
      if (pen) pen.style.display = "none";
      return;
    }

    const paths = [...g.querySelectorAll("path")];
    paths.forEach((p) => {
      p.style.opacity = "0";
    });
    pen.style.display = "none";

    let raf = 0;
    let alive = true;

    const play = (ms = 5000) => {
      const list = paths.map((p) => {
        const l = p.getTotalLength();
        p.style.strokeDasharray = `${l}`;
        p.style.strokeDashoffset = `${l}`;
        const st = p.getAttribute("stroke");
        return { p, l, ink: st === STORY_INK || st === STORY_FACE_INK };
      });
      const total = list.reduce((t, x) => t + x.l * (x.ink ? 1 : 0.15), 0);
      pen.style.display = "";
      let t0;

      const step = (t) => {
        if (!alive) return;
        if (t0 === undefined) t0 = t;
        let left = Math.min((t - t0) / ms, 1) * total;
        for (const x of list) {
          const cost = x.l * (x.ink ? 1 : 0.15);
          const f = cost > 0 ? Math.max(0, Math.min(left / cost, 1)) : 1;
          x.p.style.strokeDashoffset = `${x.l * (1 - f)}`;
          x.p.style.opacity = f ? "1" : "0";
          if (left > 0 && left < cost) {
            const q = x.p.getPointAtLength(x.l * f);
            pen.setAttribute("transform", `translate(${q.x} ${q.y})`);
          }
          left -= cost;
        }
        if (t - t0 < ms) {
          raf = requestAnimationFrame(step);
        } else {
          pen.style.display = "none";
        }
      };

      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(svg);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [shapes]);

  return (
    <figure className="story">
      <svg ref={svgRef} viewBox="0 0 600 200" role="img" aria-label={text}>
        <g ref={inkRef} className="ink" />
        <g ref={penRef} className="pen" style={{ display: "none" }} aria-hidden="true">
          <path d="M0 0l6-18 30-30 12 12-30 30z" fill="#e6c87a" stroke="#e6e7ea" strokeWidth="1.6" />
          <path d="M0 0l6-18 12 12z" fill="#a8b8dc" />
        </g>
      </svg>
      <figcaption>{text}</figcaption>
    </figure>
  );
}

export function BoyStoryStrip() {
  return (
    <div className="strip" aria-label="How Mo uses Repo Shelf">
      {STORIES.map(([text, shapes]) => (
        <StoryPanel key={text} text={text} shapes={shapes} />
      ))}
    </div>
  );
}
