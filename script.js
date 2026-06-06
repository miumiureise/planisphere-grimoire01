const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");
const slider = document.getElementById("rotationSlider");
const resetButton = document.getElementById("resetButton");
const rotationText = document.getElementById("rotationText");
const chartLabel = document.getElementById("chartLabel");
const todayText = document.getElementById("todayText");
const moonAgeText = document.getElementById("moonAgeText");
const moonPhaseText = document.getElementById("moonPhaseText");
const phaseTitle = document.getElementById("phaseTitle");
const phaseText = document.getElementById("phaseText");
const chapters = document.querySelectorAll(".chapter");
const folioKicker = document.getElementById("folioKicker");
const folioTitle = document.getElementById("folioTitle");
const folioBody = document.getElementById("folioBody");

const storageKey = "grimoirePlanisphereRotation";
const lunarCycle = 29.53058867;

const directions = [
  ["N", 0],
  ["NE", 45],
  ["E", 90],
  ["SE", 135],
  ["S", 180],
  ["SW", 225],
  ["W", 270],
  ["NW", 315]
];

const zodiac = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces"
];

let rotation = loadRotation();
let moonAge = 0;
let moonPhase = "Between phases";
let activeChapter = "chart";

const chapterCopy = {
  chart: {
    kicker: "Liber Caeli",
    title: "小さなデジタル天球儀",
    body: "本格的な3D天球儀ではなく、平面の円形星図を使った「天球儀風」のn=1アプリです。毎日の月と方位を、魔導書を開くように眺めます。",
    label: "星図の頁。星、方位、黄道十二宮、月相を一枚の盤に重ねています。"
  },
  moon: {
    kicker: "Liber Lunae",
    title: "月相の頁",
    body: "今日の日付から月齢をざっくり計算し、New Moon、First Quarter、Full Moon、Last Quarter、Between phases のどれに近いかを表示します。",
    label: "月相の頁。中央の月は今日の月齢に合わせて簡易表示しています。"
  },
  direction: {
    kicker: "Liber Cardinum",
    title: "方位の頁",
    body: "外周には N、E、S、W、NE、SE、SW、NW を置いています。北に戻すボタンを押すと、盤は0度へ戻ります。",
    label: "方位の頁。外周の八方位を見ながら盤の向きを調整できます。"
  },
  zodiac: {
    kicker: "Liber Zodiaci",
    title: "黄道の頁",
    body: "円周上には Aries から Pisces までの黄道十二宮を配置しています。スライダーで盤を回すと、星座宮の位置も一緒に回ります。",
    label: "黄道の頁。十二宮を円周上に並べ、天球儀風に眺めます。"
  }
};

function loadRotation() {
  const saved = Number(localStorage.getItem(storageKey));
  if (Number.isInteger(saved) && saved >= 0 && saved <= 359) {
    return saved;
  }
  return 0;
}

function saveRotation(value) {
  localStorage.setItem(storageKey, String(value));
}

function polar(cx, cy, radius, degree) {
  const radian = (degree - 90 + rotation) * Math.PI / 180;
  return [
    cx + Math.cos(radian) * radius,
    cy + Math.sin(radian) * radius
  ];
}

