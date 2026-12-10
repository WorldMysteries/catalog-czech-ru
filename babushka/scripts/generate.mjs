/* Генератор издания: «Бабушка» Божены Немцовой */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = process.argv[2] || "/tmp/babushka/babushka_utf8.txt";
const PUB = path.join(ROOT, "public");

/* ------------------------------------------------------------------ */
/* Данные                                                              */
/* ------------------------------------------------------------------ */

const CHAPTERS = [
  { title: "Приезд бабушки: «детки мои золотые»" },
  { title: "Четыре утра: прялка, дворня и доброта" },
  { title: "Долина оживает: ожидание княгини" },
  { title: "Воскресенье: костел и толковище" },
  { title: "К леснику: ягоды, орехи и лесная наука" },
  { title: "Викторка: не такая, как все" },
  { title: "В замке: знакомство с княгиней" },
  { title: "На господском лугу: уроки природы" },
  { title: "Именины: «не разорваться же мне»" },
  { title: "На Жерновский холм: в гости к пану Бейеру" },
  { title: "Осень: долина пустеет" },
  { title: "Хлеб-соль: обычаи гостеприимства" },
  { title: "Весна: травы, цветы и первые работы" },
  { title: "После первого мая: сад, школа и Чернушка" },
  { title: "Гость из Крконош: пан Бейер" },
  { title: "«Зеленый праздник»: троица и гроза" },
  { title: "Жатва: праздник урожая" },
  { title: "Свадьба Кристлы: последняя весна" },
];

const ORD = [
  "первая", "вторая", "третья", "четвёртая", "пятая", "шестая", "седьмая",
  "восьмая", "девятая", "десятая", "одиннадцатая", "двенадцатая",
  "тринадцатая", "четырнадцатая", "пятнадцатая", "шестнадцатая",
  "семнадцатая", "восемнадцатая",
];

const ROMAN = [
  "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII",
  "XIII", "XIV", "XV", "XVI", "XVII", "XVIII",
];

const VERSE_PREFIXES = [
  "Где, голубушка",
  "Как только мы расстанемся",
  "О, ангельская радость",
  "Все мы сделали давно",
  "Было все приготовлено в срок",
];

/* ------------------------------------------------------------------ */
/* Разбор текста                                                       */
/* ------------------------------------------------------------------ */

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function parasOf(chunk) {
  return chunk
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter((p) => p.length > 0 && !/^[·•\s]*$/.test(p) && !/^…+$/.test(p.replace(/\s/g, "")));
}

function paraHtml(p, isFirst) {
  const verse = VERSE_PREFIXES.some((v) => p.trim().startsWith(v));
  if (verse) {
    const parts = p
      .trim()
      .split(/\s{2,}/)
      .map((s) => esc(s.trim()))
      .filter(Boolean);
    return `<p class="verse">${parts.join("<br>")}</p>`;
  }
  let t = p.replace(/\s+/g, " ").trim();
  t = t.replace(/ [-–] /g, " — ");
  const dlg = /^([—–-])\s*/.test(t);
  if (dlg) t = "— " + t.replace(/^([—–-])\s*/, "");
  let cls = "";
  if (dlg) cls = " dlg";
  if (isFirst) cls = " first";
  return `<p${cls ? ` class="${cls.trim()}"` : ""}>${esc(t)}</p>`;
}

const raw = readFileSync(SRC, "utf8");
let text = raw.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

const epiStart = text.indexOf("Из этого увидишь");
if (epiStart < 0) throw new Error("Не найден эпиграф — структура текста иная");
const footStart = text.indexOf("Спасибо, что скачали", epiStart + 2000);
text = text.slice(epiStart, footStart > 0 ? footStart : undefined).trim();

