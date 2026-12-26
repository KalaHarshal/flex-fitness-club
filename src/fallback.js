export function projected(el, mobile) {
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d"),
    size = mobile ? 400 : 700;
  c.width = c.height = size;
  el.replaceChildren(c);
  const rubber = [
    "#787b75",
    "#313330",
    "#4d504b",
    "#1e201e",
    "#121311",
    "#080909",
    "#383a35",
  ];
  const steel = ["#777", "#fafafa", "#999", "#444", "#ccc", "#222", "#777"];
  const neon = ["#aabf20", "#edff8d", "#d4ff00", "#b4d316", "#78940e"];
  return (angle, turn) => {
    ctx.resetTransform();
    ctx.clearRect(0, 0, size, size);
    ctx.translate(size / 2, size / 2);
    ctx.scale(size / 650, size / 650);
    ctx.rotate(-angle);
    const dx = Math.cos(turn),
      depth = Math.abs(Math.sin(turn)),
      sign = Math.sin(turn) > 0 ? -1 : 1;
    function disc(x, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, 0, Math.max(0.001, r * depth), r, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    function part(a, b, r, palette, face = "#252625") {
      const left = sign * a * dx,
        right = sign * b * dx,
        g = ctx.createLinearGradient(0, -r, 0, r);
      palette.forEach((color, i) =>
        g.addColorStop(i / (palette.length - 1), color),
      );
      disc(left, r, g);
      ctx.fillStyle = g;
      ctx.fillRect(left, -r, right - left, r * 2);
      disc(right, r, g);
      disc(right, r - 0.8, face);
    }
    function head(d) {
      let sets = [
        [115, 130, 27, steel],
        [130, 146, 94, rubber],
        [146, 154, 103, rubber],
        [154, 166, 107, rubber],
        [166, 169, 107, steel],
        [169, 189, 107, rubber],
        [189, 194, 107, neon],
        [194, 211, 107, rubber],
        [211, 214, 107, steel],
        [214, 227, 107, rubber],
        [227, 234, 104, rubber],
        [234, 241, 98, rubber],
        [241, 243, 85, steel],
        [243, 245, 81, rubber],
      ];
      if (d < 0) sets.reverse();
      for (let [a, b, r, g] of sets) part(d > 0 ? a : -b, d > 0 ? b : -a, r, g);
    }
    head(-1);
    part(-124, 124, 16, steel);
    for (let i = -18; i <= 18; i++) part(i * 5, i * 5 + 1, 16.2, rubber);
    head(1);
    const end = 245 * sign * dx;
    disc(end, 79, "#161817");
    disc(end, 74, "#c4ed08");
    disc(end, 71, "#181a18");
    ctx.translate(end, 0);
    ctx.scale(Math.max(0.001, depth), 1);
    ctx.textAlign = "center";
    ctx.fillStyle = "#d4ff00";
    ctx.font = "bold 23px Arial";
    ctx.fillText("FLEX", 0, -31);
    ctx.fillStyle = "white";
    ctx.font = "bold 52px Arial";
    ctx.fillText("20", 0, 19);
    ctx.font = "bold 17px Arial";
    ctx.fillText("KG", 0, 45);
  };
}
