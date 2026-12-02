/* BRONZESILVERGOLD.COM — EXPORT COLOPHON ENGINE */
(function () {
  "use strict";
  var PALETTES = {
    alabaster: { ink: "#111111", muted: "#7A7872", rule: "#D6D3CA", bronze: "#9A5B2C", silver: "#71757A", gold: "#A6821E" },
    obsidian:  { ink: "#F2F1EC", muted: "#8E939E", rule: "#252830", bronze: "#C8824B", silver: "#A7ADB5", gold: "#D4AF37" }
  };

  function resolveTheme(explicitTheme) {
    if (explicitTheme === "alabaster" || explicitTheme === "obsidian") return explicitTheme;
    return document.documentElement.getAttribute("data-bsg-theme") === "obsidian" ? "obsidian" : "alabaster";
  }

  function stampCanvas(ctx, width, height, opts) {
    var o = opts || {};
    var p = PALETTES[resolveTheme(o.theme)];
    var s = Math.max(0.75, width / 1080);
    var padX = o.padX != null ? o.padX : Math.round(48 * s);
    var padBottom = o.padBottom != null ? o.padBottom : Math.round(34 * s);
    var fontSize = Math.round(16 * s);
    var barH = Math.round(13 * s);
    var barW = Math.max(2, Math.round(4 * s));
    var barGap = Math.max(2, Math.round(3 * s));
    var ruleOffset = Math.round(28 * s);
    var leftLabel = "BRONZESILVERGOLD.COM" + (o.code ? "  //  " + o.code.toUpperCase() : "");
    var rightLabel = (o.rightText || "").toUpperCase();

    ctx.save();
    if (o.showRule !== false) {
      var ruleY = Math.round(height - padBottom - ruleOffset) + 0.5;
      ctx.strokeStyle = p.rule;
      ctx.lineWidth = Math.max(1, Math.round(1 * s));
      ctx.beginPath(); ctx.moveTo(padX, ruleY); ctx.lineTo(width - padX, ruleY); ctx.stroke();
    }
    var baseY = height - padBottom;
    var h1 = Math.round(barH * 0.52), h2 = Math.round(barH * 0.74), h3 = barH;
    ctx.fillStyle = p.bronze; ctx.fillRect(padX, baseY - h1, barW, h1);
    ctx.fillStyle = p.silver; ctx.fillRect(padX + barW + barGap, baseY - h2, barW, h2);
    ctx.fillStyle = p.gold;   ctx.fillRect(padX + (barW + barGap) * 2, baseY - h3, barW, h3);

    var textStartX = padX + barW * 3 + barGap * 2 + Math.round(12 * s);
    ctx.font = '600 ' + fontSize + 'px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = p.muted;
    ctx.textAlign = "left";
    ctx.fillText(leftLabel, textStartX, baseY);
    if (rightLabel) {
      ctx.textAlign = "right";
      ctx.fillText(rightLabel, width - padX, baseY);
    }
    ctx.restore();
  }

  function stampSVG(svgEl, opts) {
    if (!svgEl) return;
    var o = opts || {};
    var p = PALETTES[resolveTheme(o.theme)];
    var NS = "http://www.w3.org/2000/svg";
    var existing = svgEl.querySelector(".bsg-svg-colophon");
    if (existing) existing.remove();
    var vb = (svgEl.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
    var w = vb.length === 4 ? vb[2] : Number(svgEl.getAttribute("width")) || 1000;
    var h = vb.length === 4 ? vb[3] : Number(svgEl.getAttribute("height")) || 600;
    var s = Math.max(0.75, w / 1080);
    var padX = o.padX != null ? o.padX : Math.round(40 * s);
    var padBottom = o.padBottom != null ? o.padBottom : Math.round(24 * s);
    var fontSize = Math.round(11 * s);
    var baseY = h - padBottom;

    var g = document.createElementNS(NS, "g");
    g.setAttribute("class", "bsg-svg-colophon");
    var line = document.createElementNS(NS, "line");
    line.setAttribute("x1", padX); line.setAttribute("x2", w - padX);
    line.setAttribute("y1", baseY - Math.round(18 * s)); line.setAttribute("y2", baseY - Math.round(18 * s));
    line.setAttribute("stroke", p.rule); line.setAttribute("stroke-width", "1");
    g.appendChild(line);

    var left = document.createElementNS(NS, "text");
    left.setAttribute("x", padX); left.setAttribute("y", baseY);
    left.setAttribute("fill", p.muted);
    left.setAttribute("font-family", '"JetBrains Mono", ui-monospace, monospace');
    left.setAttribute("font-size", String(fontSize)); left.setAttribute("letter-spacing", "1.2");
    left.textContent = "BRONZESILVERGOLD.COM" + (o.code ? " // " + o.code.toUpperCase() : "");
    g.appendChild(left);

    if (o.rightText) {
      var right = document.createElementNS(NS, "text");
      right.setAttribute("x", w - padX); right.setAttribute("y", baseY);
      right.setAttribute("text-anchor", "end"); right.setAttribute("fill", p.muted);
      right.setAttribute("font-family", '"JetBrains Mono", ui-monospace, monospace');
      right.setAttribute("font-size", String(fontSize)); right.setAttribute("letter-spacing", "1.2");
      right.textContent = o.rightText.toUpperCase();
      g.appendChild(right);
    }
    svgEl.appendChild(g);
  }

  window.BSG = window.BSG || {};
  window.BSG.colophon = { stampCanvas: stampCanvas, stampSVG: stampSVG };
})();