const afterMark = "«Бабушка» Божены Немцовой относится";
const afterIdx = text.indexOf(afterMark);
if (afterIdx < 0) throw new Error("Не найдено послесловие");
const dividerIdx = text.lastIndexOf("…………", afterIdx);
const afterText = text.slice(afterIdx).trim();
text = text.slice(0, dividerIdx > 0 ? dividerIdx : afterIdx).trim();

/* разметка глав */
const lines = text.split("\n");
const marks = [];
lines.forEach((l, i) => {
  const t = l.trim();
  if (/^\d{1,2}$/.test(t)) marks.push({ n: +t, i });
});
if (marks.length !== 18) throw new Error("Найдено глав: " + marks.length + ", ожидалось 18");

const prologueParas = parasOf(lines.slice(0, marks[0].i).join("\n"));
const chapterParas = marks.map((m, k) => {
  const end = k < marks.length - 1 ? marks[k + 1].i : lines.length;
  return parasOf(lines.slice(m.i + 1, end).join("\n"));
});
const afterParas = parasOf(afterText);

/* эпиграф и вступление */
const epigraphQuote = prologueParas[0];
const epigraphCite = (prologueParas[1] || "").replace(/^\(|\)$/g, "");
const forewordParas = prologueParas.slice(2);

/* статистика */
const stats = chapterParas.map((paras) => {
  const words = paras.join(" ").split(/\s+/).filter(Boolean).length;
  return { words, minutes: Math.max(2, Math.round(words / 150)) };
});
const totalMinutes = stats.reduce((a, s) => a + s.minutes, 0);
const totalWords = stats.reduce((a, s) => a + s.words, 0);
const totalRead = totalMinutes >= 60
  ? `${Math.floor(totalMinutes / 60)} ч ${totalMinutes % 60} мин`
  : `${totalMinutes} мин`;

const ch = (n) => `glava-${String(n).padStart(2, "0")}.html`;
const chTitle = (n) => CHAPTERS[n - 1].title;

/* ------------------------------------------------------------------ */
/* Общие блоки                                                          */
/* ------------------------------------------------------------------ */

const FAVICON =
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23f5efe2'/%3E%3Cpath d='M16 5c1.2 4.5 2.4 6.8 3.4 8s2.8 1.8 2.8 1.8-2.1.7-2.9 1.9c-.8 1.2-1.9 3.4-3.3 9.3-1.4-5.9-2.5-8.1-3.3-9.3-.8-1.2-2.9-1.9-2.9-1.9s1.9-.6 2.8-1.8S14.8 9.5 16 5z' fill='%2396382a'/%3E%3C/svg%3E`;

const ORN = `<svg viewBox="0 0 148 16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round"><path d="M2 8h58"/><path d="M88 8h58"/></g><g fill="currentColor"><circle cx="66" cy="8" r="1.3"/><path d="M74 2.6l5.4 5.4-5.4 5.4-5.4-5.4z"/><circle cx="82" cy="8" r="1.3"/></g></svg>`;

const ICON = {
  list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4.2 6h.01M4.2 12h.01M4.2 18h.01"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
};

function headT({ title, desc, asset, bodyAttrs, extra = "" }) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="book">
<link rel="icon" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,400..700&family=Playfair+Display:ital,wght@0,500..700;1,500..600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${asset}assets/style.css">
<script>try{var t=localStorage.getItem("bsh_theme");if(t)document.documentElement.setAttribute("data-theme",t.replace(/[^a-z]/g,""));var f=localStorage.getItem("bsh_fs");if(f)document.documentElement.setAttribute("data-fs",f.replace(/[^0-9]/g,""))}catch(e){}</script>
</head>
<body${bodyAttrs ? " " + bodyAttrs : ""}>
`;
}

function topbarT({ loc, reader, homeHref, asset }) {
  return `<header class="topbar">
  <div class="topbar-in">
    <a class="brand" href="${homeHref}">Бабушка<em>Божена Немцова</em></a>
    <div class="loc">${esc(loc)}</div>
    <div class="controls">
      ${reader ? `<button class="ctl" id="bmBtn" aria-label="Закладка" title="Закладка"></button>` : ""}
      <button class="ctl" id="themeBtn" aria-label="Оформление" title="Оформление"></button>
      <button class="ctl" id="fsMinus" aria-label="Уменьшить шрифт" title="Уменьшить шрифт">А−</button>
      <button class="ctl" id="fsPlus" aria-label="Увеличить шрифт" title="Увеличить шрифт">А+</button>
      <button class="ctl tall" id="tocBtn" aria-label="Оглавление" title="Оглавление">${ICON.list}<span>Оглавление</span></button>
    </div>
  </div>
  ${reader ? `<div class="progress"><i></i></div>` : ""}
