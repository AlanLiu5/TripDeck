// Seeded silhouettes keep the screen and the exported cover identical.
export function twilight(c, backdrop = false) {
  let seed = 2481;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function gradient(y, h, colors) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) =>
      g.addColorStop(i / (colors.length - 1), color),
    );
    c.fillStyle = g;
    c.fillRect(0, y, 1280, h);
  }
  function glow(x, y, r, colors) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    colors.forEach((color, i) =>
      g.addColorStop(i / (colors.length - 1), color),
    );
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  gradient(0, 720, ["#171940", "#48458b", "#b58fbf", "#ffb68a", "#171a3f"]);
  glow(988, 346, 456, ["#ffe7bf", "#fb979e99", "#d393ee00"]);
  for (let i = 0; i < 380; i++) {
    c.fillStyle = "rgba(255,255,255," + rand() * 0.86 + ")";
    const s = rand() * 1.95;
    c.fillRect(rand() * 1280, rand() * 337, s, s);
  }
  glow(985, 262, 145, ["#ffffeb", "#ffdec277", "#ffcea100"]);
  c.fillStyle = "#fff5db";
  c.beginPath();
  c.arc(985, 262, 62, 0, 7);
  c.fill();
  function ridge(points, color, roughness) {
    c.beginPath();
    c.moveTo(0, 720);
    let k = 1,
      noise = 0;
    for (let x = 0; x <= 1280; x += 2) {
      if (x > points[k][0]) k++;
      const [a, b] = points[k - 1],
        [d, e] = points[k];
      noise = noise * 0.84 + (rand() - 0.5) * roughness;
      c.lineTo(x, b + ((e - b) * (x - a)) / (d - a) + noise);
    }
    c.lineTo(1280, 720);
    c.fillStyle = color;
    c.fill();
  }
  ridge(
    [
      [0, 380],
      [500, 420],
      [695, 303],
      [766, 339],
      [829, 311],
      [940, 380],
      [1150, 271],
      [1280, 354],
    ],
    "#a5749c",
    6,
  );
  ridge(
    [
      [0, 360],
      [572, 450],
      [791, 364],
      [871, 409],
      [1018, 359],
      [1080, 325],
      [1150, 344],
      [1280, 235],
    ],
    "#705787",
    5,
  );
  ridge(
    [
      [0, 420],
      [494, 328],
      [724, 415],
      [842, 443],
      [1120, 375],
      [1280, 315],
    ],
    "#4d4074",
    5,
  );
  ridge(
    [
      [0, 410],
      [611, 420],
      [781, 470],
      [949, 456],
      [1104, 413],
      [1280, 353],
    ],
    "#302f60",
    4,
  );
  gradient(479, 241, ["#d298af", "#806ca5", "#433f76", "#1c2041"]);
  for (let i = 0; i < 1800; i++) {
    const y = rand() * 235;
    c.fillStyle = i % 3 ? "#efdaf22b" : "#27285044";
    c.fillRect(rand() * 1280, 479 + y, rand() * 62, rand() * 1.4);
    c.fillStyle = "#ffdca338";
    if (i % 4 === 0)
      c.fillRect(
        986 + (rand() - 0.5) * (40 + y * 0.55),
        479 + y,
        rand() * 22,
        1.2,
      );
  }
  ridge(
    [
      [0, 440],
      [200, 399],
      [586, 488],
      [833, 551],
      [980, 645],
      [1280, 492],
    ],
    "#1c2146",
    3,
  );
  ridge(
    [
      [0, 428],
      [325, 463],
      [640, 595],
      [903, 690],
      [1141, 568],
      [1280, 433],
    ],
    "#111630",
    6,
  );
  const g = c.createLinearGradient(0, 0, 930, 0);
  g.addColorStop(0, "#0a102eea");
  g.addColorStop(0.56, "#1b194995");
  g.addColorStop(1, "#251e4200");
  c.fillStyle = g;
  c.fillRect(0, 0, 1280, 720);
  if (backdrop) return;
  c.strokeStyle = "#ffffff4d";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(81, 589);
  c.lineTo(1199, 589);
  c.stroke();
  c.save();
  c.translate(1190, 97);
  c.rotate(0.4);
  c.strokeStyle = "#fff9";
  c.beginPath();
  c.arc(0, 0, 29, 0, 7);
  c.stroke();
  c.fillStyle = "#fff";
  c.fill(new Path2D("M0 -21 L9 13 0 7 -9 13Z"));
  c.restore();
}