function drawCircle(cx, cy, radius, stroke, width = 1) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawText(text, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `${size}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawStars(cx, cy) {
  for (let i = 0; i < 120; i += 1) {
    const angle = (i * 137.5 + 19) % 360;
    const radius = 88 + ((i * 47) % 300);
    const [x, y] = polar(cx, cy, radius, angle);
    ctx.fillStyle = i % 10 === 0 ? "rgba(240,201,121,.8)" : "rgba(241,231,200,.42)";
    ctx.beginPath();
    ctx.arc(x, y, i % 10 === 0 ? 2.6 : 1.35, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMoon(cx, cy) {
  const light = (1 - Math.cos((moonAge / lunarCycle) * Math.PI * 2)) / 2;
  const x = cx;
  const y = cy;
  const radius = 42;

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#211b17";
  ctx.fill();
  ctx.clip();

  const brightWidth = Math.max(6, radius * 2 * light);
  const brightX = moonAge < lunarCycle / 2 ? x - radius : x + radius - brightWidth;
  ctx.fillStyle = "#eee6cf";
  ctx.fillRect(brightX, y - radius, brightWidth, radius * 2);

  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(240,201,121,.62)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawChart() {
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;

  ctx.clearRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 430);
  glow.addColorStop(0, "rgba(240,201,121,.18)");
  glow.addColorStop(.55, "rgba(113,185,173,.05)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  drawStars(cx, cy);
  drawCircle(cx, cy, 386, "rgba(217,179,95,.65)", 3);
  drawCircle(cx, cy, 342, "rgba(217,179,95,.28)");
  drawCircle(cx, cy, 274, "rgba(113,185,173,.33)");
  drawCircle(cx, cy, 190, "rgba(217,179,95,.18)");
  drawCircle(cx, cy, 88, "rgba(240,201,121,.38)");

  for (let i = 0; i < 24; i += 1) {
    const degree = i * 15;
    const [x1, y1] = polar(cx, cy, i % 2 ? 342 : 318, degree);
    const [x2, y2] = polar(cx, cy, 386, degree);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = i % 2 ? "rgba(217,179,95,.18)" : "rgba(217,179,95,.38)";
    ctx.lineWidth = i % 2 ? 1 : 1.5;
    ctx.stroke();
  }

  directions.forEach(([label, degree]) => {
    const [x, y] = polar(cx, cy, 414, degree);
    drawText(label, x, y, label.length === 1 ? 28 : 18, "#f0c979");
  });

  zodiac.forEach((name, index) => {
    const [x, y] = polar(cx, cy, 354, index * 30 + 15);
    drawText(name, x, y, name.length > 8 ? 17 : 20, index % 3 === 0 ? "#f0c979" : "rgba(241,231,200,.76)");
  });

  drawMoon(cx, cy);
  drawText("✦", cx, cy + 2, 18, "#d9b35f");

  if (activeChapter === "moon") {
    drawCircle(cx, cy, 58, "rgba(240,201,121,.85)", 2);
  }

  if (activeChapter === "direction") {
    drawCircle(cx, cy, 414, "rgba(113,185,173,.72)", 2);
  }

  if (activeChapter === "zodiac") {
    drawCircle(cx, cy, 354, "rgba(240,201,121,.72)", 2);
  }
}

function getMoonAge(date) {
  const knownNewMoon = new Date("2000-01-06T18:14:00Z");
  const days = (date.getTime() - knownNewMoon.getTime()) / 86400000;
  const age = days % lunarCycle;
  return age < 0 ? age + lunarCycle : age;
}

function getMoonPhase(age) {
  if (age < 1.5 || age > 28) return "New Moon";
  if (age >= 6 && age <= 9) return "First Quarter";
  if (age >= 13 && age <= 16.5) return "Full Moon";
  if (age >= 20.5 && age <= 23.5) return "Last Quarter";
  return "Between phases";
}

function formatToday(date) {
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short"
  }).format(date);
}

function updateSkyInfo() {
  const today = new Date();
  moonAge = getMoonAge(today);
  moonPhase = getMoonPhase(moonAge);

  todayText.textContent = formatToday(today);
  moonAgeText.textContent = `${moonAge.toFixed(1)}日`;
  moonPhaseText.textContent = moonPhase;
  phaseTitle.textContent = `${moonPhase} / 月齢 ${moonAge.toFixed(1)}`;
  phaseText.textContent = "外周は方位、円周上は黄道十二宮。スライダーで盤を回せます。";
}

function updateRotation(value) {
  rotation = Number(value);
  slider.value = rotation;
  rotationText.textContent = `${rotation}°`;
  chartLabel.textContent = rotation === 0
    ? chapterCopy[activeChapter].label
    : `${chapterCopy[activeChapter].label} 回転角は${rotation}°です。`;
  saveRotation(rotation);
  drawChart();
}

function updateChapter(chapter) {
  activeChapter = chapter;
  chapters.forEach((button) => {
    button.classList.toggle("active", button.dataset.chapter === chapter);
  });

  folioKicker.textContent = chapterCopy[chapter].kicker;
  folioTitle.textContent = chapterCopy[chapter].title;
  folioBody.textContent = chapterCopy[chapter].body;
  updateRotation(rotation);
}

slider.addEventListener("input", () => {
  updateRotation(slider.value);
});

resetButton.addEventListener("click", () => {
  updateRotation(0);
});

chapters.forEach((button) => {
  button.addEventListener("click", () => {
    updateChapter(button.dataset.chapter);
  });
});

updateSkyInfo();
updateChapter(activeChapter);