</header>
`;
}

function drawerT({ current, homeHref }) {
  const items = CHAPTERS.map((c, i) => {
    const n = i + 1;
    const cur = current === n ? " cur" : "";
    return `<li><a href="${ch(n)}" data-ch-link="${n}"${cur ? ' class="cur"' : ""}><span class="toc-num">${ROMAN[i]}</span><span class="toc-t">${esc(c.title)}</span><span class="done-slot"></span></a></li>`;
  }).join("\n      ");
  return `<div class="toc-overlay" id="tocOverlay"></div>
<aside class="toc" id="toc" aria-label="Оглавление">
  <div class="toc-head"><b>Оглавление</b><button class="ctl toc-close" aria-label="Закрыть">${ICON.x}</button></div>
  <div class="toc-body">
    <ul class="toc-list">
      ${items}
    </ul>
    <div class="toc-extra">
      <a href="${homeHref}">Начало · обложка</a>
      <a href="geroi.html">Герои и места</a>
      <a href="o-knige.html">О книге и авторе</a>
    </div>
  </div>
</aside>
`;
}

function footT({ asset }) {
  return `<button class="to-top" aria-label="Наверх"></button>
<footer class="site-foot">
  <div class="orn">${ORN}</div>
  <p>«Бабушка» · Божена Немцова · 1855 · перевод Ф. Боголюбовой</p>
  <p class="tiny">Повесть (1855) — произведение общественное достояние; русский текст следует пражскому изданию «Альбатрос», 1978. Тема оформления, размер шрифта, закладки и отметки о прочтении сохраняются в вашем браузере.</p>
  <nav>
    <a href="index.html">Оглавление</a>
    <a href="geroi.html">Герои и места</a>
    <a href="o-knige.html">О книге</a>
  </nav>
</footer>
<script src="${asset}assets/app.js"></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* Страницы глав                                                        */
/* ------------------------------------------------------------------ */

