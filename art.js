/* Waschtl's Schmankerl – gezeichnete Motive im Kupferstich-Stil, in Farbe.
   Jedes Motiv liegt in einem 100x100-Feld. Schatten = Schraffur (Muster) über eine Sichel-Maske,
   Konturen in Tinte, darunter flächige, leicht gedeckte Farbe. */
(function (G) {
  const INK = "#2b211a";
  let N = 0;
  const uid = () => "a" + (N++).toString(36);
  const E = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  // Schraffur-Muster (einfach und gekreuzt)
  const hatch = (id, ang, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><path d="M0 0V${gap}" stroke="${INK}" stroke-width="${w}"/></pattern>`;
  // Fläche mit Kontur, Sichel-Schatten (Licht von oben links) und optional Glanz
  function solid(d, fill, o = {}) {
    const u = uid(), ox = o.ox ?? 7, oy = o.oy ?? 6, sw = o.sw ?? 1.6, op = o.op ?? 0.78, ang = o.ang ?? 38, gap = o.gap ?? 2.3, hw = o.hw ?? 0.8;
    let s = `<defs>${hatch(u + "h", ang, gap, hw)}${o.cross ? hatch(u + "x", ang + 80, gap + 0.3, hw * 0.8) : ""}<mask id="${u}m" maskUnits="userSpaceOnUse" x="-50" y="-50" width="200" height="200"><path d="${d}" fill="#fff"/><path d="${d}" transform="translate(${-ox} ${-oy})" fill="#000"/></mask>` +
      (o.cross ? `<mask id="${u}n" maskUnits="userSpaceOnUse" x="-50" y="-50" width="200" height="200"><path d="${d}" fill="#fff"/><path d="${d}" transform="translate(${-ox * 1.7} ${-oy * 1.7})" fill="#000"/></mask>` : "") + `</defs>`;
    s += `<path d="${d}" fill="${fill}"/>`;
    if (o.tone) s += `<path d="${d}" fill="${o.tone}" mask="url(#${u}m)"/>`;
    s += `<path d="${d}" fill="url(#${u}h)" mask="url(#${u}m)" opacity="${op}"/>`;
    if (o.cross) s += `<path d="${d}" fill="url(#${u}x)" mask="url(#${u}n)" opacity="${op}"/>`;
    if (o.inner) s += `<g clip-path="url(#${u}c)">${o.inner}</g>`;
    if (o.inner) s = s.replace("</defs>", `<clipPath id="${u}c"><path d="${d}"/></clipPath></defs>`);
    if (o.shine) s += o.shine;
    s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return s;
  }
  const line = (d, w = 0.8, c = INK, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  const shine = (d, op = 0.7) => `<path d="${d}" fill="#fff" opacity="${op}"/>`;

  /* ---------------- Motive ---------------- */
  const M = {};
  M.kuerbis = () => {
    const lobes = [[27, 60, 15, 22], [73, 60, 15, 22], [38, 60, 16, 25], [62, 60, 16, 25], [50, 60, 15, 27]];
    let s = lobes.map(([x, y, rx, ry]) => solid(E(x, y, rx, ry), "#e2782f", { tone: "#c95d22", ox: 5, oy: 4, inner: line(`M${x - rx * 0.35} ${y - ry * 0.9}Q${x - rx * 0.55} ${y} ${x - rx * 0.35} ${y + ry * 0.9}`, 0.6) })).join("");
    s += solid("M48 34c-1-6 0-11 4-15l4 2c-3 4-4 8-3 13z", "#6c7a3a", { ox: 2, oy: 1 });
    s += line("M56 22c6-4 14-3 18 3", 1, "#5b6b2f");
    s += shine("M43 44c3-4 7-5 9-4-3 1-6 3-8 6z", 0.55);
    return s;
  };
  M.zwiebel = () => {
    const d = "M50 18c5 12 26 22 27 44 1 18-12 26-27 26S22 80 23 62c1-22 22-32 27-44z";
    let s = solid(d, "#d7a45e", { tone: "#b97f3a", inner: line("M50 22c-10 16-16 30-14 64", 0.6) + line("M50 22c10 16 16 30 14 64", 0.6) + line("M50 22c-3 20-4 40 0 66", 0.5) + line("M50 22c-17 16-24 34-20 58", 0.5) + line("M50 22c17 16 24 34 20 58", 0.5) });
    s += line("M50 18c0-5 2-9 5-12", 1.1) + line("M44 88l-3 5M50 88v6M56 88l3 5", 0.8);
    s += shine("M34 50c2-8 7-14 11-17-3 6-6 12-7 19z", 0.5);
    return s;
  };
  M.knoblauch = () => {
    const d = "M50 20c4 10 28 18 28 40 0 16-13 26-28 26S22 76 22 60c0-22 24-30 28-40z";
    let s = solid(d, "#f2ead8", { tone: "#d9cbb0", inner: line("M50 24c-8 14-14 30-10 60", 0.7) + line("M50 24c8 14 14 30 10 60", 0.7) + line("M50 24c-18 14-24 30-18 52", 0.6) + line("M50 24c18 14 24 30 18 52", 0.6) + line("M40 40c-3 10-3 20 0 34", 1.2, "#c49ab3", ' opacity=".7"') + line("M61 40c3 10 3 20 0 34", 1.2, "#c49ab3", ' opacity=".7"') });
    s += line("M50 20c0-6 1-10 3-13", 1.1) + line("M44 86l-2 4M50 86v5M56 86l2 4", 0.7);
    return s;
  };
  M.tomate = () => {
    const d = E(50, 58, 29, 25);
    let s = solid(d, "#d9432f", { tone: "#b42f22", cross: true, inner: line("M30 50c4-8 12-12 20-12", 0.6) + line("M50 38c9 0 17 4 21 12", 0.6) });
    s += solid("M50 36l-5-8 2 9-10-3 8 6-9 4 11-1-2 8 5-7 5 7-2-8 11 1-9-4 8-6-10 3 2-9z", "#4f8a3a", { ox: 2, oy: 2, sw: 1 });
    s += line("M50 33c0-4 1-7 3-9", 1.6, "#4f6b2a");
    s += shine("M33 52c2-7 7-11 13-12-5 3-9 7-11 13z", 0.6);
    return s;
  };
  M.karotte = () => {
    let s = `<g transform="rotate(-28 50 50)">`;
    const d = "M41 26h18c1 18-3 42-9 64-6-22-10-46-9-64z";
    s += solid(d, "#e8842c", { tone: "#c9671c", ox: 4, oy: 3, inner: [36, 44, 52, 60, 68, 76].map((y, i) => line(`M${43 + i * 0.6} ${y}h${5 - i * 0.4}`, 0.7)).join("") + [40, 48, 56, 64, 72].map((y, i) => line(`M${57 - i * 0.6} ${y}h${-4 + i * 0.4}`, 0.7)).join("") });
    s += ["M46 26c-4-8-10-12-15-13", "M50 26c-1-9 0-15 3-19", "M54 26c3-8 9-12 15-12", "M48 26c-6-6-8-12-8-17", "M52 26c4-6 9-9 13-9"].map((p) => line(p, 2.2, "#4f8a3a")).join("");
    s += ["M46 26c-4-8-10-12-15-13", "M50 26c-1-9 0-15 3-19", "M54 26c3-8 9-12 15-12"].map((p) => line(p, 0.6)).join("");
    return s + "</g>";
  };
  M.rosmarin = () => {
    let s = `<g transform="rotate(32 50 50)">` + line("M50 92C48 66 50 36 52 10", 1.4, "#5d4a32");
    for (let i = 0; i < 15; i++) {
      const y = 86 - i * 5.2, x = 50 + i * 0.13, l = 13 - Math.abs(i - 6) * 0.7;
      s += `<path d="M${x} ${y}q${-l * 0.6} -2 ${-l} -7q${l * 0.6} 1 ${l} 7z" fill="#5f8a56" stroke="${INK}" stroke-width=".6"/>`;
      s += `<path d="M${x} ${y - 2}q${l * 0.6} -2 ${l} -7q${-l * 0.6} 1 ${-l} 7z" fill="#4c7446" stroke="${INK}" stroke-width=".6"/>`;
    }
    return s + "</g>";
  };
  M.pilz = () => {
    let s = solid("M40 56h20l3 30c-6 4-20 4-26 0z", "#efe6d6", { tone: "#d8cab2", ox: 5, oy: 2, inner: line("M45 60l-1 26M55 60l1 26", 0.5) });
    s += solid("M16 58c0-22 16-38 34-38s34 16 34 38c-8 6-60 6-68 0z", "#c7a582", { tone: "#a8825c", cross: true, inner: line("M30 38c6-6 13-9 20-9", 0.6) + [24, 34, 44, 56, 66, 76].map((x) => line(`M${x} 60l${(50 - x) * 0.12} -4`, 0.5)).join("") });
    s += shine("M28 40c4-7 10-11 16-12-5 4-10 8-13 13z", 0.5);
    return s;
  };
  M.apfel = () => {
    const d = "M50 32c-6-6-30-8-32 16-2 20 12 38 24 38 4 0 6-2 8-2s4 2 8 2c12 0 26-18 24-38-2-24-26-22-32-16z";
    let s = solid(d, "#c8372d", { tone: "#a32820", inner: `<path d="M60 34c14 0 22 12 20 28-2 10-8 18-14 22 10-12 12-30-6-50z" fill="#e0a43a" opacity=".55"/>` + line("M36 44c-4 10-3 22 4 32", 0.6) });
    s += line("M50 33c0-8 2-13 6-17", 1.8, "#5b3d22");
    s += solid("M54 22c6-8 16-9 22-5-5 6-14 8-22 5z", "#5c9a3e", { ox: 2, oy: 2, sw: 1, inner: line("M55 21c6-1 12-2 19-4", 0.5) });
    s += shine("M30 46c1-7 5-11 10-12-4 3-7 7-8 13z", 0.6);
    return s;
  };
  M.zimt = () => {
    let s = "";
    [[0, "#8a4a26"], [9, "#9a5a32"]].forEach(([dy, c]) => {
      s += `<g transform="translate(0 ${dy}) rotate(-22 50 50)">` + solid("M16 42h66a6 6 0 0 1 0 12H16z", c, { tone: "#6d3519", ox: 0, oy: 4, inner: [28, 40, 52, 64].map((x) => line(`M${x} 42c-1 4-1 8 0 12`, 0.5)).join("") });
      s += solid(E(16, 48, 4, 6), "#b7774a", { ox: 1, oy: 1, sw: 1.2, inner: line("M16 44c-2 1-2 6 0 7 1-1 1-4 0-5", 0.6) }) + "</g>";
    });
    return s;
  };
  M.ei = () => {
    const d = "M50 16c14 0 26 24 26 42 0 16-12 26-26 26S24 74 24 58c0-18 12-42 26-42z";
    let s = solid(d, "#f1e2c8", { tone: "#dcc6a3", cross: true });
    s += shine("M36 40c2-8 6-14 11-17-3 5-6 11-8 18z", 0.75);
    return s;
  };
  M.basilikum = () => {
    let s = "";
    [[-28, 40, 58], [22, 60, 56], [-2, 50, 44]].forEach(([r, x, y]) => {
      s += `<g transform="rotate(${r} ${x} ${y})">` + solid(`M${x} ${y + 22}c-16-8-18-30 0-40 18 10 16 32 0 40z`, "#4f8f3c", { tone: "#3a7030", ox: 4, oy: 1, sw: 1.2, inner: line(`M${x} ${y + 20}V${y - 14}`, 0.7) + [-8, -2, 4, 10].map((k) => line(`M${x} ${y + k}l-8 -5M${x} ${y + k}l8 -5`, 0.45)).join("") }) + "</g>";
    });
    return s;
  };
  M.nudeln = () => {
    let s = `<g transform="rotate(-30 50 50)">`;
    for (let i = 0; i < 16; i++) { const x = 38 + i * 1.6; s += line(`M${x} 12C${x + 1} 40 ${x - 1} 60 ${x + 0.5} 90`, 1.7, "#e9c46a"); s += line(`M${x} 12C${x + 1} 40 ${x - 1} 60 ${x + 0.5} 90`, 0.35); }
    s += solid("M36 46h28v8H36z", "#1a3a2a", { ox: 0, oy: 3, sw: 1 }) + `<text x="50" y="52.6" font-size="5" text-anchor="middle" fill="#e9c46a" font-family="Inter,sans-serif" font-weight="700">GF</text>`;
    return s + "</g>";
  };
  M.kartoffel = () => {
    const d = "M22 54c-2-14 10-26 28-26 18-2 32 8 30 24 0 16-14 26-30 26-16 0-28-10-28-24z";
    let s = solid(d, "#c9a066", { tone: "#a77f47", cross: true });
    s += [[38, 46], [58, 42], [66, 60], [44, 64]].map(([x, y]) => `<path d="M${x} ${y}q2 -2 4 0" fill="none" stroke="${INK}" stroke-width=".9"/>`).join("");
    s += shine("M32 46c3-6 9-10 15-11-5 3-10 6-12 12z", 0.45);
    return s;
  };
  M.zitrone = () => {
    const d = "M14 52c4-14 20-24 36-24s32 10 36 24c-4 14-20 22-36 22S18 66 14 52z";
    let s = solid(d, "#f0cb3a", { tone: "#d5a91f", inner: [30, 42, 54, 66].map((x) => `<circle cx="${x}" cy="${46 + (x % 7)}" r=".6" fill="${INK}"/>`).join("") });
    s += line("M86 52c3 0 5 1 6 2M14 52c-3 0-5 1-6 2", 1.2);
    s += shine("M28 44c6-6 14-9 22-9-8 3-15 6-20 11z", 0.6);
    return s;
  };
  M.milch = () => {
    let s = solid("M38 24h24v10c6 6 8 12 8 20v32c0 4-2 6-6 6H36c-4 0-6-2-6-6V54c0-8 2-14 8-20z", "#f6f4ee", { tone: "#ddd8cc", inner: `<path d="M30 58h40v20H30z" fill="#007cb0"/>` + line("M30 58h40M30 78h40", 0.7) + `<text x="50" y="71" font-size="8" text-anchor="middle" fill="#fff" font-family="Libre Baskerville,serif" font-weight="700">Milch</text>` });
    s += solid("M36 16h28v9H36z", "#1a3a2a", { ox: 0, oy: 3, sw: 1.2 });
    return s;
  };
  M.brot = () => {
    const d = "M14 62c0-18 16-30 36-30s36 12 36 30c0 8-4 12-10 12H24c-6 0-10-4-10-12z";
    let s = solid(d, "#c98a4b", { tone: "#a9682f", cross: true });
    s += [30, 44, 58, 72].map((x) => `<path d="M${x - 6} 44c4-4 8-6 12-6" fill="none" stroke="#efc890" stroke-width="2.4" stroke-linecap="round"/>` + line(`M${x - 6} 44c4-4 8-6 12-6`, 0.6)).join("");
    return s;
  };
  M.lachs = () => {
    const d = "M12 56c10-14 34-20 56-16l18-10-4 18 4 16-18-8c-22 6-46 4-56 0z";
    let s = solid(d, "#ec8a6a", { tone: "#cf6b4c", inner: [26, 36, 46, 56, 66].map((x) => line(`M${x} 44c-4 6-4 14 0 22`, 1.4, "#fff3e8", ' opacity=".9"')).join("") });
    s += `<circle cx="22" cy="53" r="1.6" fill="${INK}"/>`;
    return s;
  };
  M.reis = () => {
    let s = solid("M28 40h44l-4 44c-1 4-4 6-8 6H40c-4 0-7-2-8-6z", "#c7b89a", { tone: "#a6957a", cross: true, inner: line("M30 54h40", 0.6) });
    s += solid("M26 40c4-8 12-12 24-12s20 4 24 12z", "#f6f1e4", { ox: 2, oy: 2, sw: 1.2 });
    for (let i = 0; i < 14; i++) s += `<ellipse cx="${32 + (i * 37) % 36}" cy="${33 + (i * 13) % 7}" rx="2.2" ry="1" transform="rotate(${(i * 47) % 180} ${32 + (i * 37) % 36} ${33 + (i * 13) % 7})" fill="#fff" stroke="${INK}" stroke-width=".5"/>`;
    return s;
  };
  M.kaese = () => {
    const d = "M14 66l52-30 22 14v16z";
    let s = solid("M14 66h74v16H14z", "#f0c64e", { tone: "#d5a52a", inner: [[30, 74, 3], [52, 76, 2.4], [72, 72, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c99520" stroke="${INK}" stroke-width=".6"/>`).join("") });
    s += solid(d, "#f7d66c", { ox: 3, oy: 3, inner: [[44, 56, 3.4], [64, 52, 2.6]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#d9ac36" stroke="${INK}" stroke-width=".6"/>`).join("") });
    return s;
  };
  M.paprika = () => {
    const d = "M30 36c6-6 16-6 20-2 4-4 14-4 20 2 8 10 6 30-2 42-6 8-12 10-18 6-6 4-12 2-18-6-8-12-10-32-2-42z";
    let s = solid(d, "#d8352a", { tone: "#ad2519", inner: line("M50 36c-3 16-3 34 0 50", 0.7) + line("M38 40c-4 12-2 28 4 40", 0.5) + line("M62 40c4 12 2 28-4 40", 0.5) });
    s += solid("M46 34c0-6 2-12 8-16l3 3c-4 3-6 8-6 13z", "#4f7f36", { ox: 1, oy: 1, sw: 1 });
    s += shine("M34 44c2-5 5-8 9-9-3 3-6 6-7 10z", 0.55);
    return s;
  };
  M.butter = () => {
    let s = solid("M18 54l18-14h46l-18 14z", "#fbe7a2", { ox: 2, oy: 2 });
    s += solid("M18 54h46v18H18z", "#f6d77a", { tone: "#ddb94e" });
    s += solid("M64 54l18-14v18l-18 14z", "#eccb62", { tone: "#cfa944", ox: 3, oy: 0 });
    s += `<path d="M18 54h46v8H18z" fill="#fff" opacity=".6"/>` + line("M18 62h46", 0.6);
    return s;
  };
  M.joghurt = () => {
    let s = solid("M28 34h44l-6 52c0 2-2 4-4 4H38c-2 0-4-2-4-4z", "#ffffff", { tone: "#e6e2da", inner: `<path d="M30 52h40l-2 16H32z" fill="#8bb6d6"/>` + line("M30 52h40M32 68h36", 0.6) });
    s += solid("M24 28h52v7H24z", "#d9d6cf", { ox: 0, oy: 2, sw: 1.2 });
    return s;
  };
  M.haehnchen = () => {
    let s = solid("M24 60c-4-16 10-30 28-30 14 0 24 10 22 22l12 8c4 2 4 8 0 10l-12-2c-6 10-20 14-32 10-10-2-16-8-18-18z", "#e2a465", { tone: "#c07e3e", cross: true });
    s += solid("M80 58l10-4c3 0 4 4 1 6-2 3-6 3-8 1z", "#f4e7cf", { ox: 1, oy: 1, sw: 1 });
    s += shine("M34 44c4-6 10-9 16-9-6 3-11 6-14 11z", 0.45);
    return s;
  };
  M.banane = () => {
    const d = "M18 30c4 26 22 44 52 44 8 0 14-2 18-6-2 10-14 16-28 16-28 0-46-22-48-52z";
    let s = solid(d, "#f2cf46", { tone: "#d9ae22", inner: line("M24 40c6 20 20 34 44 38", 0.6) });
    s += solid("M14 26l6-2 2 8-5 1z", "#6b5a2a", { ox: 1, oy: 1, sw: 1 });
    return s;
  };
  M.brokkoli = () => {
    let s = solid("M42 60h16l4 28h-24z", "#8fb46a", { tone: "#6f9550", ox: 4, oy: 1, inner: line("M48 62l-2 24M53 62l1 24", 0.5) });
    [[34, 48, 14], [66, 48, 14], [50, 38, 16], [42, 58, 11], [60, 58, 11]].forEach(([x, y, r]) => {
      s += solid(E(x, y, r, r * 0.9), "#4f8a3a", { tone: "#3a6e2c", ox: 4, oy: 4, sw: 1.2, inner: [0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${x - r * 0.5 + (k % 3) * r * 0.5}" cy="${y - r * 0.4 + Math.floor(k / 3) * r * 0.6}" r="${r * 0.22}" fill="none" stroke="${INK}" stroke-width=".45"/>`).join("") });
    });
    return s;
  };

  /* ---------------- Gefäße (Szene 400x300) ---------------- */
  function strokes(x0, x1, yTop, yBot, cx, n, bulge) {
    let s = "";
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, edge = Math.abs(t - 0.5) * 2; // 0 Mitte, 1 Rand
      if (edge < 0.18) continue;
      const len = (yBot - yTop) * (0.35 + edge * 0.65), y0 = yBot - len - (1 - edge) * 6;
      const bx = (x - cx) * bulge;
      s += `<path d="M${x} ${y0}C${x + bx} ${y0 + len * 0.4} ${x + bx} ${y0 + len * 0.8} ${x + bx * 0.6} ${yBot - (1 - edge) * 10}" fill="none" stroke="${INK}" stroke-width="${(0.5 + edge * 0.7).toFixed(2)}" stroke-linecap="round"/>`;
    }
    return s;
  }
  function topf(fill) {
    let s = solid("M70 170c0-14 260-14 260 0v58c0 34-56 52-130 52S70 262 70 228z", "#c97a48", { tone: "#a45a2e", ox: 70, oy: 10, cross: true, op: 0.7, gap: 3.4, hw: 1, sw: 2.4, inner: strokes(76, 324, 182, 276, 200, 34, 0.06) + `<path d="M96 196c26 8 70 12 104 12" stroke="#f6d2b0" stroke-width="6" fill="none" opacity=".75" stroke-linecap="round"/>` + line("M72 186c40 10 216 10 256 0", 1.2) });
    s += solid("M44 176c-16-2-18 22 2 22l26-2v-10z", "#a85f33", { ox: 3, oy: 3, sw: 1.8 }) + solid("M356 176c16-2 18 22-2 22l-26-2v-10z", "#a85f33", { ox: 3, oy: 3, sw: 1.8 });
    s += solid(E(200, 168, 134, 22), "#dc945f", { ox: 0, oy: -8, sw: 2.4, op: 0.6 });
    s += solid(E(200, 170, 118, 16), fill, { ox: 0, oy: -10, op: 0.6, sw: 1.6, inner: Array.from({ length: 26 }, (_, i) => `<circle cx="${100 + (i * 73) % 200}" cy="${162 + (i * 29) % 16}" r="1.3" fill="${INK}" opacity=".35"/>`).join("") });
    return s;
  }
  function pfanne(fill) {
    let s = solid("M296 196l84-24c6-2 10 8 4 12l-82 30z", "#3d3430", { ox: 2, oy: 3, sw: 1.8 });
    s += solid("M40 196c0-20 300-20 300 0 0 34-64 60-150 60S40 230 40 196z", "#4a413b", { tone: "#2f2925", ox: 60, oy: 8, cross: true, sw: 2.4, hw: 1, gap: 3.4, inner: strokes(44, 336, 204, 254, 190, 40, 0.05) });
    s += solid(E(190, 196, 146, 24), "#5b514a", { ox: 0, oy: -4, sw: 2 });
    s += solid(E(190, 198, 128, 18), fill, { ox: 0, oy: -6, op: 0.4, sw: 1.3 });
    return s;
  }
  function schuessel(fill) {
    let s = solid("M72 178h256c0 52-56 92-128 92S72 230 72 178z", "#f4efe4", { tone: "#ddd3c1", ox: 60, oy: 8, cross: true, sw: 2.4, hw: 1, gap: 3.4, inner: strokes(76, 324, 186, 268, 200, 34, 0.05) + `<path d="M88 200c40 8 180 8 224 0" stroke="#007cb0" stroke-width="6" fill="none" opacity=".85"/><path d="M96 214c40 6 170 6 208 0" stroke="#007cb0" stroke-width="2" fill="none" opacity=".7"/>` });
    s += solid(E(200, 178, 128, 20), fill, { ox: 0, oy: -6, op: 0.4, sw: 2 });
    return s;
  }
  const VESSEL = { topf, pfanne, schuessel };

  // Szene: Gefäß + fliegende Zutaten + Körner
  function scene(o) {
    const W = 400, H = 300, items = o.items || [];
    const slots = [[78, 96, -16, 1.12], [162, 62, 8, 1.02], [248, 70, -10, 1.08], [326, 100, 14, 1.02], [140, 142, 24, 0.86], [262, 140, -20, 0.86], [202, 112, 2, 0.8]];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${o.bg || "#faf5ea"}"/>`;
    s += `<ellipse cx="200" cy="284" rx="150" ry="10" fill="#2b211a" opacity=".08"/>`;
    s += VESSEL[o.vessel || "topf"](o.fill || "#e0a24a");
    items.slice(0, slots.length).forEach((k, i) => {
      const [x, y, r, sc] = slots[i]; const f = M[k]; if (!f) return;
      s += `<g transform="translate(${x - 50 * sc * 1.1} ${y - 50 * sc * 1.1}) scale(${sc * 1.1}) rotate(${r} 50 50)">${f()}</g>`;
    });
    // Pfefferkörner und Kräuterstücke
    const dots = [[112, 160], [290, 158], [186, 150], [222, 156], [96, 150], [312, 150], [206, 40], [118, 40], [290, 36]];
    dots.forEach(([x, y], i) => { s += i % 2 ? `<circle cx="${x}" cy="${y}" r="2.6" fill="#3a2a1f"/>` : `<path d="M${x} ${y}q4 -5 9 -2q-4 5 -9 2z" fill="#5f8a56" stroke="${INK}" stroke-width=".5"/>`; });
    return s + "</svg>";
  }
  function iconSvg(k, bg) {
    const f = M[k]; if (!f) return "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 4 92 92">${bg ? `<rect x="4" y="4" width="92" height="92" fill="${bg}"/>` : ""}${f()}</svg>`;
  }
  G.WART = { M, scene, iconSvg, VESSEL };
})(typeof window !== "undefined" ? window : globalThis);
/* Waschtl's Schmankerl – Teil 2: weitere Motive, Gefäße mit Inhalt, Gerichte, Rezept-Zuordnung. Baut auf art.js (WART) auf. */
(function (G) {
  const W = G.WART, M = W.M, INK = "#2b211a";
  let N = 0; const uid = () => "b" + (N++).toString(36);
  const E = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  const hatch = (id, ang, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><path d="M0 0V${gap}" stroke="${INK}" stroke-width="${w}"/></pattern>`;
  function solid(d, fill, o = {}) {
    const u = uid(), ox = o.ox ?? 7, oy = o.oy ?? 6, sw = o.sw ?? 1.6, op = o.op ?? 0.78, ang = o.ang ?? 38, gap = o.gap ?? 2.3, hw = o.hw ?? 0.8;
    let defs = hatch(u + "h", ang, gap, hw) + `<mask id="${u}m" maskUnits="userSpaceOnUse" x="-60" y="-60" width="560" height="460"><path d="${d}" fill="#fff"/><path d="${d}" transform="translate(${-ox} ${-oy})" fill="#000"/></mask>`;
    if (o.cross) defs += hatch(u + "x", ang + 80, gap + 0.3, hw * 0.8) + `<mask id="${u}n" maskUnits="userSpaceOnUse" x="-60" y="-60" width="560" height="460"><path d="${d}" fill="#fff"/><path d="${d}" transform="translate(${-ox * 1.7} ${-oy * 1.7})" fill="#000"/></mask>`;
    if (o.inner) defs += `<clipPath id="${u}c"><path d="${d}"/></clipPath>`;
    let s = `<defs>${defs}</defs><path d="${d}" fill="${fill}"/>`;
    if (o.tone) s += `<path d="${d}" fill="${o.tone}" mask="url(#${u}m)"/>`;
    if (!o.flat) s += `<path d="${d}" fill="url(#${u}h)" mask="url(#${u}m)" opacity="${op}"/>`;
    if (o.cross) s += `<path d="${d}" fill="url(#${u}x)" mask="url(#${u}n)" opacity="${op}"/>`;
    if (o.inner) s += `<g clip-path="url(#${u}c)">${o.inner}</g>`;
    if (o.shine) s += o.shine;
    if (sw) s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return s;
  }
  const line = (d, w = 0.8, c = INK, ex = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex}/>`;
  const shine = (d, op = 0.6) => `<path d="${d}" fill="#fff" opacity="${op}"/>`;
  const rnd = (seed) => { let x = seed || 1; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

  /* ---------- weitere Motive (100x100) ---------- */
  const fruit = (c, t, sh = "M14 52c4-14 20-24 36-24s32 10 36 24c-4 14-20 22-36 22S18 66 14 52z") => () => solid(sh, c, { tone: t, inner: [30, 42, 54, 66].map((x) => `<circle cx="${x}" cy="${46 + (x % 7)}" r=".6" fill="${INK}"/>`).join("") }) + shine("M28 44c6-6 14-9 22-9-8 3-15 6-20 11z", 0.5);
  M.limette = fruit("#8fbf3f", "#6f9a2a");
  M.orange = () => solid(E(50, 54, 28, 28), "#f08a24", { tone: "#cf6c12", cross: true, inner: Array.from({ length: 14 }, (_, i) => `<circle cx="${34 + (i * 23) % 34}" cy="${36 + (i * 17) % 36}" r=".7" fill="${INK}" opacity=".6"/>`).join("") }) + solid("M48 26c2-4 6-6 10-6-2 4-6 6-10 6z", "#4f8a3a", { ox: 1, oy: 1, sw: 1 }) + shine("M32 46c2-8 8-14 14-15-5 4-9 9-11 16z", 0.55);
  M.beeren = () => {
    let s = "";
    [[34, 60, 13, "#2f3f7a", "#1f2b58"], [60, 56, 15, "#c8273d", "#9c1b2c"], [48, 40, 12, "#3a4a8a", "#24315f"], [70, 74, 11, "#c8273d", "#9c1b2c"]].forEach(([x, y, r, c, t]) => {
      s += solid(E(x, y, r, r), c, { tone: t, ox: 4, oy: 4, sw: 1.3 }) + `<path d="M${x - 2} ${y - r + 3}l2 -3 2 3" fill="none" stroke="${INK}" stroke-width=".8"/>` + shine(E(x - r * 0.35, y - r * 0.35, r * 0.18, r * 0.12), 0.7);
    });
    return s;
  };
  M.erdbeere = () => solid("M50 86c-16-8-28-26-26-42 2-10 12-14 26-12 14-2 24 2 26 12 2 16-10 34-26 42z", "#d8303a", { tone: "#ac1f2a", inner: Array.from({ length: 18 }, (_, i) => `<ellipse cx="${32 + (i * 29) % 38}" cy="${42 + (i * 13) % 34}" rx="1.1" ry="1.6" fill="#f6d36a" stroke="${INK}" stroke-width=".3"/>`).join("") }) + solid("M50 30l-10-8 6 10-12 0 12 4-6 6 10-4 10 4-6-6 12-4-12 0 6-10z", "#4f8a3a", { ox: 1, oy: 1, sw: 1 });
  M.blatt = () => solid("M50 88C20 80 14 46 26 26c8 4 16 4 24-2 8 6 16 6 24 2 12 20 6 54-24 62z", "#7db457", { tone: "#5d9440", inner: line("M50 88V30", 1) + [40, 52, 64, 76].map((y) => line(`M50 ${y}l-14-8M50 ${y}l14-8`, 0.5)).join("") + line("M24 40c6 0 10-4 12-8M76 40c-6 0-10-4-12-8", 0.6) });
  M.gurke = () => `<g transform="rotate(-30 50 50)">` + solid("M14 50c0-8 6-12 14-12h44c8 0 14 4 14 12s-6 12-14 12H28c-8 0-14-4-14-12z", "#4f8a3a", { tone: "#356a28", inner: [24, 36, 48, 60, 72].map((x) => `<circle cx="${x}" cy="${46 + (x % 5)}" r="1" fill="#cfe3a8"/>`).join("") + line("M22 44h56", 1.2, "#9cc46e", ' opacity=".7"') }) + "</g>";
  M.zucchini = () => `<g transform="rotate(-24 50 50)">` + solid("M12 52c0-6 4-10 12-10h48c10 0 16 4 16 10s-6 10-16 10H24c-8 0-12-4-12-10z", "#3f7a33", { tone: "#2c5c24", inner: [22, 32, 42, 52, 62, 72].map((x) => line(`M${x} 44v16`, 1.1, "#8fbf5a", ' opacity=".7"')).join("") }) + solid("M84 48h6v8h-6z", "#7a8a3a", { ox: 1, oy: 1, sw: 1 }) + "</g>";
  M.kraeuter = () => {
    let s = "";
    [[-20, 40], [0, 50], [18, 60]].forEach(([r, x]) => {
      s += `<g transform="rotate(${r} 50 90)">` + line(`M${x} 90C${x} 70 ${x + 2} 50 ${x} 30`, 1.2, "#4f7a3a");
      for (let i = 0; i < 4; i++) { const y = 36 + i * 12; s += solid(`M${x} ${y}c-10-2-14-8-12-14 6 0 12 6 12 14z`, "#5d9a45", { ox: 2, oy: 1, sw: 0.8 }) + solid(`M${x} ${y + 4}c10-2 14-8 12-14-6 0-12 6-12 14z`, "#4f8a3a", { ox: 2, oy: 1, sw: 0.8 }); }
      s += "</g>";
    });
    return s;
  };
  M.ingwer = () => solid("M18 60c-4-10 6-16 14-12 2-8 12-12 18-6 6-6 18-4 20 4 10-2 16 8 10 16-6 6-14 4-18 0-6 6-16 6-20 0-8 6-20 6-24-2z", "#d7b27a", { tone: "#b48f55", cross: true, inner: [30, 46, 62].map((x) => line(`M${x} 52c2 4 2 8 0 12`, 0.6)).join("") });
  M.chili = () => solid("M24 28c10 4 18 16 24 30 6 14 16 22 30 26-16 6-34-2-44-18-8-12-14-26-10-38z", "#d22a1e", { tone: "#a51a12", inner: line("M30 34c6 10 12 22 22 34", 0.6) }) + solid("M18 22c4-2 8 0 8 6l-4 2c-2-2-4-4-4-8z", "#4f7f36", { ox: 1, oy: 1, sw: 1 }) + shine("M30 36c4 6 8 12 12 20", 0.4);
  M.mais = () => `<g transform="rotate(-28 50 50)">` + solid("M38 20c8-6 16-6 24 0 4 22 4 46-12 70-16-24-16-48-12-70z", "#f2c53a", { tone: "#d6a51e", inner: Array.from({ length: 40 }, (_, i) => `<rect x="${40 + (i % 5) * 4}" y="${22 + Math.floor(i / 5) * 8}" width="3.4" height="6.4" rx="1.4" fill="#f7d65a" stroke="${INK}" stroke-width=".4"/>`).join("") }) + solid("M50 90C34 70 26 46 30 22c-6 18-6 40 8 62zM50 90C66 70 74 46 70 22c6 18 6 40-8 62z", "#8fb45a", { ox: 2, oy: 1, sw: 1 }) + "</g>";
  M.avocado = () => solid("M50 14c14 0 22 22 26 40 4 18-8 32-26 32S20 72 24 54c4-18 12-40 26-40z", "#4f6b2a", { ox: 5, oy: 4, inner: "" }) + solid("M50 22c10 0 16 18 19 33 3 14-6 24-19 24S28 69 31 55c3-15 9-33 19-33z", "#cfe08a", { tone: "#b3c76a", ox: 4, oy: 3, sw: 1.2 }) + solid(E(50, 58, 10, 11), "#8a5a32", { tone: "#6a4222", ox: 3, oy: 3, sw: 1.2 }) + shine(E(46, 54, 3, 2), 0.6);
  M.zwetschge = () => solid("M50 18c18 0 28 18 28 34 0 18-12 32-28 32S22 70 22 52c0-16 10-34 28-34z", "#4a2f6a", { tone: "#33204c", inner: line("M50 20c-6 18-6 40 0 62", 0.9) + `<path d="M30 40c6-8 14-12 20-12" stroke="#a89cc8" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>` }) + line("M50 18c0-6 2-10 6-12", 1.6, "#5b3d22");
  M.kokos = () => solid(E(50, 54, 30, 28), "#7a5232", { tone: "#5a3a20", cross: true, inner: Array.from({ length: 30 }, (_, i) => line(`M${24 + (i * 13) % 52} ${30 + (i * 7) % 46}l3 1`, 0.6)).join("") }) + [[42, 40], [52, 38], [47, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${INK}"/>`).join("");
  M.suesskartoffel = () => solid("M14 56c0-14 16-22 36-22 22 0 36 8 36 20s-14 20-34 20c-22 0-38-6-38-18z", "#c4643a", { tone: "#9c4a26", cross: true, inner: [30, 48, 66].map((x) => line(`M${x} 44c-2 6-2 14 0 22`, 0.5)).join("") });
  M.fleisch = () => solid("M16 50c0-16 18-26 38-24 20 2 32 14 30 28-2 16-20 24-38 22-18-2-30-10-30-26z", "#b8443a", { tone: "#8e2c24", cross: true, inner: `<path d="M24 48c10-10 30-14 46-6" stroke="#f4e1d2" stroke-width="4" fill="none" opacity=".85" stroke-linecap="round"/><path d="M30 62c10 4 24 4 36-2" stroke="#f4e1d2" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/>` }) + line("M16 50c0-16 18-26 38-24 20 2 32 14 30 28", 3, "#f6ead8", ' opacity=".9"');
  M.wurst = () => `<g transform="rotate(-20 50 50)">` + solid("M18 44c0-6 4-10 10-10h44c6 0 10 4 10 10v12c0 6-4 10-10 10H28c-6 0-10-4-10-10z", "#b4413a", { tone: "#8c2d27", inner: Array.from({ length: 16 }, (_, i) => `<circle cx="${24 + (i * 19) % 54}" cy="${40 + (i * 11) % 22}" r="1.6" fill="#f2d9c8"/>`).join("") }) + solid(E(82, 50, 5, 16), "#d9786a", { ox: 1, oy: 1, sw: 1.2, inner: Array.from({ length: 6 }, (_, i) => `<circle cx="${80 + (i % 2) * 3}" cy="${40 + i * 4}" r="1.2" fill="#f2d9c8"/>`).join("") }) + "</g>";
  M.mehl = () => solid("M28 30c4-4 40-4 44 0l6 50c0 6-4 10-10 10H32c-6 0-10-4-10-10z", "#efe4cf", { tone: "#d5c5a6", cross: true, inner: `<rect x="30" y="50" width="40" height="18" fill="#1a3a2a"/><text x="50" y="63" font-size="8" text-anchor="middle" fill="#e9c46a" font-family="Georgia,serif" font-weight="700">MEHL</text>` + line("M34 30c2 6 2 12 0 18M66 30c-2 6-2 12 0 18", 0.5) }) + solid("M28 30c6-8 38-8 44 0-8 4-36 4-44 0z", "#f7efe0", { ox: 1, oy: 2, sw: 1.2 }) + `<g transform="translate(58 70) scale(.18)"><circle cx="50" cy="50" r="44" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M50 20v60M38 34l12 10 12-10M38 50l12 10 12-10" fill="none" stroke="${INK}" stroke-width="6"/><path d="M20 80L80 20" stroke="#c8372d" stroke-width="9"/></g>`;
  M.zucker = () => { let s = ""; [[30, 52], [52, 46], [44, 66], [66, 62]].forEach(([x, y]) => { s += solid(`M${x - 10} ${y - 4}l10-6 10 6v12l-10 6-10-6z`, "#ffffff", { tone: "#e8e4dc", ox: 3, oy: 2, sw: 1.2 }) + line(`M${x - 10} ${y - 4}l10 6 10-6M${x} ${y + 2}v12`, 0.7); }); return s; };
  M.oel = () => solid("M42 18h16v10c8 6 12 14 12 24v32c0 4-2 6-6 6H36c-4 0-6-2-6-6V52c0-10 4-18 12-24z", "#c9b23a", { tone: "#a28d1e", inner: `<path d="M30 58h40v18H30z" fill="#f6eed2"/>` + `<path d="M44 66c2-6 10-6 12 0-2 4-10 4-12 0z" fill="#6f8a2f"/>` + line("M30 58h40M30 76h40", 0.6) }) + solid("M42 12h16v7H42z", "#2b2a26", { ox: 0, oy: 2, sw: 1 }) + shine("M36 50c0-6 2-12 6-16v40c-4-6-6-14-6-24z", 0.35);
  M.sauce = () => solid("M32 30h36v8c6 4 8 10 8 18v26c0 6-4 10-10 10H34c-6 0-10-4-10-10V56c0-8 2-14 8-18z", "#c23b2a", { tone: "#962a1d", inner: `<path d="M24 58h52v18H24z" fill="#f4ead6"/>` + `<circle cx="50" cy="67" r="6" fill="#d9432f" stroke="${INK}" stroke-width=".6"/>` + line("M24 58h52M24 76h52", 0.6) }) + solid("M30 22h40v9H30z", "#c9a24a", { ox: 0, oy: 2, sw: 1.2, inner: [34, 42, 50, 58, 66].map((x) => line(`M${x} 22v9`, 0.5)).join("") });
  M.gewuerz = () => solid("M34 34h32v48c0 4-2 6-6 6H40c-4 0-6-2-6-6z", "#e9e2d2", { tone: "#cbc1ac", inner: `<path d="M34 54h32v22H34z" fill="#b23a2a" opacity=".9"/>` + Array.from({ length: 20 }, (_, i) => `<circle cx="${37 + (i * 7) % 26}" cy="${56 + (i * 5) % 18}" r=".8" fill="#5a1a10"/>`).join("") }) + solid("M32 22h36v13H32z", "#3b3a36", { ox: 0, oy: 3, sw: 1.2, inner: [36, 42, 48, 54, 60, 66].map((x) => `<circle cx="${x}" cy="26" r="1" fill="#8a887f"/>`).join("") });
  M.dose = () => solid("M26 30c0-6 48-6 48 0v50c0 6-48 6-48 0z", "#b9c1c6", { tone: "#8e989e", cross: true, inner: `<path d="M26 44c8 4 40 4 48 0v26c-8 4-40 4-48 0z" fill="#c23b2a"/><path d="M38 52c4-4 20-4 24 0-4 8-20 8-24 0z" fill="#e9c46a"/>` + line("M26 44c8 4 40 4 48 0M26 70c8 4 40 4 48 0", 0.6) }) + solid(E(50, 30, 24, 6), "#d6dcdf", { ox: 0, oy: -2, sw: 1.2, inner: line(E(50, 30, 18, 4), 0.5) });
  M.nuss = () => solid(E(50, 54, 26, 30), "#a6784a", { tone: "#7e5532", cross: true, inner: line("M50 24c-6 10-6 50 0 60", 1.1) + [30, 40, 60, 70].map((x) => line(`M${x} 32c-${x < 50 ? 4 : -4} 12-${x < 50 ? 4 : -4} 32 0 44`, 0.6)).join("") + line("M28 44c6 2 10 6 12 12M72 44c-6 2-10 6-12 12", 0.6) }) + shine("M34 40c2-6 6-10 10-12-3 4-6 8-8 14z", 0.4);
  M.erdnuss = () => solid("M30 30c8-8 20-6 22 4 2 6 10 8 16 6 10-2 18 8 12 18-6 10-20 10-26 2-4-6-12-6-18-4-10 4-18-4-14-14 2-4 4-8 8-12z", "#d8b27a", { tone: "#b48c52", cross: true, inner: Array.from({ length: 16 }, (_, i) => `<circle cx="${28 + (i * 17) % 50}" cy="${34 + (i * 11) % 30}" r=".9" fill="${INK}" opacity=".5"/>`).join("") });
  M.schoko = () => `<g transform="rotate(-18 50 50)">` + solid("M18 34h64v36H18z", "#5a3420", { tone: "#3f2213", inner: [18, 34, 50, 66].map((x) => [34, 52].map((y) => `<rect x="${x + 2}" y="${y + 2}" width="12" height="14" rx="1.5" fill="#6d4128" stroke="${INK}" stroke-width=".6"/>`).join("")).join("") }) + solid("M18 34h40v36H18z", "#1a3a2a", { ox: 0, oy: 3, sw: 1.2, flat: true, inner: `<text x="38" y="56" font-size="8" text-anchor="middle" fill="#e9c46a" font-family="Georgia,serif" font-weight="700">KAKAO</text>` }) + "</g>";
  M.popcorn = () => { let s = solid("M26 40h48l-6 46H32z", "#ffffff", { tone: "#e8e2d8", inner: [30, 40, 50, 60, 70].map((x, i) => `<path d="M${x} 40l${i < 2 ? 1 : i > 2 ? -1 : 0} 46" stroke="#c8372d" stroke-width="5"/>`).join("") }); [[34, 34], [46, 28], [58, 30], [68, 36], [40, 40], [54, 40], [62, 42]].forEach(([x, y], i) => { s += solid(`M${x - 6} ${y}c-2-6 4-10 8-6 2-4 8-2 8 2 4 2 2 8-2 8-2 4-8 4-10 0-4 0-6-2-4-4z`, i % 3 ? "#fbf4dc" : "#f3dc8c", { ox: 2, oy: 2, sw: 0.9 }); }); return s; };
  M.honig = () => solid("M28 40c0-6 44-6 44 0v40c0 6-4 10-10 10H38c-6 0-10-4-10-10z", "#e3a41f", { tone: "#c0820f", inner: `<path d="M28 54h44v18H28z" fill="#f4ead6"/><path d="M44 63l6-4 6 4v6l-6 4-6-4z" fill="#e3a41f" stroke="${INK}" stroke-width=".6"/>` }) + solid("M26 28h48v12H26z", "#7a5a32", { ox: 0, oy: 3, sw: 1.2, inner: [30, 38, 46, 54, 62, 70].map((x) => line(`M${x} 28v12`, 0.5)).join("") }) + shine("M32 44c0 8 0 16 2 22", 0.0);
  M.klopapier = () => solid("M24 36c0-8 52-8 52 0v40c0 8-52 8-52 0z", "#ffffff", { tone: "#e6e2da", cross: true, inner: [34, 46, 58, 70].map((x) => line(`M${x} 32v48`, 0.4, INK, ' stroke-dasharray="2 2"')).join("") }) + solid(E(50, 36, 26, 7), "#f4f2ec", { ox: 0, oy: -2, sw: 1.2 }) + solid(E(50, 36, 8, 2.4), "#c9b48c", { ox: 0, oy: 0, sw: 0.8 });
  M.tube = () => `<g transform="rotate(-24 50 50)">` + solid("M30 20h40l-4 56H34z", "#f2f2ee", { tone: "#d6d4cc", inner: `<path d="M32 38h36l-1 20H33z" fill="#007cb0"/>` }) + solid("M30 16h40v6H30z", "#d6d4cc", { ox: 0, oy: 1, sw: 1 }) + solid("M42 76h16v10H42z", "#e9c46a", { ox: 0, oy: 2, sw: 1.2 }) + "</g>";
  M.flasche = () => solid("M42 14h16v14c8 6 12 12 12 22v36c0 4-2 6-6 6H36c-4 0-6-2-6-6V50c0-10 4-16 12-22z", "#8fc4d8", { tone: "#64a2bb", inner: `<path d="M30 56h40v16H30z" fill="#f4ead6"/>` + line("M30 56h40M30 72h40", 0.6) }) + solid("M40 8h20v8H40z", "#1a3a2a", { ox: 0, oy: 2, sw: 1.2 }) + shine("M36 50c0-6 2-12 6-16v44c-4-8-6-18-6-28z", 0.45);
  M.windel = () => solid("M14 36c12 6 60 6 72 0 0 26-10 50-36 50S14 62 14 36z", "#ffffff", { tone: "#e6e2da", cross: true, inner: `<path d="M18 46c14 6 50 6 64 0" stroke="#8fc4d8" stroke-width="4" fill="none"/>` + `<circle cx="34" cy="62" r="4" fill="#e9c46a" stroke="${INK}" stroke-width=".6"/><circle cx="66" cy="62" r="4" fill="#e9c46a" stroke="${INK}" stroke-width=".6"/>` }) + solid("M8 30h14v10H8zM78 30h14v10H78z", "#8fc4d8", { ox: 1, oy: 1, sw: 1 });
  M.tasche = () => solid("M24 36h52l-4 52H28z", "#c9a06a", { tone: "#a77f47", cross: true, inner: line("M30 40l-2 46M70 40l2 46", 0.5) + line("M24 36l8-8h36l8 8", 0.8) }) + line("M38 36c0-10 4-16 12-16s12 6 12 16", 2.2) + [[44, 18, "#4f8a3a"], [56, 22, "#d8402f"]].map(([x, y, c]) => solid(E(x, y + 10, 7, 7), c, { ox: 2, oy: 2, sw: 1 })).join("");
  M.parmesan = () => solid("M14 70l40-40 34 22-4 20z", "#f3dc8c", { tone: "#d8bb5a", cross: true, inner: Array.from({ length: 12 }, (_, i) => `<circle cx="${30 + (i * 17) % 50}" cy="${48 + (i * 7) % 20}" r=".9" fill="${INK}" opacity=".4"/>`).join("") }) + solid("M14 70h70v8H14z", "#c9a24a", { ox: 0, oy: 2, sw: 1.2 });
  M.schinken = () => solid("M14 52c4-16 30-24 52-18 16 4 22 16 16 26-8 12-30 16-48 10-14-4-22-10-20-18z", "#e39a8e", { tone: "#c47466", inner: `<path d="M22 50c10-10 32-14 48-6" stroke="#fbe9e2" stroke-width="3" fill="none"/>` });
  M.hefe = () => solid("M22 40h56v34H22z", "#e9d9b0", { tone: "#cbb985", inner: `<text x="50" y="62" font-size="9" text-anchor="middle" fill="${INK}" font-family="Georgia,serif" font-weight="700">HEFE</text>` });

  /* ---------- Gefäße mit Innenfläche ---------- */
  const strokes = (x0, x1, yTop, yBot, cx, n, bulge) => { let s = ""; for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, edge = Math.abs(t - 0.5) * 2; if (edge < 0.18) continue; const len = (yBot - yTop) * (0.35 + edge * 0.65), y0 = yBot - len - (1 - edge) * 6, bx = (x - cx) * bulge; s += `<path d="M${x} ${y0}C${x + bx} ${y0 + len * 0.4} ${x + bx} ${y0 + len * 0.8} ${x + bx * 0.6} ${yBot - (1 - edge) * 10}" fill="none" stroke="${INK}" stroke-width="${(0.5 + edge * 0.7).toFixed(2)}" stroke-linecap="round"/>`; } return s; };
  // Jedes Gefäß: back (hinter dem Inhalt), front (vor dem Inhalt), Innenfläche {cx,cy,rx,ry}, deep = Inhalt wird beschnitten
  const V = {
    topf: () => ({ a: { cx: 200, cy: 170, rx: 118, ry: 16 }, deep: true,
      back: solid("M70 170c0-14 260-14 260 0v58c0 34-56 52-130 52S70 262 70 228z", "#c97a48", { tone: "#a45a2e", ox: 70, oy: 10, cross: true, op: 0.7, gap: 3.4, hw: 1, sw: 2.4, inner: strokes(76, 324, 182, 276, 200, 34, 0.06) + `<path d="M96 196c26 8 70 12 104 12" stroke="#f6d2b0" stroke-width="6" fill="none" opacity=".75" stroke-linecap="round"/>` + line("M72 186c40 10 216 10 256 0", 1.2) }) + solid("M44 176c-16-2-18 22 2 22l26-2v-10z", "#a85f33", { ox: 3, oy: 3, sw: 1.8 }) + solid("M356 176c16-2 18 22-2 22l-26-2v-10z", "#a85f33", { ox: 3, oy: 3, sw: 1.8 }) + solid(E(200, 168, 134, 22), "#dc945f", { ox: 0, oy: -8, sw: 2.4, op: 0.6 }) + `<path d="${E(200, 170, 118, 16)}" fill="#7a3f20" stroke="${INK}" stroke-width="1.4"/>`,
      front: `<path d="M66 168a134 22 0 0 0 268 0h-16a118 16 0 0 1 -236 0z" fill="#dc945f" stroke="${INK}" stroke-width="2"/>` }),
    pfanne: () => ({ a: { cx: 190, cy: 198, rx: 128, ry: 18 }, deep: true,
      back: solid("M296 196l84-24c6-2 10 8 4 12l-82 30z", "#3d3430", { ox: 2, oy: 3, sw: 1.8 }) + solid("M40 196c0-20 300-20 300 0 0 34-64 60-150 60S40 230 40 196z", "#4a413b", { tone: "#2f2925", ox: 60, oy: 8, cross: true, sw: 2.4, hw: 1, gap: 3.4, inner: strokes(44, 336, 204, 254, 190, 40, 0.05) }) + solid(E(190, 196, 146, 24), "#5b514a", { ox: 0, oy: -4, sw: 2 }) + `<path d="${E(190, 198, 128, 18)}" fill="#2f2925" stroke="${INK}" stroke-width="1.3"/>`,
      front: `<path d="M44 196a146 24 0 0 0 292 0h-18a128 18 0 0 1 -256 2z" fill="#5b514a" stroke="${INK}" stroke-width="2"/>` }),
    schuessel: () => ({ a: { cx: 200, cy: 178, rx: 128, ry: 20 }, deep: true,
      back: solid("M72 178h256c0 52-56 92-128 92S72 230 72 178z", "#f4efe4", { tone: "#ddd3c1", ox: 60, oy: 8, cross: true, sw: 2.4, hw: 1, gap: 3.4, inner: strokes(76, 324, 186, 268, 200, 34, 0.05) + `<path d="M88 200c40 8 180 8 224 0" stroke="#007cb0" stroke-width="6" fill="none" opacity=".85"/><path d="M96 214c40 6 170 6 208 0" stroke="#007cb0" stroke-width="2" fill="none" opacity=".7"/>` }) + `<path d="${E(200, 178, 128, 20)}" fill="#e8e0cf" stroke="${INK}" stroke-width="2"/>`,
      front: `<path d="M72 178a128 20 0 0 0 256 0" fill="none" stroke="${INK}" stroke-width="2.4"/>` }),
    teller: () => ({ a: { cx: 200, cy: 212, rx: 112, ry: 28 }, deep: false,
      back: solid(E(200, 218, 160, 44), "#f6f2ea", { tone: "#ddd5c4", ox: 0, oy: -10, cross: true, sw: 2.2 }) + `<path d="${E(200, 214, 150, 38)}" fill="none" stroke="#007cb0" stroke-width="3"/>` + solid(E(200, 212, 112, 28), "#fbf8f2", { ox: 0, oy: 6, sw: 1.2, op: 0.4 }), front: "" }),
    blech: () => ({ a: { cx: 200, cy: 214, rx: 130, ry: 30 }, deep: false,
      back: solid("M48 256L84 168h232l36 88z", "#55504a", { tone: "#3b3732", ox: 30, oy: 0, cross: true, sw: 2.2 }) + solid("M62 248L92 176h216l30 72z", "#6c665e", { ox: 0, oy: -6, sw: 1.4, op: 0.5 }) + solid("M48 256h304v8H48z", "#3b3732", { ox: 0, oy: 3, sw: 2 }), front: "" }),
    brett: () => ({ a: { cx: 186, cy: 212, rx: 120, ry: 30 }, deep: false,
      back: solid("M332 200c26-4 44 2 46 10s-14 14-40 12z", "#b9874f", { ox: 2, oy: 2, sw: 1.8 }) + `<circle cx="362" cy="210" r="4" fill="#faf5ea" stroke="${INK}" stroke-width="1.2"/>` + solid("M36 214c0-30 300-30 300 0v12c0 30-300 30-300 0z", "#a8743f", { tone: "#86592c", ox: 0, oy: -8, cross: true, sw: 2.2 }) + solid(E(186, 214, 150, 30), "#c99460", { ox: 0, oy: -6, sw: 1.8, inner: Array.from({ length: 9 }, (_, i) => line(`M${50 + i * 4} ${200 + i * 3}c60 -6 200 -6 270 0`, 0.5, INK, ' opacity=".5"')).join("") }), front: "" }),
    form: () => ({ a: { cx: 200, cy: 206, rx: 120, ry: 26 }, deep: false,
      back: solid(E(200, 222, 156, 40), "#f6f2ea", { tone: "#ddd5c4", ox: 0, oy: -10, sw: 2.2 }) + `<path d="${E(200, 218, 146, 34)}" fill="none" stroke="#007cb0" stroke-width="3"/>`, front: "" }),
  };

  /* ---------- Gerichte (Inhalt) ---------- */
  const R = (seed) => rnd(seed);
  const surface = (a, c, t, dots = "#2b211a") => solid(E(a.cx, a.cy, a.rx, a.ry), c, { tone: t, ox: 0, oy: -6, op: 0.45, sw: 0, inner: Array.from({ length: 40 }, (_, i) => `<circle cx="${a.cx - a.rx + ((i * 73) % (a.rx * 2))}" cy="${a.cy - a.ry + ((i * 29) % (a.ry * 2))}" r="1.2" fill="${dots}" opacity=".35"/>`).join("") });
  const sprinkle = (a, col, n, seed, r = 2.2) => { const q = R(seed); let s = ""; for (let i = 0; i < n; i++) { const t = q() * Math.PI * 2, d = Math.sqrt(q()); s += `<path d="M${a.cx + Math.cos(t) * d * a.rx * 0.85} ${a.cy + Math.sin(t) * d * a.ry * 0.8 - 2}q${r * 1.6} ${-r * 2} ${r * 3.4} ${-r * 0.6}q${-r * 1.6} ${r * 2} ${-r * 3.4} ${r * 0.6}z" fill="${col}" stroke="${INK}" stroke-width=".4"/>`; } return s; };
  const chunks = (a, col, tone, n, seed, sz = 13, ell = false) => { const q = R(seed); let s = ""; const pts = []; for (let i = 0; i < n; i++) { const t = q() * Math.PI * 2, d = Math.sqrt(q()) * 0.8; pts.push([a.cx + Math.cos(t) * d * a.rx, a.cy + Math.sin(t) * d * a.ry - 3, sz * (0.7 + q() * 0.5), q()]); } pts.sort((x, y) => x[1] - y[1]).forEach(([x, y, z, r]) => { s += ell ? solid(E(x, y - z * 0.3, z, z * 0.62), col, { tone, ox: z * 0.3, oy: z * 0.25, sw: 1.1, gap: 2.6 }) : solid(`M${x - z} ${y}l${z * 0.3} ${-z * 0.7} ${z * 1.2} ${-z * 0.2} ${z * 0.6} ${z * 0.7} ${-z * 0.4} ${z * 0.6} ${-z * 1.1} ${z * 0.1}z`, col, { tone, ox: z * 0.3, oy: z * 0.3, sw: 1.1, gap: 2.6 }); }); return s; };
  const balls = (a, col, tone, n, seed, r = 16, lift = 0) => { const q = R(seed); const pts = []; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + q(), d = i === 0 ? 0 : 0.55 + q() * 0.2; pts.push([a.cx + Math.cos(t) * d * a.rx, a.cy + Math.sin(t) * d * a.ry - lift]); } return pts.sort((x, y) => x[1] - y[1]).map(([x, y]) => solid(E(x, y - r * 0.55, r, r * 0.8), col, { tone, ox: r * 0.35, oy: r * 0.3, sw: 1.3, gap: 2.6, cross: true }) + shine(E(x - r * 0.35, y - r * 0.85, r * 0.25, r * 0.15), 0.45)).join(""); };
  const disc = (x, y, rx, ry, h, top, side, o = {}) => solid(`M${x - rx} ${y}v${h}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-h}z`, side, { ox: rx * 0.5, oy: 0, sw: 1.4, gap: 2.6 }) + solid(E(x, y, rx, ry), top, Object.assign({ ox: 0, oy: -ry * 0.5, sw: 1.4, op: 0.4, gap: 2.6 }, o));
  function noodles(a, col, n, seed, heap = 34) {
    const q = R(seed); let s = "";
    for (let i = 0; i < n; i++) {
      const x0 = a.cx - a.rx * 0.8 + q() * a.rx * 1.6, y0 = a.cy - q() * heap * 0.3, x1 = a.cx - a.rx * 0.7 + q() * a.rx * 1.4, top = a.cy - heap * (0.4 + q() * 0.6), x2 = a.cx - a.rx * 0.8 + q() * a.rx * 1.6;
      const d = `M${x0} ${y0 + 4}C${x0 + (q() - 0.5) * 60} ${top} ${x1 + (q() - 0.5) * 80} ${top - 10} ${x1} ${top + 6}S${x2 - 20} ${a.cy + 2} ${x2} ${a.cy - 2}`;
      s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>`;
    }
    return s;
  }
  const penne = (a, col, n, seed) => { const q = R(seed); const pts = []; for (let i = 0; i < n; i++) { const t = q() * Math.PI * 2, d = Math.sqrt(q()) * 0.8; pts.push([a.cx + Math.cos(t) * d * a.rx, a.cy + Math.sin(t) * d * a.ry - 6 - q() * 10, q() * 180]); } return pts.sort((x, y) => x[1] - y[1]).map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">` + solid(`M${x - 13} ${y - 5}l26 -3 -4 13 -26 3z`, col, { tone: "#d6a442", ox: 3, oy: 3, sw: 1, gap: 2.4, inner: [-8, -2, 4, 10].map((k) => line(`M${x + k} ${y - 6}l-3 12`, 0.5)).join("") }) + "</g>").join(""); };
  const grains = (a, col, n, seed) => { const q = R(seed); let s = ""; for (let i = 0; i < n; i++) { const t = q() * Math.PI * 2, d = Math.sqrt(q()) * 0.9, x = a.cx + Math.cos(t) * d * a.rx, y = a.cy + Math.sin(t) * d * a.ry - 2; s += `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.7" transform="rotate(${q() * 180} ${x} ${y})" fill="${col}" stroke="${INK}" stroke-width=".45"/>`; } return s; };
  const leaves = (a, n, seed, col = "#4f8f3c") => { const q = R(seed); let s = ""; for (let i = 0; i < n; i++) { const x = a.cx - a.rx * 0.5 + q() * a.rx, y = a.cy - a.ry * 0.6 + q() * a.ry * 0.8, r = q() * 360; s += `<g transform="rotate(${r} ${x} ${y})">` + solid(`M${x} ${y + 10}c-9-4-10-16 0-22 10 6 9 18 0 22z`, col, { ox: 2, oy: 1, sw: 0.9, gap: 2 }) + line(`M${x} ${y + 9}V${y - 10}`, 0.5) + "</g>"; } return s; };
  // Rechteck auf Blech/Brett in Perspektive
  const slab = (x, y, w, d, h, top, side, inner = "", tone) => solid(`M${x} ${y}l${w} 0 0 ${h} ${-w} 0z`, side, { ox: 0, oy: -4, sw: 1.2, gap: 2.6 }) + solid(`M${x + d * 0.4} ${y - d}h${w - d * 0.8}l${d * 0.4} ${d}h${-w}z`, top, { tone, ox: 0, oy: -d * 0.5, sw: 1.2, op: 0.35, gap: 2.6, inner });

  const D = {
    spaghetti: (a, o) => (a.ry > 20 ? solid(E(a.cx, a.cy, a.rx * 0.9, a.ry * 0.8), "#efcf7c", { ox: 0, oy: -4, sw: 1, op: 0.3 }) : surface(a, o.sauce || "#b8452e", "#8e2f1d")) + noodles(a, "#f0cf72", 34, o.seed, 58) + noodles({ cx: a.cx, cy: a.cy - 10, rx: a.rx * 0.7, ry: a.ry }, "#f6dc8e", 14, o.seed + 11, 46) + solid(E(a.cx + 6, a.cy - 40, a.rx * 0.34, a.ry * 0.7), o.top || "#a33a24", { tone: "#7a2716", ox: 6, oy: -2, sw: 1.3, inner: Array.from({ length: 16 }, (_, i) => `<circle cx="${a.cx - a.rx * 0.26 + ((i * 37) % (a.rx * 0.6))}" cy="${a.cy - 44 + ((i * 7) % 10)}" r="2.2" fill="#6d2a17" stroke="${INK}" stroke-width=".4"/>`).join("") }) + leaves({ cx: a.cx + 10, cy: a.cy - 46, rx: 34, ry: 6 }, 2, 3) + grains({ cx: a.cx, cy: a.cy - 42, rx: 40, ry: 6 }, "#f5e8bf", 12, 9),
    penne: (a, o) => surface(a, o.sauce || "#c23b2a", "#962a1d") + penne(a, "#ecc76a", 26, o.seed) + leaves({ cx: a.cx, cy: a.cy - 18, rx: 60, ry: 10 }, 3, 5) + grains({ cx: a.cx, cy: a.cy - 14, rx: 60, ry: 10 }, "#f5e8bf", 16, 4),
    nudelnwok: (a, o) => surface(a, "#c9934a", "#a07030") + noodles(a, "#f0e2bf", 18, o.seed, 26) + chunks(a, "#4f8a3a", "#3a6e2c", 9, 7, 11, true) + grains({ cx: a.cx, cy: a.cy - 12, rx: 70, ry: 10 }, "#d8b27a", 14, 6),
    risotto: (a, o) => surface(a, o.sauce || "#f0a23e", "#d6842a") + grains(a, "#fbe7b0", 120, o.seed) + chunks(a, "#e2782f", "#c95d22", 10, 3, 9) + sprinkle(a, "#5d9a45", 14, 5),
    eintopf: (a, o) => surface(a, o.sauce || "#7a3a1e", "#5a2812") + chunks(a, o.chunk || "#7b4026", o.ct || "#5a2c18", o.n || 13, o.seed, o.sz || 15) + (o.extra || "") + sprinkle(a, "#5d9a45", 10, 2),
    chili: (a, o) => surface(a, "#a8321f", "#7f2314") + chunks(a, "#7a2a28", "#561a19", 22, o.seed, 7, true) + Array.from({ length: 18 }, (_, i) => `<circle cx="${a.cx - a.rx * 0.7 + ((i * 41) % (a.rx * 1.4))}" cy="${a.cy - a.ry * 0.6 + ((i * 13) % (a.ry * 1.2))}" r="3" fill="#f2c53a" stroke="${INK}" stroke-width=".5"/>`).join("") + sprinkle(a, "#5d9a45", 10, 4),
    curry: (a, o) => surface(a, "#e08a32", "#bf6a1f") + chunks(a, "#f1d2a2", "#d6b07a", 12, o.seed, 13) + sprinkle(a, "#4f8f3c", 14, 8) + `<path d="M${a.cx - 40} ${a.cy - 4}c20 6 60 6 80-2" fill="none" stroke="#fff6e6" stroke-width="4" opacity=".8"/>`,
    porridge: (a, o) => surface(a, "#e9d7b2", "#ccb488") + grains(a, "#f6ebd0", 70, o.seed) + chunks(a, "#f1df9a", "#d8c06a", 8, 2, 9) + chunks(a, "#c8372d", "#a32820", 4, 5, 8) + `<path d="M${a.cx - 30} ${a.cy - 4}c10-6 40-6 56 2" fill="none" stroke="#8a4a26" stroke-width="2.2" stroke-dasharray="1 4" stroke-linecap="round"/>`,
    milchreis: (a, o) => surface(a, "#f8f1e2", "#e0d4bc") + grains(a, "#ffffff", 110, o.seed) + `<path d="M${a.cx - 50} ${a.cy - 2}c20-8 70-10 100 0" fill="none" stroke="#8a4a26" stroke-width="2.4" stroke-dasharray="1 3.5" stroke-linecap="round"/>` + chunks({ cx: a.cx + 20, cy: a.cy - 2, rx: 30, ry: 6 }, "#f2f0ea", "#d6d2c8", 4, 1, 7),
    granola: (a, o) => surface(a, "#f8f1e2", "#e0d4bc") + chunks(a, "#b47a3e", "#8a5626", 26, o.seed, 8) + Array.from({ length: 14 }, (_, i) => `<path d="M${a.cx - a.rx * 0.7 + ((i * 43) % (a.rx * 1.4))} ${a.cy - 4 + ((i * 11) % 10)}l3 -5 3 5z" fill="#3f2213" stroke="${INK}" stroke-width=".4"/>`).join(""),
    creme: (a, o) => surface(a, o.c || "#5a3420", o.t || "#3f2213") + `<path d="M${a.cx - 50} ${a.cy}c10-14 40-20 60-10 18 8 30 4 38-6" fill="none" stroke="${o.sw || "#7a4c30"}" stroke-width="5" stroke-linecap="round"/>` + (o.extra || ""),
    spalten: (a, o) => { let s = surface(a, "#efe6d4", "#d8ccb4"); const q = R(o.seed); const pts = []; for (let i = 0; i < 9; i++) { const t = q() * Math.PI * 2, d = Math.sqrt(q()) * 0.75; pts.push([a.cx + Math.cos(t) * d * a.rx, a.cy + Math.sin(t) * d * a.ry - 6, q() * 70 - 35]); } pts.sort((x, y) => x[1] - y[1]).forEach(([x, y, r]) => { s += `<g transform="rotate(${r} ${x} ${y})">` + solid(`M${x - 24} ${y + 4}c6-14 42-14 48 0z`, "#f6e7b0", { tone: "#dcc77e", ox: 4, oy: -3, sw: 1.1, gap: 2.2 }) + `<path d="M${x - 24} ${y + 4}c6-14 42-14 48 0" fill="none" stroke="#c8372d" stroke-width="3"/>` + `<path d="M${x - 4} ${y - 2}l4 2" stroke="#5a3420" stroke-width="2"/>` + "</g>"; }); return s + `<path d="M${a.cx - 40} ${a.cy - 10}c10-4 40-6 60 0" fill="none" stroke="#8a4a26" stroke-width="2.2" stroke-dasharray="1 4" stroke-linecap="round"/>`; },
    popcorn: (a, o) => { let s = surface(a, "#fbf4dc", "#e8dcb4"); const q = R(o.seed); for (let i = 0; i < 26; i++) { const x = a.cx - a.rx * 0.85 + q() * a.rx * 1.7, y = a.cy - q() * 34; s += solid(`M${x - 8} ${y}c-3-8 5-13 10-8 3-5 10-3 10 3 5 3 3 10-3 10-3 5-10 5-13 0-5 0-7-3-4-5z`, i % 4 ? "#fbf4dc" : "#f3dc8c", { ox: 3, oy: 3, sw: 0.9, gap: 2.2 }); if (i % 5 === 0) s += `<path d="M${x} ${y - 4}l6 2" stroke="#d8303a" stroke-width="2"/>`; } return s + Array.from({ length: 10 }, (_, i) => `<path d="M${a.cx - 80 + i * 17} ${a.cy - 20 - (i % 3) * 8}c4 -2 8 -2 12 0" stroke="#fff" stroke-width="3" fill="none"/>`).join(""); },
    kugeln: (a, o) => surface(a, "#efe6d4", "#d8ccb4") + balls(a, o.c || "#6b4128", o.t || "#4c2c19", 7, o.seed, 18, 6) + Array.from({ length: 30 }, (_, i) => `<circle cx="${a.cx - 70 + (i * 29) % 140}" cy="${a.cy - 26 + (i * 13) % 22}" r=".9" fill="#f6efe0"/>`).join(""),
    knoedel: (a, o) => surface({ cx: a.cx, cy: a.cy + 4, rx: a.rx * 0.8, ry: a.ry * 0.7 }, "#8a4a22", "#6a3416") + balls({ cx: a.cx, cy: a.cy, rx: 50, ry: 8 }, "#e9d6a6", "#c9b27a", 2, o.seed, 30, 4) + sprinkle({ cx: a.cx, cy: a.cy - 34, rx: 50, ry: 10 }, "#4f8f3c", 12, 3),
    teig: (a, o) => solid(`M${a.cx - a.rx * 0.8} ${a.cy}c0-40 ${a.rx * 1.6}-40 ${a.rx * 1.6} 0z`, "#f2e0b4", { tone: "#d8c08a", ox: 20, oy: 6, sw: 1.4 }) + shine(`M${a.cx - 40} ${a.cy - 18}c10-10 30-14 46-10-14 0-30 4-46 10z`, 0.5),
    // Pfanne
    patties: (a, o) => { const q = R(o.seed); let s = ""; const n = o.n || 5; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + 0.4, d = 0.55; const x = a.cx + Math.cos(t) * d * a.rx, y = a.cy + Math.sin(t) * d * a.ry; s += disc(x, y - 6, o.r || 28, (o.r || 28) * 0.42, 7, o.c || "#8a5226", o.side || "#6a3a18", { tone: o.t || "#6a3a18", cross: true, inner: Array.from({ length: 8 }, (_, k) => `<circle cx="${x - 14 + q() * 28}" cy="${y - 8 + q() * 8}" r="1.3" fill="${o.dot || "#4a2a14"}"/>`).join("") }); } return s; },
    pfannkuchen: (a, o) => disc(a.cx, a.cy - 4, a.rx * 0.82, a.ry * 0.9, 3, "#f0c46a", "#d6a14a", { tone: "#d8a242", inner: Array.from({ length: 30 }, (_, i) => `<ellipse cx="${a.cx - 90 + (i * 47) % 180}" cy="${a.cy - 18 + (i * 13) % 26}" rx="${3 + (i % 3)}" ry="2" fill="#b77a2e" opacity=".6"/>`).join("") }),
    spaetzle: (a, o) => { const q = R(o.seed); let s = surface(a, "#f0cf7a", "#d6b04a"); for (let i = 0; i < 60; i++) { const x = a.cx - a.rx * 0.85 + q() * a.rx * 1.7, y = a.cy - a.ry * 0.6 + q() * a.ry * 1.1 - 4; s += `<path d="M${x} ${y}c4 -4 8 2 12 -2" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="M${x} ${y}c4 -4 8 2 12 -2" fill="none" stroke="#f6dc8e" stroke-width="3" stroke-linecap="round"/>`; } for (let i = 0; i < 12; i++) { const x = a.cx - 80 + q() * 160, y = a.cy - 14 + q() * 16; s += `<path d="${E(x, y, 9, 4)}" fill="none" stroke="#6a3412" stroke-width="3"/>`; } return s + sprinkle(a, "#4f8f3c", 12, 4); },
    rahmklops: (a, o) => surface(a, "#f1dcb2", "#d6bd8a") + balls(a, "#8a4a26", "#663318", 8, o.seed, 15, 4) + sprinkle(a, "#4f8f3c", 10, 3),
    // Teller
    stapel: (a, o) => { let s = ""; for (let i = 0; i < 5; i++) s += disc(a.cx, a.cy - 6 - i * 12, 76, 20, 12, "#efc06a", "#d29a3e", { tone: "#d8a242" }); s += `<path d="M${a.cx - 50} ${a.cy - 62}c20 10 60 10 90-4v18c-6 4-10 14-10 22-4-10-8-16-14-18-18 4-42 2-66-8z" fill="#9b5a1e" opacity=".85" stroke="${INK}" stroke-width="1.2"/>`; s += solid(E(a.cx - 6, a.cy - 70, 16, 8), "#fff6d6", { ox: 0, oy: -3, sw: 1.2, op: 0.3 }); return s + M_on(a.cx + 70, a.cy - 6, "beeren", 0.55) + M_on(a.cx - 86, a.cy - 2, "erdbeere", 0.5); },
    waffeln: (a, o) => { let s = ""; [[-40, 0, -12], [36, -10, 10]].forEach(([dx, dy, r]) => { const x = a.cx + dx, y = a.cy - 10 + dy; s += `<g transform="rotate(${r} ${x} ${y})">` + solid(`M${x} ${y + 30}c-30-10-56-26-52-44 4-14 22-18 32-8 6 4 12 6 20 6s14-2 20-6c10-10 28-6 32 8 4 18-22 34-52 44z`, "#e8b45a", { tone: "#c98d34", ox: 6, oy: 5, sw: 1.4, inner: Array.from({ length: 9 }, (_, i) => line(`M${x - 50 + i * 12} ${y - 24}v56M${x - 54} ${y - 22 + i * 8}h108`, 1.1, "#a8702a")).join("") }) + "</g>"; }); return s + M_on(a.cx + 92, a.cy - 4, "erdbeere", 0.5) + `<path d="M${a.cx - 20} ${a.cy - 24}l6 -2 4 4" fill="#fff" stroke="#fff" stroke-width="3" opacity=".8"/>`; },
    toast: (a, o) => { let s = ""; [[-34, 0, -8], [30, -12, 12]].forEach(([dx, dy, r]) => { const x = a.cx + dx, y = a.cy - 6 + dy; s += `<g transform="rotate(${r} ${x} ${y})">` + solid(`M${x - 34} ${y + 14}v-22c0-14 8-20 16-20 4-6 10-8 18-8s14 2 18 8c8 0 16 6 16 20v22z`, "#c9883c", { ox: 0, oy: -6, sw: 1.4, op: 0.4 }) + solid(`M${x - 30} ${y + 10}v-18c0-10 6-16 14-16 4-4 8-6 16-6s12 2 16 6c8 0 14 6 14 16v18z`, "#f0c36a", { tone: "#d8a242", ox: 6, oy: 4, sw: 1, inner: Array.from({ length: 10 }, (_, i) => `<circle cx="${x - 24 + (i * 13) % 52}" cy="${y - 12 + (i * 7) % 20}" r="1.6" fill="#a8702a" opacity=".6"/>`).join("") }) + "</g>"; }); return s + `<path d="M${a.cx - 50} ${a.cy - 26}l90 -10" stroke="#fff" stroke-width="5" stroke-dasharray="2 5" stroke-linecap="round" opacity=".9"/>` + M_on(a.cx + 88, a.cy - 2, "beeren", 0.5); },
    schnitzel: (a, o) => solid(`M${a.cx - 104} ${a.cy - 4}c0-22 40-34 80-30 30 2 44 16 40 30-6 18-40 26-74 22-30-4-46-10-46-22z`, "#d8963c", { tone: "#b4722a", cross: true, inner: Array.from({ length: 60 }, (_, i) => `<circle cx="${a.cx - 100 + (i * 37) % 120}" cy="${a.cy - 30 + (i * 11) % 40}" r="1.3" fill="#8a5420"/>`).join("") }) + solid(`M${a.cx + 30} ${a.cy - 2}c0-30 70-30 70 0 0 10-70 10-70 0z`, "#f6efd8", { tone: "#ddd2b2", ox: 10, oy: 4, sw: 1.4, inner: line(`M${a.cx + 40} ${a.cy - 16}c10-8 30-10 46-2`, 0.6) + `<path d="M${a.cx + 58} ${a.cy - 20}h8v3h-8z" fill="#f2d36a"/>` }) + `<g transform="translate(${a.cx - 30} ${a.cy - 70}) scale(.45) rotate(18 50 50)">${M.zitrone()}</g>` + sprinkle({ cx: a.cx + 64, cy: a.cy - 14, rx: 26, ry: 6 }, "#4f8f3c", 6, 2),
    crepes: (a, o) => { let s = ""; [[-50, 6, -6], [0, -4, 4], [50, 6, 12]].forEach(([dx, dy, r]) => { const x = a.cx + dx, y = a.cy - 10 + dy; s += `<g transform="rotate(${r} ${x} ${y})">` + solid(`M${x - 18} ${y + 30}c-4-20-2-50 4-62 8-6 20-6 28 0 6 12 8 42 4 62-10 4-26 4-36 0z`, "#f0c46a", { tone: "#d29a3e", ox: 8, oy: 0, sw: 1.3, inner: line(`M${x - 4} ${y - 30}c-4 20-4 40 0 58`, 0.7) + Array.from({ length: 6 }, (_, i) => `<ellipse cx="${x - 10 + (i * 7) % 20}" cy="${y - 20 + i * 8}" rx="3" ry="1.6" fill="#b77a2e" opacity=".6"/>`).join("") }) + "</g>"; }); return s + `<path d="M${a.cx - 70} ${a.cy - 36}l140 -8" stroke="#fff" stroke-width="5" stroke-dasharray="2 6" stroke-linecap="round" opacity=".85"/>`; },
    kuchen: (a, o) => { const c = o.c || "#5a3420", t = o.t || "#3f2213"; return solid(`M${a.cx - 100} ${a.cy - 30}v34c0 16 200 16 200 0v-34z`, c, { tone: t, ox: 50, oy: 0, cross: true, sw: 1.6 }) + solid(E(a.cx, a.cy - 30, 100, 22), o.top || "#4a2a18", { ox: 0, oy: -6, sw: 1.6, op: 0.4, inner: Array.from({ length: 24 }, (_, i) => `<path d="M${a.cx - 80 + (i * 37) % 160} ${a.cy - 40 + (i * 7) % 18}l4 -3" stroke="#e9c46a" stroke-width="2"/>`).join("") }) + `<path d="M${a.cx + 20} ${a.cy - 30}l70 -12v30l-70 14z" fill="${o.cut || "#6d4128"}" stroke="${INK}" stroke-width="1.4"/>` + line(`M${a.cx + 20} ${a.cy - 30}l70 12`, 1.4); },
    bites: (a, o) => { let s = ""; [[-50, 0], [0, -8], [50, 0], [-26, 14], [26, 14]].forEach(([dx, dy]) => { const x = a.cx + dx, y = a.cy + dy - 6; s += disc(x, y, 20, 9, 8, "#4a2a18", "#f2e6c8", { tone: "#3a1f10", inner: `<circle cx="${x}" cy="${y}" r="3" fill="#f6dc8e"/>` }); }); return s; },
    // Blech
    nuggets: (a, o) => { const q = R(o.seed); let s = ""; for (let i = 0; i < 11; i++) { const x = a.cx - 110 + (i % 4) * 66 + q() * 10, y = a.cy - 26 + Math.floor(i / 4) * 24 + q() * 6; s += solid(`M${x - 18} ${y}c-2-10 8-16 18-14 12-2 20 4 18 12-2 8-10 12-20 12-10 0-16-4-16-10z`, o.c || "#d89a44", { tone: o.t || "#b4762a", ox: 5, oy: 4, sw: 1.2, gap: 2.2, inner: Array.from({ length: 10 }, (_, k) => `<circle cx="${x - 14 + q() * 28}" cy="${y - 8 + q() * 14}" r="1.1" fill="#8a5420"/>`).join("") }); } return s; },
    brownies: (a, o) => { let s = ""; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = a.cx - 124 + c * 62 + r * 8, y = a.cy - 6 + r * 30; s += slab(x, y, 52, 16, 14, o.top || "#4a2a18", o.side || "#3a1f10", Array.from({ length: 4 }, (_, i) => `<path d="M${x + 6 + i * 11} ${y - 10}l5 -3" stroke="#e9c46a" stroke-width="1.6"/>`).join(""), o.tone || "#2e180c"); } return s; },
    datschi: (a, o) => slab(a.cx - 130, a.cy + 14, 260, 50, 12, "#e8c07a", "#c9984a", Array.from({ length: 36 }, (_, i) => { const x = a.cx - 110 + (i % 9) * 26 + (Math.floor(i / 9) % 2) * 10, y = a.cy - 30 + Math.floor(i / 9) * 11; return solid(E(x, y, 9, 4.6), "#4a2f6a", { tone: "#33204c", ox: 3, oy: 2, sw: 0.7, gap: 2 }) + `<path d="M${x - 5} ${y - 2}c3-2 8-2 10 0" stroke="#c9b6e0" stroke-width="1.4" fill="none" opacity=".6"/>`; }).join(""), "#c99a4a") + Array.from({ length: 30 }, (_, i) => `<circle cx="${a.cx - 110 + (i * 37) % 220}" cy="${a.cy - 30 + (i * 13) % 40}" r="1.6" fill="#f6e6b8" stroke="${INK}" stroke-width=".3"/>`).join(""),
    flammkuchen: (a, o) => slab(a.cx - 120, a.cy + 12, 240, 46, 6, "#f4e8cc", "#d8b77a", Array.from({ length: 26 }, (_, i) => `<rect x="${a.cx - 100 + (i * 37) % 200}" y="${a.cy - 32 + (i * 11) % 34}" width="6" height="5" fill="#e39a8e" stroke="${INK}" stroke-width=".4"/>`).join("") + Array.from({ length: 20 }, (_, i) => `<circle cx="${a.cx - 100 + (i * 29) % 200}" cy="${a.cy - 30 + (i * 17) % 34}" r="2.2" fill="#6f9a3a"/>`).join("") + Array.from({ length: 40 }, (_, i) => `<path d="M${a.cx - 104 + (i * 23) % 208} ${a.cy - 30 + (i * 7) % 36}l5 1" stroke="#f2c53a" stroke-width="1.6"/>`).join(""), "#d9c39a"),
    fladen: (a, o) => disc(a.cx, a.cy - 6, 116, 30, 8, "#e9c681", "#c9984a", { tone: "#c9a05a", inner: Array.from({ length: 14 }, (_, i) => `<path d="M${a.cx - 90 + (i * 41) % 180} ${a.cy - 22 + (i * 13) % 28}h10" stroke="${["#d8352a", "#f2c53a", "#4f8a3a"][i % 3]}" stroke-width="4" stroke-linecap="round"/>`).join("") + Array.from({ length: 8 }, (_, i) => `<circle cx="${a.cx - 80 + (i * 43) % 160}" cy="${a.cy - 18 + (i * 7) % 20}" r="5" fill="#b4413a" stroke="${INK}" stroke-width=".5"/>`).join("") }),
    focaccia: (a, o) => slab(a.cx - 126, a.cy + 16, 252, 50, 16, "#e8b860", "#c98d34", Array.from({ length: 30 }, (_, i) => `<ellipse cx="${a.cx - 104 + (i % 10) * 23 + (Math.floor(i / 10) % 2) * 10}" cy="${a.cy - 30 + Math.floor(i / 10) * 13}" rx="3.4" ry="2" fill="#b07428" stroke="${INK}" stroke-width=".4"/>`).join("") + Array.from({ length: 12 }, (_, i) => `<path d="M${a.cx - 90 + (i * 37) % 180} ${a.cy - 26 + (i * 11) % 30}l6 -4" stroke="#4f7a3a" stroke-width="2"/>`).join("") + Array.from({ length: 24 }, (_, i) => `<circle cx="${a.cx - 100 + (i * 31) % 200}" cy="${a.cy - 30 + (i * 17) % 34}" r="1.2" fill="#fff"/>`).join(""), "#d39a46"),
    muffins: (a, o) => { let s = ""; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = a.cx - 80 + c * 80 + r * 14, y = a.cy - 6 + r * 26; s += solid(`M${x - 22} ${y - 14}h44l-6 26h-32z`, "#f2e6c8", { tone: "#d8cbaa", ox: 6, oy: 0, sw: 1.2, gap: 2.2, inner: [-14, -6, 2, 10].map((k) => line(`M${x + k} ${y - 14}l-1 26`, 0.6)).join("") }) + solid(`M${x - 26} ${y - 12}c0-20 52-20 52 0z`, o.c || "#c98a4a", { tone: o.t || "#a8682e", ox: 6, oy: 3, sw: 1.2, gap: 2.2, inner: Array.from({ length: 5 }, (_, k) => `<circle cx="${x - 14 + k * 7}" cy="${y - 20 + (k % 2) * 4}" r="2" fill="${o.dot || "#3a5aa0"}"/>`).join("") }); } return s; },
    plaetzchen: (a, o) => { let s = ""; for (let i = 0; i < 7; i++) { const x = a.cx - 110 + (i % 4) * 72 + Math.floor(i / 4) * 30, y = a.cy - 22 + Math.floor(i / 4) * 30; s += solid(`M${x} ${y + 14}c-16-10-24-18-20-26 4-8 14-6 20 0 6-6 16-8 20 0 4 8-4 16-20 26z`, "#a8642e", { tone: "#844a1e", ox: 4, oy: 4, sw: 1.2, gap: 2.2, inner: line(`M${x - 12} ${y - 6}c4 -4 8 -2 12 2 4-4 8-6 12-2`, 1.6, "#fff") }); } return s; },
    apfelringe: (a, o) => { let s = ""; for (let i = 0; i < 7; i++) { const x = a.cx - 110 + (i % 4) * 70 + Math.floor(i / 4) * 34, y = a.cy - 20 + Math.floor(i / 4) * 30; s += solid(`${E(x, y, 26, 12)}${E(x, y, 7, 3.4)}`, "#f2dc9a", { tone: "#d8bb6a", ox: 5, oy: 3, sw: 1.2, gap: 2.2, inner: `<path d="${E(x, y, 24, 11)}" fill="none" stroke="#c8372d" stroke-width="2.4"/>` + `<path d="M${x - 14} ${y - 4}l4 1M${x + 10} ${y + 3}l4 1" stroke="#8a4a26" stroke-width="1.6"/>` }).replace(/<path d="([^"]+)" fill="#f2dc9a"\/>/, '<path d="$1" fill="#f2dc9a" fill-rule="evenodd"/>'); } return s; },
    boote: (a, o) => { let s = ""; for (let i = 0; i < 4; i++) { const x = a.cx - 90 + i * 60, y = a.cy - 10 + (i % 2) * 18; s += `<g transform="rotate(-14 ${x} ${y})">` + solid(`M${x - 26} ${y}c0-10 52-10 52 0 0 10-52 10-52 0z`, "#3f7a33", { tone: "#2c5c24", ox: 4, oy: 4, sw: 1.2, gap: 2.2 }) + solid(`M${x - 22} ${y - 2}c0-6 44-6 44 0 0 6-44 6-44 0z`, "#c23b2a", { ox: 0, oy: -2, sw: 0.8, op: 0.3, inner: Array.from({ length: 6 }, (_, k) => `<circle cx="${x - 16 + k * 6}" cy="${y - 2 + (k % 2) * 2}" r="2.4" fill="${k % 2 ? "#f6efd8" : "#b4413a"}" stroke="${INK}" stroke-width=".3"/>`).join("") }) + "</g>"; } return s; },
    // Brett
    pizza: (a, o) => disc(a.cx, a.cy - 4, 120, 30, 6, "#d6402a", "#e8b460", { tone: "#b42f22", inner: Array.from({ length: 9 }, (_, i) => solid(E(a.cx - 80 + (i * 41) % 160, a.cy - 16 + (i * 13) % 26, 12, 5), "#fbf6e6", { ox: 2, oy: 2, sw: 0.7, gap: 2 })).join("") + leaves({ cx: a.cx, cy: a.cy - 6, rx: 120, ry: 20 }, 5, 7) }) + `<path d="M${a.cx - 120} ${a.cy - 4}a120 30 0 0 0 240 0a120 30 0 0 0 -240 0z" fill="none" stroke="#e8b460" stroke-width="9" opacity=".95"/>` + line(E(a.cx, a.cy - 4, 124, 33), 1.4),
    broetchen: (a, o) => { let s = ""; const sp = o.long ? [[-70, 0], [10, -8], [70, 8]] : [[-80, 0], [0, -10], [76, 6]]; sp.forEach(([dx, dy], i) => { const x = a.cx + dx, y = a.cy + dy; const rx = o.long ? 44 : 34, ry = o.long ? 14 : 20; s += solid(`M${x - rx} ${y}c0-${ry * 1.8} ${rx * 2}-${ry * 1.8} ${rx * 2} 0 0 ${ry * 0.5}-${rx * 2} ${ry * 0.5}-${rx * 2} 0z`, "#d89a4a", { tone: "#b4762a", ox: 8, oy: 4, sw: 1.4, cross: true, inner: o.sesam ? Array.from({ length: 16 }, (_, k) => `<ellipse cx="${x - rx * 0.7 + (k * 11) % (rx * 1.4)}" cy="${y - ry * 0.9 + (k * 5) % (ry * 0.8)}" rx="1.8" ry="1" fill="#fbf4dc" stroke="${INK}" stroke-width=".3"/>`).join("") : line(`M${x - rx * 0.5} ${y - ry}c${rx * 0.4} -6 ${rx * 0.8} -6 ${rx} 0`, 1.2, "#f6dca8") }); }); return s; },
    brezeln: (a, o) => { let s = ""; [[-56, 0, -8], [56, -6, 10]].forEach(([dx, dy, r]) => { const x = a.cx + dx, y = a.cy - 14 + dy; const d = `M${x - 4} ${y + 22}c-30 0-44-16-40-30 4-16 26-16 40 4 6 10 10 20 18 22M${x + 4} ${y + 22}c30 0 44-16 40-30-4-16-26-16-40 4-6 10-10 20-18 22M${x - 30} ${y - 8}c10-14 50-14 60 0`; s += `<g transform="rotate(${r} ${x} ${y})"><path d="${d}" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8a4a1e" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#b56a2a" stroke-width="4" stroke-linecap="round" opacity=".7" transform="translate(-1 -2)"/>` + Array.from({ length: 10 }, (_, k) => `<rect x="${x - 34 + (k * 13) % 68}" y="${y - 10 + (k * 7) % 30}" width="2.6" height="2.6" fill="#fff" stroke="${INK}" stroke-width=".3"/>`).join("") + "</g>"; }); return s; },
    bagel: (a, o) => { let s = ""; [[-60, 0], [56, -8]].forEach(([dx, dy]) => { const x = a.cx + dx, y = a.cy - 6 + dy; s += solid(`${E(x, y, 42, 20)}${E(x, y - 2, 12, 5)}`, "#d89a4a", { tone: "#b4762a", ox: 8, oy: 5, sw: 1.4, cross: true, inner: Array.from({ length: 14 }, (_, k) => `<ellipse cx="${x - 30 + (k * 11) % 60}" cy="${y - 12 + (k * 5) % 22}" rx="1.4" ry=".9" fill="#3a2a1f"/>`).join("") }).replace(/fill="#d89a4a"\/>/, 'fill="#d89a4a" fill-rule="evenodd"/>'); }); return s; },
    laib: (a, o) => solid(`M${a.cx - 110} ${a.cy}c0-50 30-62 110-62s110 12 110 62c0 8-220 8-220 0z`, o.c || "#8a5226", { tone: o.t || "#6a3a18", ox: 20, oy: 6, sw: 1.6, cross: true, inner: (o.slit ? `<path d="M${a.cx - 70} ${a.cy - 40}c40-14 100-14 140 0" stroke="#e8b460" stroke-width="7" fill="none"/>` : "") + Array.from({ length: 30 }, (_, i) => `<circle cx="${a.cx - 90 + (i * 37) % 180}" cy="${a.cy - 44 + (i * 11) % 40}" r="1.4" fill="${o.dot || "#3a1f10"}"/>`).join("") }) + (o.slice ? solid(`M${a.cx + 110} ${a.cy}l24 -6 0 -40 -24 -16z`, "#f0d79a", { ox: 4, oy: 0, sw: 1.4, inner: `<circle cx="${a.cx + 122}" cy="${a.cy - 26}" r="7" fill="#5a3420"/>` }) : ""),
    panettone: (a, o) => solid(`M${a.cx - 70} ${a.cy}v-60h140v60c0 10-140 10-140 0z`, "#e9d9b0", { tone: "#cbb985", ox: 20, oy: 0, sw: 1.6, inner: [-50, -30, -10, 10, 30, 50].map((k) => line(`M${a.cx + k} ${a.cy - 60}v62`, 0.6)).join("") }) + solid(`M${a.cx - 76} ${a.cy - 58}c0-60 152-60 152 0z`, "#a8642e", { tone: "#844a1e", ox: 16, oy: 6, sw: 1.6, cross: true, inner: `<path d="M${a.cx - 40} ${a.cy - 80}l40 -14 40 14" stroke="#f2e0b4" stroke-width="3" fill="none"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${a.cx - 60 + (i * 23) % 120}" cy="${a.cy - 80 + (i * 7) % 20}" r="1.6" fill="#fbf4dc"/>`).join("") }),
  };
  function M_on(x, y, k, sc) { return `<g transform="translate(${x - 50 * sc} ${y - 50 * sc}) scale(${sc})">${M[k] ? M[k]() : ""}</g>`; }

  /* ---------- Zuordnung Rezept → Szene ---------- */
  const SC = {
    "butter-chicken": ["topf", "curry", {}, ["haehnchen", "ingwer", "tomate", "knoblauch", "reis"]],
    "erdnuss-nudeln": ["pfanne", "nudelnwok", {}, ["brokkoli", "erdnuss", "limette", "knoblauch", "chili"]],
    "gemuese-nuggets": ["blech", "nuggets", { c: "#e8b060", t: "#c98d34" }, ["karotte", "zucchini", "kaese", "ei", "mais"]],
    "ws-gemuese-nuggets": ["blech", "nuggets", { c: "#e8b060", t: "#c98d34" }, ["karotte", "zucchini", "kaese", "ei", "mais"]],
    "koettbullar": ["pfanne", "rahmklops", {}, ["zwiebel", "ei", "milch", "fleisch"]],
    "panettone": ["brett", "panettone", {}, ["orange", "zitrone", "ei", "butter", "hefe"]],
    "weihnachts-popcorn": ["schuessel", "popcorn", {}, ["schoko", "beeren", "nuss", "mais"]],
    "zucchini-pizzaboote": ["blech", "boote", {}, ["zucchini", "tomate", "kaese", "wurst", "basilikum"]],
    "ws-apfel-zimt-baked-oats": ["form", "porridge", {}, ["apfel", "zimt", "ei", "milch"]],
    "ws-apfel-zimt-porridge": ["schuessel", "porridge", {}, ["apfel", "zimt", "milch", "apfel"]],
    "ws-pfannkuchen-klassisch": ["teller", "crepes", {}, ["ei", "mehl", "milch", "beeren", "zucker"]],
    "ws-pfannkuchen-reismehl": ["pfanne", "pfannkuchen", {}, ["ei", "reis", "milch", "butter"]],
    "ws-french-toast": ["teller", "toast", {}, ["brot", "ei", "milch", "zimt", "beeren"]],
    "ws-waffeln-klassisch": ["teller", "waffeln", {}, ["ei", "mehl", "butter", "erdbeere", "zucker"]],
    "ws-dicke-pfannkuchen": ["teller", "stapel", {}, ["ei", "mehl", "milch", "beeren", "butter"]],
    "ws-granola": ["schuessel", "granola", {}, ["schoko", "nuss", "kokos", "honig"]],
    "ws-nudeln-mit-tomatensauce": ["topf", "penne", {}, ["tomate", "nudeln", "knoblauch", "basilikum", "zwiebel"]],
    "ws-kuerbisrisotto": ["topf", "risotto", {}, ["kuerbis", "zwiebel", "rosmarin", "knoblauch", "parmesan"]],
    "ws-rindergulasch": ["topf", "eintopf", {}, ["fleisch", "zwiebel", "paprika", "knoblauch", "rosmarin"]],
    "ws-spaghetti-bolognese": ["teller", "spaghetti", {}, ["tomate", "karotte", "fleisch", "zwiebel", "basilikum"]],
    "ws-fleischkuechle": ["pfanne", "patties", {}, ["fleisch", "zwiebel", "ei", "kraeuter", "brot"]],
    "ws-chicken-nuggets-selbstgemacht": ["blech", "nuggets", {}, ["haehnchen", "ei", "mehl", "paprika"]],
    "ws-reiberdatschi-kartoffelpuffer": ["pfanne", "patties", { c: "#e2b25a", side: "#b4822e", t: "#c4903a", dot: "#8a5a20", n: 4, r: 32 }, ["kartoffel", "zwiebel", "ei", "apfel"]],
    "ws-schnitzel-kartoffelbrei": ["teller", "schnitzel", {}, ["kartoffel", "ei", "zitrone", "milch", "butter"]],
    "ws-veganes-chili": ["topf", "chili", {}, ["chili", "mais", "paprika", "zwiebel", "dose"]],
    "ws-quark-gemuese-fladen": ["blech", "fladen", {}, ["paprika", "kaese", "joghurt", "wurst", "ei"]],
    "ws-flammkuchen-ofenpfannkuchen": ["blech", "flammkuchen", {}, ["schinken", "kaese", "joghurt", "zwiebel", "ei"]],
    "ws-pizza-glutenfrei": ["brett", "pizza", {}, ["tomate", "basilikum", "kaese", "oel", "mehl"]],
    "ws-bananenmuffins": ["blech", "muffins", { c: "#d8a04a", dot: "#4a2a18" }, ["banane", "ei", "beeren", "zimt"]],
    "ws-energiebaellchen": ["schuessel", "kugeln", {}, ["erdnuss", "honig", "schoko", "nuss"]],
    "ws-frozen-banana-bites": ["teller", "bites", {}, ["banane", "schoko", "joghurt", "kokos"]],
    "ws-milchreis-kokos": ["schuessel", "milchreis", {}, ["kokos", "milch", "reis", "zimt"]],
    "ws-schokoladenkuchen-mandelmehl": ["teller", "kuchen", {}, ["schoko", "nuss", "ei", "zucker"]],
    "ws-brownies-schokolade": ["blech", "brownies", {}, ["schoko", "nuss", "ei", "butter"]],
    "ws-zwetschgendatschi": ["blech", "datschi", {}, ["zwetschge", "zimt", "hefe", "butter", "zwetschge"]],
    "ws-grundrezept-hefeteig-suess": ["schuessel", "teig", {}, ["hefe", "mehl", "milch", "ei", "butter"]],
    "ws-semmelknoedel": ["teller", "knoedel", {}, ["brot", "ei", "zwiebel", "kraeuter", "milch"]],
    "ws-laugenbrezeln-glutenfrei": ["brett", "brezeln", {}, ["mehl", "hefe", "butter", "ei"]],
    "ws-hotdog-broetchen": ["brett", "broetchen", { long: true }, ["wurst", "mehl", "hefe", "ei"]],
    "ws-hamburger-broetchen": ["brett", "broetchen", { sesam: true }, ["mehl", "hefe", "ei", "milch"]],
    "ws-italienische-focaccia": ["blech", "focaccia", {}, ["rosmarin", "knoblauch", "oel", "parmesan", "hefe"]],
    "ws-bananenbrot-nutella": ["brett", "laib", { c: "#9a5f2c", slice: true }, ["banane", "schoko", "ei", "nuss"]],
    "ws-kaesspatzen": ["pfanne", "spaetzle", {}, ["kaese", "zwiebel", "ei", "mehl", "kraeuter"]],
    "ws-lebkuchen-plaetzchen": ["blech", "plaetzchen", {}, ["ingwer", "zimt", "honig", "nuss", "ei"]],
    "ws-lebkuchen-glutenfrei": ["teller", "bites", {}, ["nuss", "schoko", "orange", "zitrone", "zimt"]],
    "ws-protein-bagel": ["brett", "bagel", {}, ["joghurt", "ei", "mehl"]],
    "ws-avocado-schoko-creme": ["schuessel", "creme", {}, ["avocado", "banane", "schoko", "kokos"]],
    "ws-apfelspalten": ["schuessel", "spalten", {}, ["apfel", "zimt", "apfel"]],
    "ws-apfelringe": ["blech", "apfelringe", {}, ["apfel", "zimt", "apfel"]],
    "ws-apfelringe-frischkaese": ["teller", "apfelringe", {}, ["apfel", "beeren", "banane", "kokos"]],
    "ws-apfelspalten-himbeer-dip": ["teller", "spalten", {}, ["apfel", "beeren", "zitrone"]],
    "ws-apfelkuechle": ["pfanne", "apfelringe", {}, ["apfel", "zimt", "ei", "zucker"]],
    "ws-bananenwaffeln-datteln": ["teller", "waffeln", {}, ["banane", "erdbeere", "nuss", "ei"]],
    "ws-blechpizza-glutenfrei": ["blech", "pizza", {}, ["tomate", "basilikum", "kaese", "paprika", "mehl"]],
    "ws-kokos-schoko-mousse": ["schuessel", "creme", {}, ["kokos", "schoko", "beeren"]],
    "ws-lachskuechler": ["pfanne", "patties", { c: "#e8a27a", side: "#c07850", t: "#d08a60", dot: "#9a5a3a", n: 4, r: 30 }, ["lachs", "zwiebel", "ei", "kraeuter", "brot"]],
  };
  // Rückfall für neue Rezepte: Gefäß und Gericht nach Kategorie, Zutaten aus der Zutatenliste
  const KEYMAP = [["spaghetti", "nudeln"], ["nudel", "nudeln"], ["pasta", "nudeln"], ["tomat", "tomate"], ["karott", "karotte"], ["möhre", "karotte"], ["zwiebel", "zwiebel"], ["knoblauch", "knoblauch"], ["kürbis", "kuerbis"], ["kartoffel", "kartoffel"], ["paprika", "paprika"], ["brokkoli", "brokkoli"], ["zucchini", "zucchini"], ["pilz", "pilz"], ["champignon", "pilz"], ["apfel", "apfel"], ["äpfel", "apfel"], ["banane", "banane"], ["zitrone", "zitrone"], ["limette", "limette"], ["beere", "beeren"], ["erdbeer", "erdbeere"], ["ei", "ei"], ["milch", "milch"], ["sahne", "milch"], ["joghurt", "joghurt"], ["quark", "joghurt"], ["käse", "kaese"], ["parmesan", "parmesan"], ["butter", "butter"], ["mehl", "mehl"], ["reis", "reis"], ["hähnchen", "haehnchen"], ["hack", "fleisch"], ["rind", "fleisch"], ["schwein", "fleisch"], ["lachs", "lachs"], ["fisch", "lachs"], ["wurst", "wurst"], ["salami", "wurst"], ["schinken", "schinken"], ["schoko", "schoko"], ["kakao", "schoko"], ["nuss", "nuss"], ["mandel", "nuss"], ["erdnuss", "erdnuss"], ["honig", "honig"], ["zimt", "zimt"], ["ingwer", "ingwer"], ["chili", "chili"], ["mais", "mais"], ["avocado", "avocado"], ["kokos", "kokos"], ["basilikum", "basilikum"], ["rosmarin", "rosmarin"], ["petersilie", "kraeuter"], ["schnittlauch", "kraeuter"], ["hefe", "hefe"], ["öl", "oel"], ["zucker", "zucker"], ["zwetschg", "zwetschge"], ["pflaume", "zwetschge"], ["orange", "orange"]];
  function autoItems(r) {
    const names = (r.g || []).flatMap((g) => (g[1] || []).map((i) => String(i[2] || "").toLowerCase()));
    const out = [];
    for (const n of names) for (const [w, k] of KEYMAP) { if ((w.length > 3 ? n.includes(w) : new RegExp("(^|\\s)" + w + "(\\s|$|,)").test(n)) && !out.includes(k)) { out.push(k); break; } }
    return out.slice(0, 5);
  }
  function hashStr(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 100000; return h; }
  function recipeScene(r) {
    const id = r.id || "", t = String(r.t || "").toLowerCase();
    let sc = SC[id];
    if (!sc) {
      const items = autoItems(r);
      if (/spaghetti|pasta|nudel|tagliatelle|linguine/.test(t)) sc = ["teller", "spaghetti", {}, items];
      else if (/risotto/.test(t)) sc = ["topf", "risotto", {}, items];
      else if (/suppe|eintopf|gulasch|chili|curry|ragout/.test(t)) sc = ["topf", /curry/.test(t) ? "curry" : /chili/.test(t) ? "chili" : "eintopf", {}, items];
      else if (/pizza/.test(t)) sc = ["brett", "pizza", {}, items];
      else if (/kuchen|torte/.test(t)) sc = ["teller", "kuchen", {}, items];
      else if (/muffin/.test(t)) sc = ["blech", "muffins", {}, items];
      else if (/brot|brötchen|semmel/.test(t)) sc = ["brett", "laib", {}, items];
      else if (/pfannkuchen|pancake/.test(t)) sc = ["teller", "stapel", {}, items];
      else if (/plätzchen|kekse|cookies/.test(t)) sc = ["blech", "plaetzchen", {}, items];
      else if (r.cat === "Frühstück") sc = ["schuessel", "porridge", {}, items];
      else if (r.cat === "Kuchen & Süßes") sc = ["teller", "kuchen", {}, items];
      else if (r.cat === "Brot & Gebäck") sc = ["brett", "laib", {}, items];
      else if (r.cat === "Snack") sc = ["blech", "nuggets", {}, items];
      else sc = ["topf", "eintopf", {}, items];
      if (!sc[3].length) sc[3] = ["zwiebel", "knoblauch", "kraeuter"];
    }
    const [vk, dk, o, items] = sc;
    return scene2(vk, dk, Object.assign({ seed: hashStr(id) % 997 + 3 }, o), items);
  }
  function scene2(vk, dk, o, items) {
    const v = V[vk](), a = v.a; const u = uid();
    const slots = [[74, 98, -16, 1.04], [160, 68, 8, 0.96], [244, 72, -10, 1.0], [326, 100, 14, 0.98], [126, 138, 22, 0.78], [276, 136, -18, 0.78]];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="#faf5ea"/><ellipse cx="200" cy="284" rx="160" ry="10" fill="${INK}" opacity=".08"/>`;
    s += v.back;
    const dish = D[dk] ? D[dk](a, o) : "";
    if (v.deep) s += `<defs><clipPath id="${u}k"><path d="M${a.cx - a.rx} ${a.cy}a${a.rx} ${a.ry} 0 0 0 ${2 * a.rx} 0V${a.cy - 160}H${a.cx - a.rx}z"/></clipPath></defs><g clip-path="url(#${u}k)">${dish}</g>`;
    else s += dish;
    s += v.front;
    // Zutaten nur oben, damit das Gericht frei bleibt
    items.slice(0, slots.length).forEach((k, i) => { const [x, y, r, sc] = slots[i]; if (!M[k]) return; const z = sc * (i >= 4 ? 0.92 : 1.05); s += `<g transform="translate(${x - 50 * z} ${y - 50 * z}) scale(${z}) rotate(${r} 50 50)">${M[k]()}</g>`; });
    [[206, 30], [112, 34], [296, 30], [60, 150], [344, 150]].forEach(([x, y], i) => { s += i % 2 ? `<circle cx="${x}" cy="${y}" r="2.6" fill="#3a2a1f"/>` : `<path d="M${x} ${y}q4 -5 9 -2q-4 5 -9 2z" fill="#5f8a56" stroke="${INK}" stroke-width=".5"/>`; });
    return s + "</svg>";
  }
  W.V = V; W.D = D; W.SC = SC; W.recipeScene = recipeScene; W.scene2 = scene2;
})(typeof window !== "undefined" ? window : globalThis);
/* Teil 3: Haushalt, Drogerie, Vorrat; Läden-Abzeichen */
(function (G) {
  const W = G.WART, M = W.M, INK = "#2b211a";
  let N = 0; const uid = () => "c" + (N++).toString(36);
  const E = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  const hatch = (id, ang, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><path d="M0 0V${gap}" stroke="${INK}" stroke-width="${w}"/></pattern>`;
  function solid(d, fill, o = {}) {
    const u = uid(), ox = o.ox ?? 7, oy = o.oy ?? 6, sw = o.sw ?? 1.6, op = o.op ?? 0.78, gap = o.gap ?? 2.3, hw = o.hw ?? 0.8;
    let defs = hatch(u + "h", 38, gap, hw) + `<mask id="${u}m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><path d="${d}" fill="#fff"/><path d="${d}" transform="translate(${-ox} ${-oy})" fill="#000"/></mask>`;
    if (o.inner) defs += `<clipPath id="${u}c"><path d="${d}"/></clipPath>`;
    let s = `<defs>${defs}</defs><path d="${d}" fill="${fill}"/>`;
    if (o.tone) s += `<path d="${d}" fill="${o.tone}" mask="url(#${u}m)"/>`;
    s += `<path d="${d}" fill="url(#${u}h)" mask="url(#${u}m)" opacity="${op}"/>`;
    if (o.inner) s += `<g clip-path="url(#${u}c)">${o.inner}</g>`;
    if (sw) s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return s;
  }
  const line = (d, w = 0.8, c = INK, ex = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex}/>`;
  const txt = (x, y, t, sz, c = "#fff", f = "Georgia,serif") => `<text x="${x}" y="${y}" font-size="${sz}" text-anchor="middle" fill="${c}" font-family="${f}" font-weight="700">${t}</text>`;
  const roll = (c, t, edge) => () => `<g transform="rotate(-18 50 50)">` + solid("M14 40h60v22H14z", c, { tone: t, ox: 0, oy: 6, inner: edge }) + solid(E(74, 51, 6, 11), "#e9e4da", { ox: 1, oy: 1, sw: 1.2 }) + `<path d="${E(74, 51, 2.4, 4.4)}" fill="#c9b48c" stroke="${INK}" stroke-width=".8"/>` + solid("M14 40c-6 0-8 4-8 11s2 11 8 11", c, { ox: 0, oy: 0, sw: 1.2 }) + solid("M74 62l8 20-40 6-28-26z", c, { tone: t, ox: 3, oy: 3, sw: 1.2 }) + "</g>";
  M.backpapier = roll("#f4eee0", "#ddd2ba", line("M20 44h50", 0.5) + txt(44, 56, "BACKPAPIER", 6.5, "#8a5a32", "Inter,sans-serif"));
  M.alufolie = roll("#cfd6da", "#a7b0b5", line("M18 46h52M18 52h52", 0.5, "#fff"));
  M.tabs = () => { let s = ""; [[30, 54], [56, 46], [44, 70]].forEach(([x, y], i) => { s += solid(`M${x - 14} ${y - 6}l14-8 14 8v12l-14 8-14-8z`, "#f6f6f2", { tone: "#d9d6cf", ox: 3, oy: 2, sw: 1.2 }) + solid(`M${x - 14} ${y - 6}l14-8 14 8-14 8z`, i === 1 ? "#4f9ad0" : "#7ac06a", { ox: 1, oy: 1, sw: 1, op: 0.4 }) + `<circle cx="${x}" cy="${y - 6}" r="3.2" fill="#d8402f" stroke="${INK}" stroke-width=".6"/>`; }); return s; };
  M.spuelmittel = () => solid("M36 26h20l4 8c8 4 10 10 10 18v30c0 4-2 6-6 6H38c-4 0-6-2-6-6V52c0-8 2-14 4-18z", "#7fc46a", { tone: "#5aa047", inner: `<path d="M32 56h38v16H32z" fill="#fff"/>` + `<circle cx="44" cy="64" r="3" fill="#bfe3f4" stroke="${INK}" stroke-width=".5"/><circle cx="52" cy="62" r="2" fill="#bfe3f4" stroke="${INK}" stroke-width=".5"/><circle cx="58" cy="66" r="2.6" fill="#bfe3f4" stroke="${INK}" stroke-width=".5"/>` }) + solid("M40 14h12v13H40z", "#2b6a3a", { ox: 0, oy: 2, sw: 1.2 }) + line("M52 18h8", 2);
  M.waschmittel = () => solid("M22 30h56v56H22z", "#f08a24", { tone: "#cf6c12", inner: `<path d="M22 48h56v22H22z" fill="#fff"/>` + `<path d="M34 64c4-8 10-12 16-12s12 4 16 12" fill="none" stroke="#007cb0" stroke-width="3"/>` + txt(50, 44, "WASCHMITTEL", 5.5, "#fff", "Inter,sans-serif") }) + solid("M36 22h28v9H36z", "#c9c4ba", { ox: 0, oy: 2, sw: 1.2 });
  M.kuechenrolle = () => solid("M30 18h40v66H30z", "#ffffff", { tone: "#e6e2da", ox: 10, oy: 0, inner: [28, 40, 52, 64, 76].map((y) => line(`M30 ${y}h40`, 0.5, INK, ' stroke-dasharray="2 2"')).join("") + `<path d="M30 34h40v10H30z" fill="#9cc46e" opacity=".5"/>` }) + solid(E(50, 18, 20, 5), "#f4f2ec", { ox: 0, oy: -2, sw: 1.2 }) + `<path d="${E(50, 18, 6, 1.6)}" fill="#c9b48c" stroke="${INK}" stroke-width=".7"/>`;
  M.schwamm = () => solid("M18 46h64v26H18z", "#f2d24a", { tone: "#d6b02a", inner: Array.from({ length: 16 }, (_, i) => `<circle cx="${22 + (i * 23) % 58}" cy="${50 + (i * 7) % 18}" r="1.4" fill="#b8901a"/>`).join("") }) + solid("M18 36h64v11H18z", "#3f8a4a", { ox: 0, oy: 3, sw: 1.2 });
  M.muellbeutel = () => solid("M24 34c8-4 44-4 52 0l4 46c0 6-8 10-30 10S20 86 20 80z", "#3b3a36", { tone: "#242320", inner: line("M30 44c6 6 6 30 2 40M70 44c-6 6-6 30-2 40", 0.6, "#8a887f") }) + line("M40 34c-2-10 2-16 10-16s12 6 10 16", 2.4, "#e9c46a");
  M.zahnbuerste = () => `<g transform="rotate(-34 50 50)">` + solid("M20 48h50c4 0 6 2 6 4s-2 4-6 4H20c-3 0-4-2-4-4s1-4 4-4z", "#4f9ad0", { tone: "#2f78ae", ox: 0, oy: 3 }) + solid("M68 40h16v10H68z", "#ffffff", { ox: 0, oy: 2, sw: 1, inner: [70, 73, 76, 79, 82].map((x) => line(`M${x} 40v10`, 0.6)).join("") }) + "</g>";
  M.kaffee = () => solid("M28 26h44l4 60H24z", "#5a3420", { tone: "#3f2213", inner: `<path d="M26 46h48v22H26z" fill="#e9c46a"/>` + [[40, 57], [50, 55], [60, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="5.6" fill="#6d4128" stroke="${INK}" stroke-width=".6"/><path d="M${x} ${y - 5}c-2 3-2 7 0 10" fill="none" stroke="${INK}" stroke-width=".6"/>`).join("") }) + line("M28 30h44", 1.2);
  M.tee = () => solid("M22 34h56v46H22z", "#4f8a3a", { tone: "#356a28", inner: `<path d="M22 46h56v20H22z" fill="#f4ead6"/>` + txt(50, 60, "TEE", 9, "#2b6a3a") }) + line("M60 34c0-12 10-14 14-10", 1) + solid("M70 20h10v10H70z", "#f4ead6", { ox: 1, oy: 1, sw: 1 });
  M.saft = () => solid("M30 28l10-12h20l10 12v56H30z", "#f6f2ea", { tone: "#ddd5c4", inner: `<path d="M30 44h40v28H30z" fill="#f08a24"/>` + `<circle cx="50" cy="58" r="9" fill="#f6b04a" stroke="${INK}" stroke-width=".7"/>` + line("M50 49v18M41 58h18", 0.5) }) + solid("M54 8h6v9h-6z", "#d8402f", { ox: 0, oy: 1, sw: 1 });
  M.wasser = () => solid("M40 14h20v10c8 4 12 10 12 18v42c0 4-2 6-6 6H34c-4 0-6-2-6-6V42c0-8 4-14 12-18z", "#cfe6f2", { tone: "#a2cde3", inner: [44, 54, 64, 74].map((y) => line(`M28 ${y}c14 4 30 4 44 0`, 0.6, "#5aa6cf")).join("") }) + solid("M40 8h20v7H40z", "#2f78ae", { ox: 0, oy: 2, sw: 1.2 });
  M.chips = () => solid("M24 20c10 4 42 4 52 0l-4 34 4 34c-10-4-42-4-52 0l4-34z", "#e9c43a", { tone: "#c9a01a", inner: `<ellipse cx="50" cy="56" rx="18" ry="12" fill="#f6dc8e" stroke="${INK}" stroke-width=".8"/>` + Array.from({ length: 6 }, (_, i) => `<circle cx="${42 + i * 3}" cy="${54 + (i % 2) * 4}" r=".8" fill="#a8702a"/>`).join("") + line("M24 30c10 3 42 3 52 0M24 80c10-3 42-3 52 0", 0.7) });
  M.kekse = () => { let s = ""; [[38, 58], [60, 48], [56, 70]].forEach(([x, y]) => { s += solid(E(x, y, 18, 16), "#d8a45a", { tone: "#b47e34", ox: 4, oy: 4, sw: 1.3, inner: Array.from({ length: 6 }, (_, i) => `<circle cx="${x - 9 + (i * 7) % 18}" cy="${y - 7 + (i * 5) % 14}" r="2.2" fill="#4a2a18"/>`).join("") }); }); return s; };
  M.tk = () => solid("M18 34h64v46H18z", "#cfe6f2", { tone: "#a2cde3", inner: `<path d="M18 34h64v12H18z" fill="#2f78ae"/>` + txt(50, 43, "TIEFKÜHL", 7, "#fff", "Inter,sans-serif") + `<g transform="translate(50 64)" stroke="#2f78ae" stroke-width="2.4" stroke-linecap="round"><path d="M0-12v24M-10-6l20 12M-10 6l20-12"/><path d="M-3-9l3 3 3-3M-3 9l3-3 3 3" fill="none"/></g>` });
  M.broesel = () => solid("M28 24h44l4 64H24z", "#f2e0b4", { tone: "#d8c08a", inner: `<path d="M26 46h48v22H26z" fill="#1a3a2a"/>` + txt(50, 56, "BRÖSEL", 7, "#e9c46a") + txt(50, 64, "glutenfrei", 5, "#fff", "Inter,sans-serif") + Array.from({ length: 24 }, (_, i) => `<rect x="${30 + (i * 13) % 40}" y="${72 + (i * 5) % 12}" width="2" height="2" fill="#c9883c"/>`).join("") }) + line("M28 28h44", 1.2);
  const glas = (c, t, lid, label) => () => solid("M28 36c0-4 4-6 8-6h28c4 0 8 2 8 6v46c0 4-4 6-8 6H36c-4 0-8-2-8-6z", c, { tone: t, inner: `<path d="M28 52h44v18H28z" fill="#f4ead6"/>` + txt(50, 64, label, 7, "#2b211a", "Inter,sans-serif") }) + solid("M30 22h40v10H30z", lid, { ox: 0, oy: 2, sw: 1.2, inner: [34, 42, 50, 58, 66].map((x) => line(`M${x} 22v10`, 0.5)).join("") });
  M.kokosoel = glas("#f8f5ee", "#e2ddd2", "#7a5232", "KOKOS");
  M.marmelade = glas("#b8233a", "#8e1a2c", "#e8e2d4", "KONFI");
  M.senf = () => `<g transform="rotate(-20 50 50)">` + solid("M38 26h24v52c0 6-24 6-24 0z", "#f2c53a", { tone: "#d6a51e", inner: txt(50, 56, "SENF", 7, "#7a3a12", "Inter,sans-serif") }) + solid("M42 14h16v13H42z", "#d8402f", { ox: 0, oy: 2, sw: 1.2 }) + "</g>";
  M.ketchup = () => solid("M40 24h20l6 10v48c0 4-4 6-8 6H42c-4 0-8-2-8-6V34z", "#c8271e", { tone: "#9c1b14", inner: `<path d="M34 52h32v16H34z" fill="#fff"/>` + `<circle cx="50" cy="60" r="5" fill="#d9432f" stroke="${INK}" stroke-width=".6"/>` }) + solid("M42 14h16v11H42z", "#f6f2ea", { ox: 0, oy: 2, sw: 1.2 });
  M.muesli = () => solid("M24 18h52v70H24z", "#f2e0b4", { tone: "#d8c08a", inner: `<ellipse cx="50" cy="60" rx="18" ry="10" fill="#fff" stroke="${INK}" stroke-width=".8"/>` + Array.from({ length: 14 }, (_, i) => `<ellipse cx="${38 + (i * 7) % 24}" cy="${56 + (i * 3) % 8}" rx="2" ry="1.2" fill="#c98a4b"/>`).join("") + `<circle cx="46" cy="56" r="2.4" fill="#c8273d"/><circle cx="56" cy="58" r="2.4" fill="#3a4a8a"/>` + txt(50, 36, "MÜSLI", 9, "#1a3a2a") });
  M.pflaster = () => `<g transform="rotate(-30 50 50)">` + solid("M14 40h72v20H14z", "#e9c79a", { tone: "#cfa874", inner: `<path d="M38 40h24v20H38z" fill="#f6efe2"/>` + Array.from({ length: 10 }, (_, i) => `<circle cx="${18 + (i % 5) * 4 + (i > 4 ? 50 : 0)}" cy="${46 + (i % 2) * 8}" r=".9" fill="#a8823e"/>`).join("") }) + "</g>";
  M.creme = () => solid("M30 46h40v34c0 4-4 6-8 6H38c-4 0-8-2-8-6z", "#f6f6f2", { tone: "#d9d6cf", inner: `<path d="M30 58h40v12H30z" fill="#4f9ad0"/>` }) + solid("M28 38h44v9H28z", "#2f78ae", { ox: 0, oy: 2, sw: 1.2 });
  M.getraenk = () => { let s = ""; [[36, "#c8271e"], [62, "#f2c53a"]].forEach(([x, c]) => { s += solid(`M${x - 11} 32h22v50c0 3-2 5-5 5H${x - 6}c-3 0-5-2-5-5z`, c, { ox: 4, oy: 0, sw: 1.3, inner: line(`M${x - 11} 44h22M${x - 11} 72h22`, 0.6) }) + solid(E(x, 32, 11, 3), "#d6dcdf", { ox: 0, oy: -1, sw: 1 }); }); return s; };

  /* Läden: Abzeichen (eigene Gestaltung, keine Markenlogos) */
  const BADGE = {
    aldi: ["#1f5aa6", "ALDI", "#fff"], lidl: ["#0050aa", "LIDL", "#ffe500"], edeka: ["#f3c300", "EDEKA", "#004f9f"], dm: ["#ffffff", "dm", "#d0202e"], rewe: ["#cc071e", "REWE", "#fff"],
  };
  function storeSvg(k) {
    if (BADGE[k]) { const [bg, t, c] = BADGE[k]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="22" fill="${bg}" stroke="${INK}" stroke-width="2"/><text x="50" y="${t.length > 3 ? 60 : 64}" font-size="${t.length > 4 ? 24 : t.length > 2 ? 30 : 42}" text-anchor="middle" fill="${c}" font-family="Inter,Arial,sans-serif" font-weight="900" letter-spacing="-.5">${t}</text></svg>`; }
    const pic = { bauer: "bauer", baecker: "baecker", metzger: "metzger" }[k];
    if (pic && M[pic]) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="22" fill="#faf5ea" stroke="${INK}" stroke-width="2"/><g transform="translate(6 6) scale(.88)">${M[pic]()}</g></svg>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="22" fill="#faf5ea" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"/>${txt(50, 66, "?", 44, "#8a9086", "Georgia,serif")}</svg>`;
  }
  // Bauer: Weidenkorb mit Gemüse; Bäcker: Brezn mit Ähre-frei-Zeichen; Metzger: Wurst und Hackbeil
  M.bauer = () => { let s = ""; s += `<g transform="translate(14 8) scale(.42)">${M.karotte()}</g><g transform="translate(46 6) scale(.4)">${M.blatt()}</g><g transform="translate(30 16) scale(.38)">${M.tomate()}</g>`; s += solid("M14 50h72l-8 36H22z", "#c99460", { tone: "#a8743f", inner: [58, 66, 74, 82].map((y) => line(`M14 ${y}h72`, 0.8)).join("") + [26, 38, 50, 62, 74].map((x) => line(`M${x} 50l-2 36`, 0.6)).join("") }) + line("M22 50c4-24 52-24 56 0", 2.6, "#8a5a32"); return s; };
  M.baecker = () => { const d = "M46 74c-24 0-34-14-30-26 4-14 22-14 32 4 4 8 8 16 14 18M54 74c24 0 34-14 30-26-4-14-22-14-32 4-4 8-8 16-14 18M26 42c10-16 38-16 48 0"; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8a4a1e" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c07a3a" stroke-width="3.4" stroke-linecap="round" opacity=".8" transform="translate(-1 -2)"/>` + Array.from({ length: 8 }, (_, k) => `<rect x="${24 + (k * 13) % 52}" y="${36 + (k * 9) % 36}" width="3" height="3" fill="#fff" stroke="${INK}" stroke-width=".4"/>`).join(""); };
  M.metzger = () => `<g transform="rotate(30 50 50)">` + solid("M44 14h12v34H44z", "#8a5a32", { ox: 2, oy: 0, sw: 1.2 }) + solid("M30 46h40l6 26H24z", "#c9d1d6", { tone: "#9aa4aa", inner: line("M26 66h48", 1.2, "#fff") }) + "</g>" + `<g transform="translate(18 40) scale(.7) rotate(-20 50 50)">${M.wurst()}</g>`;
  W.storeSvg = storeSvg; W.BADGE = BADGE;
})(typeof window !== "undefined" ? window : globalThis);
/* Teil 4: animierte Szenen für den Kochmodus (Schneiden, Rühren, Köcheln, Braten, Backen, Schlagen, Kneten, Ruhen, Abgießen, Würzen) */
(function (G) {
  const W = G.WART, M = W.M, V = W.V, INK = "#2b211a";
  let N = 0; const uid = () => "k" + (N++).toString(36);
  const E = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  const hatch = (id, ang, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><path d="M0 0V${gap}" stroke="${INK}" stroke-width="${w}"/></pattern>`;
  function solid(d, fill, o = {}) {
    const u = uid(), ox = o.ox ?? 7, oy = o.oy ?? 6, sw = o.sw ?? 1.6, op = o.op ?? 0.75, gap = o.gap ?? 2.6, hw = o.hw ?? 0.9;
    let defs = hatch(u + "h", 38, gap, hw) + `<mask id="${u}m" maskUnits="userSpaceOnUse" x="-100" y="-100" width="600" height="500"><path d="${d}" fill="#fff"/><path d="${d}" transform="translate(${-ox} ${-oy})" fill="#000"/></mask>`;
    if (o.inner) defs += `<clipPath id="${u}c"><path d="${d}"/></clipPath>`;
    let s = `<defs>${defs}</defs><path d="${d}" fill="${fill}"/>`;
    if (o.tone) s += `<path d="${d}" fill="${o.tone}" mask="url(#${u}m)"/>`;
    s += `<path d="${d}" fill="url(#${u}h)" mask="url(#${u}m)" opacity="${op}"/>`;
    if (o.inner) s += `<g clip-path="url(#${u}c)">${o.inner}</g>`;
    if (sw) s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return s;
  }
  const line = (d, w = 0.8, c = INK, ex = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex}/>`;
  const put = (k, x, y, sc, r = 0) => M[k] ? `<g transform="translate(${x - 50 * sc} ${y - 50 * sc}) scale(${sc}) rotate(${r} 50 50)">${M[k]()}</g>` : "";
  const wrap = (body, css) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 36 380 256" preserveAspectRatio="xMidYMid meet"><style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect width="400" height="300" fill="#faf5ea"/><ellipse cx="200" cy="284" rx="160" ry="10" fill="${INK}" opacity=".08"/>${body}</svg>`;

  // Werkzeuge
  const knife = () => solid("M0 0h150c10 0 16 6 10 14L12 30C4 30 0 24 0 16z", "#d9dfe3", { tone: "#aab3b9", ox: 0, oy: -6, sw: 1.8, inner: line("M8 8h140", 1.2, "#fff") }) + solid("M-70 4h72v22h-72c-6 0-8-4-8-11s2-11 8-11z", "#7a4a26", { tone: "#5a3418", ox: 0, oy: -5, sw: 1.8, inner: [-58, -36, -14].map((x) => `<circle cx="${x}" cy="15" r="3" fill="#d6dcdf" stroke="${INK}" stroke-width=".8"/>`).join("") });
  const spoon = () => solid("M-6 -150h12l3 120h-18z", "#c08a50", { tone: "#9a6a36", ox: -3, oy: 0, sw: 1.6 }) + solid(E(0, -18, 20, 30), "#c99460", { tone: "#a8743f", ox: 5, oy: 4, sw: 1.6 });
  const whisk = () => solid("M-7 -150h14v62h-14z", "#2b2a26", { ox: -3, oy: 0, sw: 1.4 }) + [-26, -14, 0, 14, 26].map((dx) => line(`M0 -88C${dx * 1.6} -60 ${dx * 1.2} 0 0 6`, 2, "#9aa4aa") + line(`M0 -88C${dx * 1.6} -60 ${dx * 1.2} 0 0 6`, 0.6)).join("");
  const pin = () => solid("M-90 -14h180v28h-180z", "#d8b27a", { tone: "#b48c52", ox: 0, oy: 6, sw: 1.6, inner: [-60, -20, 20, 60].map((x) => line(`M${x} -14v28`, 0.5)).join("") }) + solid("M-130 -7h40v14h-40zM90 -7h40v14H90z", "#a8743f", { ox: 0, oy: 3, sw: 1.4 });
  const shaker = () => solid("M-26 -40h52v74c0 6-4 10-10 10h-32c-6 0-10-4-10-10z", "#eef3f5", { tone: "#c9d3d8", ox: 10, oy: 0, sw: 1.8, inner: Array.from({ length: 30 }, (_, i) => `<circle cx="${-18 + (i * 7) % 36}" cy="${4 + (i * 5) % 36}" r="1.6" fill="#fff" stroke="${INK}" stroke-width=".3"/>`).join("") }) + solid("M-28 -58h56v20h-56z", "#c9d1d6", { tone: "#9aa4aa", ox: 0, oy: 5, sw: 1.6, inner: [-14, 0, 14].map((x) => `<circle cx="${x}" cy="-52" r="2" fill="${INK}"/>`).join("") });
  const clock = (x, y) => solid(E(x, y, 26, 26), "#fbf8f2", { ox: 6, oy: 6, sw: 2, inner: Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return line(`M${x + Math.cos(a) * 20} ${y + Math.sin(a) * 20}L${x + Math.cos(a) * 23} ${y + Math.sin(a) * 23}`, 1.2); }).join("") }) + line(`M${x} ${y}V${y - 12}`, 2.4) + `<g class="hand" style="transform-origin:${x}px ${y}px">${line(`M${x} ${y}V${y - 19}`, 1.6, "#c8372d")}</g>` + `<circle cx="${x}" cy="${y}" r="2.4" fill="${INK}"/>` + solid(`M${x - 6} ${y - 34}h12v8h-12z`, "#c9a24a", { ox: 0, oy: 2, sw: 1.2 });
  const steam = (xs, y) => xs.map((x, i) => `<path class="st" style="animation-delay:${(i * 0.7).toFixed(1)}s" d="M${x} ${y}c-10-14 10-22 0-36s10-22 0-36" fill="none" stroke="#9aa4aa" stroke-width="4" stroke-linecap="round" opacity=".0"/>`).join("");
  const bubbles = (a, n) => Array.from({ length: n }, (_, i) => `<circle class="bu" style="animation-delay:${((i * 0.37) % 2).toFixed(2)}s" cx="${a.cx - a.rx * 0.7 + ((i * 53) % (a.rx * 1.4))}" cy="${a.cy - 2 + (i % 3) * 3}" r="${3 + (i % 3) * 1.5}" fill="none" stroke="${INK}" stroke-width="1.2"/>`).join("");
  const BASE = ".st{animation:st 2.4s ease-out infinite}@keyframes st{0%{opacity:0;transform:translateY(10px)}30%{opacity:.8}100%{opacity:0;transform:translateY(-30px)}}.bu{transform-box:fill-box;transform-origin:center;animation:bu 2s ease-in infinite}@keyframes bu{0%{transform:scale(.2);opacity:0}40%{opacity:1}100%{transform:scale(1.1) translateY(-6px);opacity:0}}";
  const pot = (fill) => { const v = V.topf(); return { v, s: v.back + `<path d="${E(v.a.cx, v.a.cy, v.a.rx, v.a.ry)}" fill="${fill}" stroke="${INK}" stroke-width="1.2"/>` }; };

  const S = {
    schneiden: (veg) => {
      const b = V.brett();
      const vk = M[veg] ? veg : "karotte";
      const slices = Array.from({ length: 5 }, (_, i) => `<g class="sl" style="animation-delay:${(i * 0.9).toFixed(1)}s">${solid(E(160 - i * 22, 214 - (i % 2) * 4, 10, 6), { zwiebel: "#f3e2c0", kartoffel: "#f2e2b4", kuerbis: "#f0a23e", apfel: "#f6e7b0", paprika: "#d8352a", tomate: "#e0503a", zucchini: "#dfe8b0", knoblauch: "#f6f0e2" }[vk] || "#f09a3c", { ox: 2, oy: 2, sw: 1.1, gap: 2.2 })}</g>`).join("");
      return wrap(b.back + slices + put(vk, 236, 190, 1.3, vk === "karotte" ? 62 : 0) + `<g class="kn"><g transform="translate(200 128) rotate(6)">${knife()}</g></g>`,
        ".kn{transform-origin:200px 150px;animation:chop .9s ease-in-out infinite}@keyframes chop{0%,100%{transform:translateY(-34px) rotate(-6deg)}45%,55%{transform:translateY(22px) rotate(0)}}.sl{opacity:0;animation:sl 4.5s ease-out infinite}@keyframes sl{0%,8%{opacity:0;transform:translateX(30px)}20%,85%{opacity:1;transform:none}100%{opacity:0}}");
    },
    ruehren: (veg, col) => { const p = pot(col || "#e0a24a"); return wrap(p.s + bubbles(p.v.a, 6) + `<g class="sp"><g transform="translate(200 168) rotate(18)">${spoon()}</g></g>` + p.v.front + steam([150, 250], 120), BASE + ".sp{animation:stir 2.2s linear infinite}@keyframes stir{0%{transform:translate(-50px,4px)}25%{transform:translate(0,10px)}50%{transform:translate(50px,4px)}75%{transform:translate(0,-4px)}100%{transform:translate(-50px,4px)}}"); },
    koecheln: (veg, col) => { const p = pot(col || "#d9b56a"); return wrap(p.s + bubbles(p.v.a, 12) + p.v.front + steam([130, 200, 270], 130), BASE); },
    schwenken: (veg) => { const v = V.pfanne(), a = v.a; const c = { zwiebel: "#f3e2c0", knoblauch: "#f6f0e2", kuerbis: "#f0a23e", kartoffel: "#f2e2b4", paprika: "#d8352a", zucchini: "#9cc46e", tomate: "#e0503a", karotte: "#f09a3c", apfel: "#f6e7b0" }[veg] || "#f3e2c0";
      const cubes = Array.from({ length: 16 }, (_, i) => { const x = a.cx - 96 + (i * 47) % 190, y = a.cy - 6 + (i * 13) % 14 - 7; return solid(`M${x - 7} ${y - 5}l7-4 7 4v8l-7 4-7-4z`, c, { ox: 2, oy: 2, sw: 1, gap: 2 }); }).join("");
      return wrap(v.back + `<g class="tz">${cubes}</g>` + v.front + [120, 170, 220, 260].map((x, i) => `<path class="sz" style="animation-delay:${(i * 0.17).toFixed(2)}s" d="M${x} ${a.cy - 34}l5 -9 -5 -7 5 -9" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`).join(""),
        ".sz{animation:sz .6s steps(2) infinite}@keyframes sz{0%{opacity:.9}100%{opacity:.15}}.tz{transform-origin:190px 200px;animation:tz 1.6s ease-in-out infinite}@keyframes tz{0%,55%,100%{transform:none}70%{transform:translate(-10px,-34px) rotate(-6deg)}85%{transform:translate(4px,-8px) rotate(3deg)}}"); },
    braten: () => { const v = V.pfanne(), a = v.a; const pat = (x, cls) => `<g class="${cls}" style="transform-origin:${x}px ${a.cy - 8}px">${solid(E(x, a.cy - 8, 34, 13), "#a8642e", { tone: "#844a1e", ox: 6, oy: 4, sw: 1.4 })}</g>`; return wrap(v.back + pat(130, "") + pat(250, "fl") + v.front + [110, 150, 190, 230, 270].map((x, i) => `<path class="sz" style="animation-delay:${(i * 0.15).toFixed(2)}s" d="M${x} ${a.cy - 30}l6 -10 -6 -8 6 -10" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`).join(""), ".sz{animation:sz .6s steps(2) infinite}@keyframes sz{0%{opacity:.9}100%{opacity:.15}}.fl{animation:flip 3s ease-in-out infinite}@keyframes flip{0%,60%,100%{transform:none}70%{transform:translateY(-70px) scaleY(-1)}80%{transform:translateY(-30px) scaleY(1)}}"); },
    backen: () => wrap(solid("M70 40h260v220H70z", "#3f4a47", { tone: "#2b3331", ox: 40, oy: 0, sw: 2.4, inner: [90, 110, 290, 310].map((x) => line(`M${x} 44v212`, 0.7, "#6d7a76")).join("") }) + solid("M70 40h260v40H70z", "#55625e", { ox: 0, oy: 6, sw: 2 }) + [120, 170, 230, 280].map((x) => solid(E(x, 60, 10, 10), "#d6dcdf", { ox: 2, oy: 2, sw: 1.4 }) + line(`M${x} 60l6 -6`, 1.6)).join("") + `<rect x="100" y="104" width="200" height="120" rx="14" fill="#2b211a"/><rect class="gl" x="108" y="112" width="184" height="104" rx="10" fill="#f0a23e"/>` + `<g transform="translate(200 186) scale(.55) translate(-200 -214)">${V.blech().back}</g>` + line("M100 236h200", 6, "#9aa4aa") + [150, 200, 250].map((x, i) => `<path class="hl" style="animation-delay:${i * 0.5}s" d="M${x} 30c-8-8 8-14 0-22" fill="none" stroke="#e0782f" stroke-width="3" stroke-linecap="round"/>`).join(""),
      ".gl{animation:gl 2.4s ease-in-out infinite}@keyframes gl{0%,100%{opacity:.55}50%{opacity:1}}.hl{animation:st 2.4s ease-out infinite}@keyframes st{0%{opacity:0;transform:translateY(8px)}40%{opacity:.9}100%{opacity:0;transform:translateY(-14px)}}"),
    schlagen: () => { const v = V.schuessel(); return wrap(v.back + `<path d="${E(v.a.cx, v.a.cy, v.a.rx, v.a.ry)}" fill="#f2dca0" stroke="${INK}" stroke-width="1.2"/>` + `<g class="wh"><g transform="translate(206 176) rotate(14)">${whisk()}</g></g>` + v.front + [150, 250, 180, 230].map((x, i) => `<circle class="sp2" style="animation-delay:${i * 0.25}s" cx="${x}" cy="150" r="3" fill="#f2dca0" stroke="${INK}" stroke-width=".8"/>`).join(""), ".wh{transform-origin:206px 176px;animation:wh .5s ease-in-out infinite alternate}@keyframes wh{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}.sp2{animation:sp2 1s ease-out infinite}@keyframes sp2{0%{opacity:0;transform:none}30%{opacity:1}100%{opacity:0;transform:translateY(-26px)}}"); },
    kneten: () => { const b = V.brett(); return wrap(b.back + `<g class="dg" style="transform-origin:186px 210px">${solid("M106 210c0-34 160-34 160 0 0 8-160 8-160 0z", "#f2e0b4", { tone: "#d8c08a", ox: 14, oy: 6, sw: 1.6 })}</g>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${80 + (i * 23) % 220}" cy="${222 + (i * 7) % 16}" r="1.6" fill="#fff" stroke="${INK}" stroke-width=".4"/>`).join("") + `<g class="rp"><g transform="translate(186 176)">${pin()}</g></g>`, ".rp{animation:rp 1.8s ease-in-out infinite alternate}@keyframes rp{from{transform:translateX(-40px)}to{transform:translateX(40px)}}.dg{animation:dg 1.8s ease-in-out infinite alternate}@keyframes dg{from{transform:scale(1,1)}to{transform:scale(1.06,.9)}}"); },
    ruhen: () => { const v = V.schuessel(); return wrap(v.back + `<g class="ri" style="transform-origin:200px 180px">${solid("M100 182c0-66 200-66 200 0z", "#f2e0b4", { tone: "#d8c08a", ox: 20, oy: 6, sw: 1.6 })}</g>` + v.front + clock(330, 70), ".ri{animation:ri 4s ease-in-out infinite alternate}@keyframes ri{from{transform:scale(.92,.8)}to{transform:scale(1,1.08)}}.hand{animation:hd 4s linear infinite}@keyframes hd{to{transform:rotate(360deg)}}"); },
    abgiessen: () => { const v = V.topf(); return wrap(v.back + `<path d="${E(v.a.cx, v.a.cy, v.a.rx, v.a.ry)}" fill="#7a3f20" stroke="${INK}" stroke-width="1.2"/>` + v.front + `<g transform="translate(0 -20)">${solid("M120 100c0 50 160 50 160 0z", "#c9d1d6", { tone: "#9aa4aa", ox: 20, oy: 4, sw: 2, inner: Array.from({ length: 40 }, (_, i) => `<circle cx="${128 + (i * 19) % 144}" cy="${104 + (i * 7) % 30}" r="1.4" fill="${INK}"/>`).join("") })}${solid(E(200, 100, 80, 12), "#f0cf72", { ox: 0, oy: -4, sw: 1.6 })}${line("M280 100h40", 6, "#5b514a")}</g>` + [170, 200, 230].map((x, i) => `<path class="dr" style="animation-delay:${i * 0.3}s" d="M${x} 134c-3 5-3 8 0 10 3-2 3-5 0-10z" fill="#8fc4d8" stroke="${INK}" stroke-width=".8"/>`).join("") + steam([150, 250], 70), BASE + ".dr{animation:dr 1s ease-in infinite}@keyframes dr{0%{opacity:0;transform:none}20%{opacity:1}100%{opacity:0;transform:translateY(34px)}}"); },
    wuerzen: (veg, col) => { const p = pot(col || "#c94a2a"); return wrap(p.s + p.v.front + `<g class="sk"><g transform="translate(250 70) rotate(150)">${shaker()}</g></g>` + Array.from({ length: 8 }, (_, i) => `<circle class="gr" style="animation-delay:${(i * 0.12).toFixed(2)}s" cx="${216 + (i * 7) % 24}" cy="112" r="1.8" fill="${INK}"/>`).join(""), ".sk{transform-origin:250px 70px;animation:sk .7s ease-in-out infinite alternate}@keyframes sk{from{transform:rotate(-8deg)}to{transform:rotate(8deg) translateY(4px)}}.gr{animation:gr .9s ease-in infinite}@keyframes gr{0%{opacity:0;transform:none}20%{opacity:1}100%{opacity:0;transform:translateY(50px)}}"); },
  };
  // Schrittart aus dem Text
  const RULES = [
    ["abgiessen", /abgie(ß|ss)|abtropf|sieb/i],
    ["backen", /backofen|\bofen\b|backen|vorheiz|umluft|ober-\/unterhitze|auf das blech|blech/i],
    ["ruhen", /gehen lassen|ruhen|abkühlen|auskühlen|kühl|ziehen lassen|einfrieren|kühlschrank|über nacht|entspannen/i],
    ["kneten", /kneten|teig|ausrollen|rundwirk|formen|ballen|flach drücken/i],
    ["schneiden", /schneid|würfel|hack|klein|in scheiben|halbier|vierteln|raspel|reib|hobel|in ringe|in streifen|zerkleiner/i],
    ["braten", /brat|anröst|dünst|pfanne|ausback|wenden|goldbraun|knusprig/i],
    ["schlagen", /verquirl|schaumig|schlag|mix|vermeng|vermisch|mischen|verrühr/i],
    ["wuerzen", /würz|abschmeck|salz|pfeffer/i],
    ["ruehren", /rühr|einrühr|unterheb|unterrühr/i],
    ["koecheln", /koch|köchel|gar|simmer|brühe|aufkoch|erhitz|erwärm|schmelz/i],
  ];
  const VEG = [["zwiebel", /zwiebel|schalotte/i], ["knoblauch", /knoblauch/i], ["kuerbis", /kürbis/i], ["kartoffel", /kartoffel/i], ["paprika", /paprika/i], ["zucchini", /zucchini/i], ["tomate", /tomate/i], ["apfel", /apfel|äpfel/i], ["karotte", /karott|möhre/i]];
  function stepKind(t) { for (const [k, re] of RULES) if (re.test(t)) return k; return null; }
  function cookScene(text, col) {
    let k = stepKind(text); if (!k) return "";
    if (k === "braten" && !/fleisch|schnitzel|küchle|kuechle|frikadell|puffer|datschi|pfannkuchen|pancake|nugget|patt|burger|steak|hähnchen|lachs|fisch|toast|waffel/i.test(text)) k = "schwenken";
    const v = (VEG.find(([, re]) => re.test(text)) || ["karotte"])[0];
    return S[k](v, col);
  }
  W.cookScene = cookScene; W.stepKind = stepKind; W.COOK = S;
})(typeof window !== "undefined" ? window : globalThis);
/* Teil 5: Reiter-Icons – gezeichnet, für kleine Größen mit kräftiger Kontur und wenig Schraffur */
(function (G) {
  const W = G.WART, INK = "#2b211a";
  const L = (d, w = 3, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const F = (d, f, w = 3.2) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const sh = (d, c = INK, op = 0.35) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.6" opacity="${op}" stroke-linecap="round"/>`;
  const T = {
    // aufgeschlagenes Kochbuch mit Lesebändchen
    rezepte: () => F("M8 26c14-6 28-6 42 4 14-10 28-10 42-4v56c-14-6-28-6-42 4-14-10-28-10-42-4z", "#1a3a2a") + F("M13 24c12-4 25-3 37 6v54c-12-8-25-9-37-5z", "#fbf6ea", 2.6) + F("M87 24c-12-4-25-3-37 6v54c12-8 25-9 37-5z", "#fbf6ea", 2.6) + [38, 47, 56, 65].map((y) => sh(`M19 ${y - 4}c8-2 16-1 24 3M57 ${y - 1}c8-4 16-5 24-3`)).join("") + F("M66 28v26l5-4 5 4V26", "#c8372d", 2) + L("M50 30v54", 2.6),
    // Kalenderblatt mit Ringen und einem markierten Tag
    woche: () => F("M14 22h72v66H14z", "#fbf6ea") + F("M14 22h72v18H14z", "#c8372d") + [30, 50, 70].map((x) => F(`M${x - 3} 12h6v16h-6z`, "#9aa4aa", 2.2)).join("") + [[28, 54], [44, 54], [60, 54], [74, 54], [28, 70], [44, 70], [60, 70]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 4}" width="10" height="8" rx="2" fill="${INK}" opacity=".22"/>`).join("") + F("M69 64h12v12H69z", "#e9c46a", 2.4),
    // Preisschild mit Prozent
    angebote: () => F("M12 48V18c0-3 3-6 6-6h30l40 40c3 3 3 7 0 10L62 88c-3 3-7 3-10 0z", "#e9c46a") + `<circle cx="28" cy="28" r="6" fill="#fbf6ea" stroke="${INK}" stroke-width="3"/>` + L("M58 46L42 68", 3.4, "#c8372d") + `<circle cx="44" cy="48" r="4.6" fill="none" stroke="#c8372d" stroke-width="3.2"/><circle cx="58" cy="66" r="4.6" fill="none" stroke="#c8372d" stroke-width="3.2"/>` + sh("M20 44V22M24 50l34 34"),
    // Glühbirne
    wissen: () => F("M50 8c-18 0-30 13-30 29 0 11 6 18 12 24 4 4 6 8 6 13h24c0-5 2-9 6-13 6-6 12-13 12-24 0-16-12-29-30-29z", "#f6d36a") + `<path d="M32 30c3-9 10-14 18-15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>` + L("M42 74l2-18 6 6 6-6 2 18", 2.2) + F("M37 74h26v8H37zM39 82h22v7H39z", "#9aa4aa", 2.6) + L("M44 93h12", 3),
    // Weidenkorb mit Gemüse
    einkauf: () => (W.M.bauer ? `<g transform="translate(-2 -4) scale(1.04)">${W.M.bauer()}</g>` : ""),
  };
  W.tabSvg = (k) => (T[k] ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${T[k]()}</svg>` : "");
})(typeof window !== "undefined" ? window : globalThis);
/* Teil 6: Baumarkt, Metro, Sonstiges */
(function (G) {
  const W = G.WART, M = W.M, INK = "#2b211a";
  let N = 0; const uid = () => "f" + (N++).toString(36);
  const E = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  const hatch = (id, ang, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><path d="M0 0V${gap}" stroke="${INK}" stroke-width="${w}"/></pattern>`;
  function solid(d, fill, o = {}) {
    const u = uid(), ox = o.ox ?? 7, oy = o.oy ?? 6, sw = o.sw ?? 1.6, op = o.op ?? 0.78, gap = o.gap ?? 2.3, hw = o.hw ?? 0.8;
    let defs = hatch(u + "h", 38, gap, hw) + `<mask id="${u}m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><path d="${d}" fill="#fff"/><path d="${d}" transform="translate(${-ox} ${-oy})" fill="#000"/></mask>`;
    if (o.inner) defs += `<clipPath id="${u}c"><path d="${d}"/></clipPath>`;
    let s = `<defs>${defs}</defs><path d="${d}" fill="${fill}"/>`;
    if (o.tone) s += `<path d="${d}" fill="${o.tone}" mask="url(#${u}m)"/>`;
    s += `<path d="${d}" fill="url(#${u}h)" mask="url(#${u}m)" opacity="${op}"/>`;
    if (o.inner) s += `<g clip-path="url(#${u}c)">${o.inner}</g>`;
    if (sw) s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return s;
  }
  const line = (d, w = 0.8, c = INK, ex = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex}/>`;
  const txt = (x, y, t, sz, c = "#fff", f = "Georgia,serif") => `<text x="${x}" y="${y}" font-size="${sz}" text-anchor="middle" fill="${c}" font-family="${f}" font-weight="700">${t}</text>`;
  M.baumarkt = () => `<g transform="rotate(-35 50 50)">` + solid("M46 30h8v60h-8z", "#b07a44", { tone: "#8a5a2c", ox: 3, oy: 0, inner: line("M48 40v44", 0.6) }) + solid("M26 18h44c4 0 6 3 6 7v6c0 4-2 6-6 6H26c-6 0-10-4-10-9s4-10 10-10z", "#9aa4aa", { tone: "#6f7a80", ox: 0, oy: 5, inner: line("M28 22h40", 1, "#fff") }) + "</g>" + `<g transform="rotate(40 50 50)">` + solid("M47 50h6v32h-6z", "#c9d1d6", { ox: 2, oy: 0, sw: 1.2 }) + solid("M42 20h16l-2 30H44z", "#d24a2a", { tone: "#a5341a", ox: 3, oy: 0, inner: line("M46 26v20M50 26v20M54 26v20", 0.7) }) + "</g>";
  M.schraube = () => `<g transform="rotate(-30 50 50)">` + solid("M30 20h40l-4 12H34z", "#c9d1d6", { tone: "#8f999f", ox: 0, oy: 4, inner: line("M50 21v10", 2.2) }) + solid("M42 32h16v40l-8 14-8-14z", "#b8c1c6", { tone: "#8f999f", ox: 4, oy: 0, inner: [38, 46, 54, 62, 70].map((y) => line(`M40 ${y}l20 4`, 1.2)).join("") }) + "</g>";
  M.batterie = () => `<g transform="rotate(-20 50 50)">` + solid("M30 26h40v58H30z", "#2b2b2b", { tone: "#111", ox: 6, oy: 0, inner: `<path d="M30 26h40v20H30z" fill="#e0a21c"/>` + line("M36 60h28", 0.6, "#666") }) + solid("M44 18h12v8H44z", "#c9d1d6", { ox: 2, oy: 0, sw: 1.2 }) + line("M50 32v8M46 36h8", 2, "#2b2b2b") + "</g>";
  M.erde = () => solid("M24 34c8-4 44-4 52 0l4 52H20z", "#6f8a3a", { tone: "#4f6a24", inner: `<path d="M30 52h40v22H30z" fill="#e9dcc0" stroke="${INK}" stroke-width=".8"/>` + line("M36 60h28M36 66h18", 0.8) }) + solid("M28 34c4-10 40-10 44 0z", "#5a3a22", { ox: 0, oy: 3, sw: 1.2 }) + line("M50 28c0-8 2-12 8-16", 1.6, "#3c6a1e") + solid("M58 12c6-2 12 0 14 4-6 2-12 2-14-4z", "#7fb04a", { ox: 1, oy: 1, sw: 1 }) + solid("M50 20c-6-4-12-4-14 0 6 3 10 3 14 0z", "#7fb04a", { ox: 1, oy: 1, sw: 1 });
  M.sonstiges = M.tasche;
  const BADGE = W.BADGE; BADGE.metro = ["#0a2a5c", "Metro", "#ffd400"];
  const base = W.storeSvg;
  W.storeSvg = (k) => {
    const pic = { baumarkt: "baumarkt", sonstiges: "sonstiges" }[k];
    if (pic && M[pic]) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="22" fill="#faf5ea" stroke="${INK}" stroke-width="2"/><g transform="translate(8 8) scale(.84)">${M[pic]()}</g></svg>`;
    return base(k);
  };
})(typeof window !== "undefined" ? window : globalThis);
/* Teil 7: Reiben-Szene, Gemüse-Hinweis aus den Zutaten */
(function (G) {
  const W = G.WART, M = W.M, V = W.V, INK = "#2b211a";
  let N = 0; const uid = () => "r" + (N++).toString(36);
  const E = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  const hatch = (id, ang, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><path d="M0 0V${gap}" stroke="${INK}" stroke-width="${w}"/></pattern>`;
  function solid(d, fill, o = {}) {
    const u = uid(), ox = o.ox ?? 7, oy = o.oy ?? 6, sw = o.sw ?? 1.6, op = o.op ?? 0.75, gap = o.gap ?? 2.6, hw = o.hw ?? 0.9;
    let defs = hatch(u + "h", 38, gap, hw) + `<mask id="${u}m" maskUnits="userSpaceOnUse" x="-100" y="-100" width="600" height="500"><path d="${d}" fill="#fff"/><path d="${d}" transform="translate(${-ox} ${-oy})" fill="#000"/></mask>`;
    if (o.inner) defs += `<clipPath id="${u}c"><path d="${d}"/></clipPath>`;
    let s = `<defs>${defs}</defs><path d="${d}" fill="${fill}"/>`;
    if (o.tone) s += `<path d="${d}" fill="${o.tone}" mask="url(#${u}m)"/>`;
    s += `<path d="${d}" fill="url(#${u}h)" mask="url(#${u}m)" opacity="${op}"/>`;
    if (o.inner) s += `<g clip-path="url(#${u}c)">${o.inner}</g>`;
    if (sw) s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return s;
  }
  const line = (d, w = 0.8, c = INK, ex = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex}/>`;
  const put = (k, x, y, sc, r = 0) => M[k] ? `<g transform="translate(${x - 50 * sc} ${y - 50 * sc}) scale(${sc}) rotate(${r} 50 50)">${M[k]()}</g>` : "";
  const wrap = (body, css) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 36 380 256" preserveAspectRatio="xMidYMid meet"><style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect width="400" height="300" fill="#faf5ea"/><ellipse cx="200" cy="284" rx="160" ry="10" fill="${INK}" opacity=".08"/>${body}</svg>`;


  const COLS = { zwiebel: "#f3e2c0", kartoffel: "#f2e2b4", kuerbis: "#f0a23e", apfel: "#f6e7b0", paprika: "#d8352a", tomate: "#e0503a", zucchini: "#cfe08e", knoblauch: "#f6f0e2", karotte: "#f09a3c", kaese: "#f3cf5a", zitrone: "#f2d64b" };
  const grater = () => {
    // Vierkantreibe in Seitenansicht, Griff oben
    let holes = "";
    for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) { const x = -30 + c * 20 + (r % 2) * 8, y = -78 + r * 22; holes += `<path d="M${x} ${y}h9c3 0 4 3 2 5l-5 4h-6z" fill="#5d666b"/>`; }
    return solid("M-44 -96h88l12 190h-112z", "#d9dfe3", { tone: "#aab3b9", ox: 14, oy: 0, sw: 2, inner: holes + line("M-40 -92l-10 182", 1.2, "#fff") })
      + solid("M-30 -126h60v12c0 8-6 18-14 18H-16c-8 0-14-10-14-18z", "#2b2a26", { ox: 0, oy: 3, sw: 1.6, inner: `<path d="M-14 -118h28v8h-28z" fill="#faf5ea"/>` });
  };
  const reiben = (veg) => {
    const b = V.brett();
    const vk = M[veg] ? veg : "karotte";
    const col = COLS[vk] || "#f09a3c";
    const shreds = Array.from({ length: 22 }, (_, i) => { const x = 110 + ((i * 37) % 70), y = 222 - ((i * 13) % 14); const r = ((i * 47) % 70) - 35; return `<path d="M${x} ${y}l14 ${(r / 10).toFixed(1)}" stroke="${col}" stroke-width="4.2" stroke-linecap="round"/><path d="M${x} ${y}l14 ${(r / 10).toFixed(1)}" stroke="${INK}" stroke-width=".6" stroke-linecap="round" fill="none"/>`; }).join("");
    const falling = Array.from({ length: 6 }, (_, i) => `<path class="fa" style="animation-delay:${(i * 0.25).toFixed(2)}s" d="M${196 + (i % 3) * 8} 200l10 ${2 + (i % 2) * 3}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`).join("");
    return wrap(b.back + `<g class="pile">${shreds}</g>` + `<g transform="translate(232 170) rotate(8) scale(.82)">${grater()}</g>` + falling + `<g class="vg"><g transform="translate(-40 0)">${put(vk, 250, 150, 1.05, vk === "karotte" || vk === "zucchini" ? 70 : 0)}</g></g>`,
      ".vg{animation:rub .8s ease-in-out infinite}@keyframes rub{0%,100%{transform:translateY(-26px)}50%{transform:translateY(30px)}}.fa{opacity:0;animation:fa 1.5s ease-in infinite}@keyframes fa{0%{opacity:0;transform:translate(0,-6px)}20%{opacity:1}100%{opacity:0;transform:translate(-40px,22px)}}.pile{transform-origin:150px 225px;animation:pi 6s ease-out infinite alternate}@keyframes pi{from{transform:scale(.85)}to{transform:scale(1.05)}}");
  };
  W.COOK.reiben = reiben;
  const VEG = [["zwiebel", /zwiebel|schalotte/i], ["knoblauch", /knoblauch/i], ["kuerbis", /kürbis/i], ["kartoffel", /kartoffel/i], ["paprika", /paprika/i], ["zucchini", /zucchini/i], ["tomate", /tomate/i], ["apfel", /apfel|äpfel/i], ["karotte", /karott|möhre/i], ["kaese", /käse|parmesan|gouda|emmentaler/i], ["zitrone", /zitrone|limette/i]];
  const baseKind = W.stepKind;
  W.stepKind = (t) => /verreib/i.test(t) ? "kneten" : (/vermisch|vermeng|verrühr|verquirl|mischen/i.test(t) && !/gehen lassen|ruhen|kühlschrank|kalt stellen|kühl stellen|quellen/i.test(t) && !/(raspel|reib|hobel)/i.test(t)) ? "schlagen" : (/(raspel|reib|hobel)/i.test(t) && !/verreib|einreib/i.test(t)) ? "reiben" : baseKind(t);
  W.cookScene = (text, col, hint) => {
    let k = W.stepKind(text); if (!k) return "";
    if (k === "braten" && !/fleisch|schnitzel|küchle|kuechle|frikadell|puffer|datschi|pfannkuchen|pancake|nugget|patt|burger|steak|hähnchen|lachs|fisch|toast|waffel/i.test(text)) k = "schwenken";
    const pick = (s) => (VEG.find(([, re]) => re.test(s || "")) || [null])[0];
    const v = pick(text) || pick(hint) || "karotte";
    return W.COOK[k] ? W.COOK[k](v === "kaese" && !M.kaese ? "karotte" : v, col) : "";
  };
})(typeof window !== "undefined" ? window : globalThis);