function chapterPage(n) {
  const paras = chapterParas[n - 1];
  const body = paras.map((p, i) => paraHtml(p, i === 0)).join("\n      ");

  const prev = n === 1
    ? { href: "index.html", k: "← Оглавление", t: "Бабушка · Божена Немцова" }
    : { href: ch(n - 1), k: `← Глава ${ORD[n - 2]}`, t: chTitle(n - 1) };
  const next = n === 18
    ? { href: "o-knige.html", k: "О книге и послесловие →", t: "Судьба книги и её автор" }
    : { href: ch(n + 1), k: `Глава ${ORD[n]} →`, t: chTitle(n + 1) };

  const s = stats[n - 1];
  const prologue = n === 1
    ? `  <div class="epigraph">
    <p>${esc(epigraphQuote)}</p>
    <cite>${esc(epigraphCite)}</cite>
  </div>
  <div class="foreword">
    <div class="fw-k">От автора</div>
    ${forewordParas.map((p) => `<p>${esc(p)}</p>`).join("\n    ")}
  </div>
`
    : "";

  const html = headT({
    title: `Глава ${ORD[n - 1]} · ${chTitle(n)} — Бабушка · Божена Немцова`,
    desc: `Глава ${ORD[n - 1]} — ${chTitle(n)}. Повесть Божены Немцовой «Бабушка» (1855) в переводе Ф. Боголюбовой.`,
    asset: "",
    bodyAttrs: `data-page-type="reader" data-ch="${n}" data-title="${esc(chTitle(n))}" data-prev="${prev.href}" data-next="${next.href}"`,
  })
    + topbarT({ loc: `Глава ${ORD[n - 1]} · ${chTitle(n)}`, reader: true, homeHref: "index.html", asset: "" })
    + drawerT({ current: n, homeHref: "index.html" })
    + `<main class="reader">
  <article>
${prologue}    <header class="ch-head">
      <div class="ch-kicker">Глава ${ORD[n - 1]}</div>
      <h1 class="ch-title">${esc(chTitle(n))}</h1>
      <div class="ch-meta">${s.words.toLocaleString("ru")} слов · ${s.minutes} мин чтения</div>
      <div class="orn">${ORN}</div>
    </header>
    <div class="ch-text">
      ${body}
    </div>
    <div class="ch-end" aria-hidden="true">⁂</div>
  </article>
  <nav class="ch-nav">
    <a class="prev" href="${prev.href}"><span class="n-k">${esc(prev.k)}</span><span class="n-t">${esc(prev.t)}</span></a>
    <a class="next" href="${next.href}"><span class="n-k">${esc(next.k)}</span><span class="n-t">${esc(next.t)}</span></a>
  </nav>
</main>
`
    + footT({ asset: "" });

  writeFileSync(path.join(PUB, ch(n)), html);
}

/* ------------------------------------------------------------------ */
/* Главная                                                             */
/* ------------------------------------------------------------------ */

function homePage() {
  const idxItems = CHAPTERS.map((c, i) => {
    const n = i + 1;
    return `    <li><a href="${ch(n)}" data-ch-link="${n}">
      <span class="i-num">${ROMAN[i]}</span>
      <span class="i-t">${esc(c.title)}</span>
      <span class="i-m"><span class="done-slot"></span>${stats[i].minutes} мин</span>
    </a></li>`;
  }).join("\n");

  const html = headT({
    title: "Бабушка — Божена Немцова · повесть, 18 глав, читать",
    desc: "«Бабушка» (1855) Божены Немцовой — повесть о годе бабушки Магдалены в долине у Жермовского холма: полное издание в переводе Ф. Боголюбовой, 18 глав, герои, места и послесловие.",
    asset: "/",
    bodyAttrs: 'data-page-type="home"',
  })
    + topbarT({ loc: "Картины сельской жизни", reader: false, homeHref: "#", asset: "/" })
    + drawerT({ current: 0, homeHref: "#" })
    + `<main class="home">
  <section class="hero">
    <div class="hero-txt">
      <div class="h-kicker">Божена Немцова · 1855</div>
      <h1 class="h-title">Бабушка</h1>
      <p class="h-sub">Картины сельской жизни</p>
      <p class="h-lead">Повесть об одном годе, который бабушка Магдалена прожила в долине у Жермовского холма — с дочерью, внучатами, пчёлами, грозами, свадьбами и богомольями. О её премудрости, её доброте к людям и «бессловесной твари» — и о той тихой славе, какая выпадает на долю простых сердцем. Самая любимая книга Чехии: портрет её автора и сегодня смотрит на нас с пятисоткроновой купюры.</p>
      <div class="h-meta">
        <span class="chip">Чехия · 1855</span>
        <span class="chip">18 глав</span>
        <span class="chip">≈ ${totalRead}</span>
        <span class="chip">Перевод Ф. Боголюбовой</span>
      </div>
      <div class="h-cta">
        <a class="btn" href="${ch(1)}">Начать читать</a>
        <a class="btn ghost hidden" id="resume" href="${ch(1)}">Продолжить чтение</a>
      </div>
    </div>
    <div class="hero-art">
      <div class="hero-frame"><img src="/assets/img/hero.jpg" alt="Бабушка с внучатами в цветущей долине — иллюстрация в духе Адольфа Кашпара"></div>
      <p class="hero-cap">Старая Белильня · долина у Жермовского холма</p>
    </div>
  </section>

  <section class="h-quote">
    <p>«Но для меня она не умерла. Образ её запечатлён в душе моей во всей своей самобытной красоте — и, пока я дышу, он останется жить в ней»</p>
    <cite>Из вступления автора</cite>
  </section>

  <section class="toc-section" id="sod">
    <div class="sec-head">
      <h2>Оглавление</h2>
      <span>18 глав · ${totalRead}</span>
    </div>
    <ul class="idx">
${idxItems}
    </ul>
    <p class="idx-note">Названия глав — редакционные; в переводе Ф. Боголюбовой главы пронумерованы. Прочитанные главы отмечаются галочкой, положение чтения сохраняется.</p>
  </section>

  <section class="bm-section hidden" id="bmSection">
    <div class="sec-head">
      <h2>Закладки</h2>
      <span>ваши главы</span>
    </div>
    <ul id="bmList"></ul>
  </section>

  <section class="home-nav">
    <a href="geroi.html">
      <span class="hn-t">Герои и места</span>
      <span class="hn-d">Семья на Старой Белильне, замок и деревня: кем приходятся друг другу Барунка, Кристла, Мила и пан Бейер — и где что находится.</span>
    </a>
    <a href="o-knige.html">
      <span class="hn-t">О книге и авторе</span>
      <span class="hn-d">Как «Бабушка» стала чешской книгой книг, кто была её настоящая бабушка — и послесловие издания 1978 года.</span>
    </a>
  </section>
</main>
`
    + footT({ asset: "/" });

  writeFileSync(path.join(ROOT, "index.html"), html);
}

/* ------------------------------------------------------------------ */
/* Герои и места                                                        */
/* ------------------------------------------------------------------ */

const HEROES = [
  { g: "Семья на Старой Белильне" },
  { n: "Бабушка", t: "Магдалена Прошкова, урождённая Новотна", d: "Хозяйка, целительница и совесть всей долины. Овдовев, оставила силезскую деревушку и приехала к дочери Терезе. Ей за шестьдесят, но она встаёт в четыре утра, лечит людей и скот, мирит ссорящихся, выхаживает пчёл и учит внучат доброте. Её прототип — Магдалена Новотна, бабушка писательницы." },
  { n: "Тереза — «пани мама»", t: "младшая дочь бабушки", d: "Мать Барунки, Яна, Вилема и Адельки. Добра, хлопотлива, во всём советуется со старушкой — и первое время никак не может поверить, что счастье не в достатке." },
  { n: "Пан Прошек", t: "зять, управляющий поместьем", d: "Честный и деликатный управляющий княгини: его любят и крестьяне, и господа. В доме — мягок и уступчив, на службе — незаменим." },
  { n: "Барунка", t: "старшая внучка, рассказчица", d: "Ей пять лет, когда начинается повесть. Любимица бабушки, спит в её светёлке под соловьиное пение. Взрослая Барунка — голос книги: тёплое, ясноглазое воспоминание." },
  { n: "Ян", t: "внук", d: "Старший из мальчиков: ему надо всё потрогать, разобрать и понять — начиная с бабушкиного большущего кармана. Позже уезжает учиться к пану Бейеру в горы." },
  { n: "Вилем (Вилемек)", t: "внук", d: "Младший брат, ходит хвостом за Яном. Обожает бабушкины истории, пряничных лошадок и приключения, из которых мама хватается за голову." },
  { n: "Аделька", t: "младшая внучка", d: "Родилась уже на Старой Белильне. Кроткая и внимательная: её друзья — златоглазки, цветы и Пеструха. Вырастает красавицей; к ней сватается Орлик." },
  { n: "Ворша", t: "молодая служанка", d: "Весёлая и преданная прислуга на Старой Белильне. После смерти бабушки именно она, по просьбе старушки, сообщит пчёлкам печальную весть." },
  { g: "Замок, лес и деревня" },
  { n: "Княгиня", t: "владелица поместья", d: "Умна и добра без снисходительности; ценит бабушку, прислушивается к ней и между делом устраивает судьбы Кристлы, Милы и Орлика." },
  { n: "Гортензия", t: "воспитанница княгини", d: "Художница с нежным сердцем. Пишет портрет бабушки и внучат — «только что не говорят» — и дарит семье лучшую память о старушке." },
  { n: "Кристла", t: "первая красавица округи", d: "Ловкая, весёлая, служит в замке. Бабушка тихо и верно устраивает её счастье с Милой — вплоть до свадебных мисок с воробьём." },
  { n: "Мила", t: "молодой охотник", d: "На службе у княгини. Скромен и благороден: любит Кристлу, но до срока связан словом, данным княгине, — и хранит его." },
  { n: "Орлик", t: "сын лесника", d: "Сверстник Адельки, осторожный и благородный парень. Княгиня, заметив его склонность к лесному делу, отдаёт его в лесную школу." },
  { n: "Лесник", t: "друг дома", d: "Рассказчик историй у огня и хозяин избушки, куда бабушка водит внучат за ягодами и орехами. Именно его дочь-служанку выдаёт замуж первая в долине." },
  { n: "Пан Бейер", t: "лесник с Крконошских гор", d: "Долговязый, худой, с длинными усами. Живёт на Жермовском холме; приносит детям горные кристаллы, рассказы о скалах и пещерах — и позже приводит домой Яна." },
  { n: "Викторка", t: "«не такая, как все»", d: "Дочь крестьянина из Жернова. Несчастная любовь к солдату, сошедший рассудок и жизнь в лесу — самая тёмная и самая знаменитая история книги." },
  { n: "Иоганка и Кашпар", t: "старшие дети бабушки", d: "Дочь в Вене и сын-ремесленник в городе. Их письма и приезды — тихая боль и тихая радость старушки." },
];

const PLACES = [
  { n: "Старая Белильня", d: "Уединённый домик у самого леса, где живут Прошки. Прежде здесь белили полотно — отсюда и имя. Двор с ульями, палисадник под сиренью и соловьиное гнездо под окошком." },
  { n: "Долина", d: "Живописная долина между Жермовским холмом и рекой: замок на одном краю, мельница на другом, крестьяне в поле и богомольцы на дороге." },
  { n: "Замок", d: "Резиденция княгини: парк, оранжереи, «попугай, который разговаривать умеет», и Гортензия за мольбертом. Дети впервые видят здесь настоящих господ — и чудесным образом не робеют." },
  { n: "Мельница", d: "Мельница Томешей у плотины — шумная, хлебосольная, полная детей. Отсюда родом Кристла." },
  { n: "Жернов", d: "Деревня за холмом с костелом в местечке: по воскресеньям вся долина стекается сюда на обедню и на «толковище» после неё." },
  { n: "Избушка лесника", d: "Лесная сторожка: чёрная кухня, ружья на стене, засахаренные ягоды — и истории, от которых мурашки." },
  { n: "Жермовский холм", d: "Тропа вверх — к хате пан Бейера: скалы, пещеры, горные кристаллы и рассказы о Крконошских горах." },
  { n: "Ратиборжицы", d: "Настоящая деревня у Находа в Восточной Чехии, где прошло детство Немцовой. «Старая Белильня» там стоит до сих пор — теперь это музей." },
];

function geroiPage() {
  const groups = [];
  let current = null;
  HEROES.forEach((h) => {
    if (h.g) {
      current = { g: h.g, items: [] };
      groups.push(current);
    } else {
      current.items.push(h);
    }
  });
  const heroCards = groups
    .map((gr) => `  <h2 class="grp">${esc(gr.g)}</h2>
  <div class="cards">
${gr.items.map((h) => `    <div class="card"><b>${esc(h.n)}</b><i>${esc(h.t)}</i><p>${esc(h.d)}</p></div>`).join("\n")}
  </div>`)
    .join("\n");
  const placeCards = PLACES.map((p) => `    <div class="card"><b>${esc(p.n)}</b><p>${esc(p.d)}</p></div>`).join("\n");

  const html = headT({
    title: "Герои и места — Бабушка · Божена Немцова",
    desc: "Действующие лица повести «Бабушка» Божены Немцовой: семья на Старой Белильне, замок и деревня — и места долины у Жермовского холма.",
    asset: "",
    bodyAttrs: 'data-page-type="page"',
  })
    + topbarT({ loc: "Герои и места", reader: false, homeHref: "index.html", asset: "" })
    + drawerT({ current: 0, homeHref: "index.html" })
    + `<main class="page">
  <header class="page-head">
    <div class="ch-kicker">Путеводитель по повести</div>
    <h1>Герои и места</h1>
    <div class="ch-meta">Кто есть кто в долине у Жермовского холма</div>
    <div class="orn">${ORN}</div>
  </header>
  <p class="lead">Повесть населена целой долиной — семьёй на Старой Белильне, замком, мельницей и лесной сторожкой. Кем приходятся друг другу Барунка и Аделька, что связывает Кристлу с Милой и почему бабушка считала Орлика своим внуком — короткий путеводитель по героям.</p>
${heroCards}
  <h2 class="grp">Места действия</h2>
  <figure class="figure">
    <img src="assets/img/dolina.jpg" alt="Долина с рекой, мельницей и замком на холме — иллюстрация в духе чешской книжной графики">
    <figcaption>Долина: замок, мельница и дорога к костелу — как её увидела маленькая Барунка</figcaption>
  </figure>
  <div class="cards">
${placeCards}
  </div>
  <nav class="ch-nav">
    <a class="prev" href="index.html"><span class="n-k">← Оглавление</span><span class="n-t">Бабушка · 18 глав</span></a>
    <a class="next" href="o-knige.html"><span class="n-k">О книге →</span><span class="n-t">Судьба книги и её автор</span></a>
  </nav>
</main>
`
    + footT({ asset: "" });

  writeFileSync(path.join(PUB, "geroi.html"), html);
}

/* ------------------------------------------------------------------ */
/* О книге                                                             */
/* ------------------------------------------------------------------ */

function oknigePage() {
  const afterHtml = afterParas.map((p) => `    <p>${esc(p)}</p>`).join("\n");

  const html = headT({
    title: "О книге и авторе — Бабушка · Божена Немцова",
    desc: "«Бабушка» (1855) Божены Немцовой: как повесть о простой старушке стала чешской книгой книг. Биография Немцовой и послесловие издания 1978 года.",
    asset: "",
    bodyAttrs: 'data-page-type="page"',
  })
    + topbarT({ loc: "О книге и авторе", reader: false, homeHref: "index.html", asset: "" })
    + drawerT({ current: 0, homeHref: "index.html" })
    + `<main class="page">
  <header class="page-head">
    <div class="ch-kicker">Издание</div>
    <h1>О книге и авторе</h1>
    <div class="ch-meta">«Бабушка» · 1855 · Прага — Ратиборжице</div>
    <div class="orn">${ORN}</div>
  </header>

  <figure class="figure">
    <img src="assets/img/portret.jpg" alt="Портрет Божены Немцовой в гравюре XIX века">
    <figcaption>Божена Немцова (Барбара Панклова) · 1820–1862</figcaption>
  </figure>

  <p class="lead">«Бабушка» — книга, которую в Чехии называют просто «той самой»: её ставят рядом с «Бедными людьми» и «Хижиной дяди Тома», её героиня стала именем нарицательным, а её портрет до сих пор печатается на пятисоткроновой купюре. При этом ничего «книжного» в ней нет: один год из жизни простой старушки в чешской долине — пропущенный через детскую память, ясную и благодарную.</p>

  <p>Сюжет умещается в несколько строк: овдовев, бабушка оставляет силезскую деревушку и переезжает к дочери на Старую Белильню, чтобы помогать по хозяйству и растить внучат. Дальше — будни: четыре утра, прялка, гуси и корова, походы к леснику, именины, богомолье, гроза, жатва, свадьба. Из этих крупиц Немцова складывает портрет целого мира — крестьянской Чехии с её обычаями, песнями, поверьями и той нравственной крепостью, которую книжные люди любят назначать себе сами, а неб книжные просто имеют.</p>

  <p>Повесть написана по горячим следам: за «сюжет» отвечает реальная бабушка писательницы — Магдалена Новотна, а за место — долина у Ратиборжиц, где прошло детство Барборы Панкловой. Книга вышла в 1855 году и сразу стала своей: поколения чехов учились по ней, что значит «добрый человек», а некоторые бабушкины обычаи — например, сообщать пчёлам о смерти хозяйки — держались в чешских деревнях едва ли не до середины XX века.</p>

  <div class="note">
    <p>Перевод выполнен Фаиной Боголюбовой; деление на главы — по этому переводу, названия глав даны редакционно. Настоящее издание следует пражскому изданию «Альбатрос» (1978) с иллюстрациями Адольфа Кашпара, чьи картинки давно считаются каноническими для «Бабушки».</p>
  </div>

  <h2>Божена Немцова</h2>
  <p>Божена Немцова (настоящее имя — Барбора Панклова, 1820–1862) — первая большая чешская писательница и человек трагической судьбы. Дочь смотрителей имения в Ратиборжицах, воспитанница бабушки Магдалены, в семнадцать лет — жена чиновника, чья служба девять раз за тринадцать лет переносила семью с места на место. Из этих переездов выросла её главная школа: народные говоры, сказки, обряды и та долина, которую она потом описала в «Бабушке».</p>
  <p>Немцова записывала и пересказывала чешские и словацкие сказки (её «Народные сказки и сказания» читает каждое поколение), писала рассказы из деревенской жизни, дружила с передовыми людьми своего времени и находилась под надзором австрийской полиции. «Бабушка» вышла в 1855 году — за семь лет до смерти. Умерла писательница в Праге, сорока двух лет, в бедности и болезнях; её имя сегодня носит улица в каждом чешском городе, а портрет — пятисоткроновая купюра. Биографические подробности — в послесловии ниже.</p>

  <div class="afterword">
    <h2>Послесловие издания 1978 года</h2>
${afterHtml}
  </div>

  <nav class="ch-nav">
    <a class="prev" href="geroi.html"><span class="n-k">← Герои и места</span><span class="n-t">Кто есть кто в долине</span></a>
    <a class="next" href="${ch(1)}"><span class="n-k">К чтению →</span><span class="n-t">Глава первая · Приезд бабушки</span></a>
  </nav>
</main>
`
    + footT({ asset: "" });

  writeFileSync(path.join(PUB, "o-knige.html"), html);
}

/* ------------------------------------------------------------------ */
/* Запуск                                                              */
/* ------------------------------------------------------------------ */

mkdirSync(path.join(PUB, "assets"), { recursive: true });
mkdirSync(path.join(PUB, "assets", "img"), { recursive: true });

for (let n = 1; n <= 18; n++) chapterPage(n);
homePage();
geroiPage();
oknigePage();

console.log("Готово: 18 глав + index + geroi + o-knige");
console.log("Слов в повести:", totalWords.toLocaleString("ru"), "· чтение ≈", totalRead);
console.log("Послесловие:", afterParas.length, "абзацев; вступление:", forewordParas.length, "абзацев");
