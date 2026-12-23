import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const config = JSON.parse(fs.readFileSync("profile/config.json", "utf8"));
const out = "profile/cards";
fs.mkdirSync(out, { recursive: true });

const t = config.theme;
const esc = (v="") => String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

const css = `
<style>
  .bg{fill:${t.card};stroke:${t.border};stroke-width:2}
  .txt{font-family:Arial,sans-serif;fill:${t.text}}
  .muted{font-family:Arial,sans-serif;fill:${t.muted}}
  .blue{fill:none;stroke:${t.neon};stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .tube{stroke-dasharray:1;stroke-dashoffset:1;opacity:0;animation:draw 7s ease-in-out infinite}
  .tube2{stroke-dasharray:1;stroke-dashoffset:1;opacity:0;animation:draw 8s ease-in-out infinite;animation-delay:1.1s}
  .glow{filter:url(#glow)}
  .tile{fill:#101E35;stroke:${t.neon};stroke-opacity:.65;stroke-width:1.4}
  .pulse{animation:pulse 3s ease-in-out infinite}
  .typing{animation:fade 5s ease-in-out infinite}
  @keyframes draw{0%,8%{stroke-dashoffset:1;opacity:0}18%,72%{stroke-dashoffset:0;opacity:1}90%,100%{stroke-dashoffset:-1;opacity:0}}
  @keyframes pulse{0%,100%{opacity:.55}50%{opacity:1}}
  @keyframes fade{0%,15%{opacity:.25}35%,85%{opacity:1}100%{opacity:.25}}
  @media(prefers-reduced-motion:reduce){.tube,.tube2,.pulse,.typing{animation:none;opacity:1;stroke-dashoffset:0}}
</style>`;

function svg(title, width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs><filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  ${css}<rect x="2" y="2" width="${width-4}" height="${height-4}" rx="24" class="bg"/>
  <rect x="13" y="13" width="${width-26}" height="${height-26}" rx="18" class="blue tube glow" pathLength="1"/>
  ${body}</svg>`;
}
function save(name, title, w, h, body) {
  fs.writeFileSync(path.join(out, `${name}.svg`), svg(title,w,h,body), "utf8");
}
const heading = (s,x=34,y=49) => `<text x="${x}" y="${y}" class="txt" font-size="23" font-weight="700">${esc(s)}</text>`;
const dot = (x,y) => `<circle cx="${x}" cy="${y}" r="4" fill="${t.neon}" class="pulse glow"/>`;

// Hero/header: character is a real repository image, included in README beside the animated header card.
const hero = `
${heading("HELLO, I'M")}
<text x="35" y="112" class="txt glow" font-size="54" font-weight="800" letter-spacing="5">${esc(config.shortName || "SRUJAN")}</text>
<path d="M36 132 H560" class="blue tube2 glow" pathLength="1"/>
<text x="38" y="172" class="txt typing" font-size="23">${esc(config.name)}</text>
<text x="38" y="211" class="muted" font-size="18">${esc(config.role)}</text>
${dot(43,250)}<text x="60" y="256" class="muted" font-size="16">${esc(config.location)}</text>
<g transform="translate(690 88)" class="glow">
 <path d="M0 115 Q65 42 130 115" class="blue tube" pathLength="1"/>
 <rect x="38" y="65" width="62" height="43" rx="6" class="tile"/>
 <path d="M48 78 H90 M48 88 H78 M48 98 H85" class="blue tube2" pathLength="1"/>
 <path d="M69 108 V124 M49 124 H89" class="blue"/>
 <circle cx="69" cy="48" r="16" class="blue pulse"/>
 <path d="M69 28 V15 M49 48 H36 M89 48 H102" class="blue tube2" pathLength="1"/>
</g>`;
save("header","INTRODUCTION",1000,300,hero);

const aboutItems = (config.learning || []).map((s,i)=>`${dot(48,91+i*34)}<text x="72" y="${97+i*34}" class="txt" font-size="18">${esc(s)}</text>`).join("");
const aboutArt = `<g transform="translate(720 85)" class="glow">
 <path d="M0 85 Q60 35 120 85 L120 145 Q60 105 0 145 Z" class="blue tube" pathLength="1"/>
 <path d="M60 85 V145 M15 92 L48 112 M105 92 L72 112" class="blue tube2" pathLength="1"/>
 <path d="M18 22 H102 M28 8 H92" class="blue pulse"/>
</g>`;
save("about","ABOUT ME",1000,270,`${heading("CURRENTLY LEARNING")}${aboutItems}${aboutArt}`);

const skillItems = (config.skills || []).map((s,i)=>{
 const x=32+(i%4)*238, y=83+Math.floor(i/4)*58;
 return `<rect x="${x}" y="${y}" width="215" height="39" rx="11" class="tile"/>
 <rect x="${x}" y="${y}" width="215" height="39" rx="11" class="blue tube glow" pathLength="1" style="animation-delay:${(i%7)*.25}s"/>
 <circle cx="${x+18}" cy="${y+19}" r="5" fill="${t.neon}" class="pulse"/>
 <text x="${x+34}" y="${y+25}" class="txt" font-size="16">${esc(s)}</text>`;
}).join("");
const stackHeight = 105 + Math.ceil((config.skills||[]).length/4)*58;
save("stack","TECHNOLOGY STACK",1000,stackHeight,`${heading("TOOLS I WORK WITH")}${skillItems}`);

const projectItems = (config.projects||[]).map((p,i)=>{
 const x=32+(i%2)*468, y=82+Math.floor(i/2)*118;
 return `<rect x="${x}" y="${y}" width="438" height="96" rx="14" class="tile"/>
 <rect x="${x}" y="${y}" width="438" height="96" rx="14" class="blue tube2 glow" pathLength="1" style="animation-delay:${i*.35}s"/>
 <g transform="translate(${x+18} ${y+18})"><path d="M0 7 H18 L24 13 H45 V49 H0 Z" class="blue"/><path d="M7 24 H37 M7 33 H31" class="blue tube" pathLength="1"/></g>
 <text x="${x+78}" y="${y+27}" class="txt" font-size="18" font-weight="700">${esc(p.name)}</text>
 <text x="${x+78}" y="${y+50}" class="muted" font-size="12">${esc((p.description||"").slice(0,58))}</text>
 <text x="${x+78}" y="${y+76}" fill="${t.soft}" font-size="11">${esc(p.tech||"")}</text>`;
}).join("");
save("projects","FEATURED PROJECTS",1000,105+Math.ceil((config.projects||[]).length/2)*118,`${heading("SELECTED BUILDS")}${projectItems}`);

const links = `
<a href="${esc(config.linkedin)}"><rect x="35" y="82" width="275" height="68" rx="15" class="tile"/><rect x="35" y="82" width="275" height="68" rx="15" class="blue tube glow" pathLength="1"/><text x="75" y="124" class="txt" font-size="20">LINKEDIN ↗</text></a>
<a href="mailto:${esc(config.email)}"><rect x="350" y="82" width="275" height="68" rx="15" class="tile"/><rect x="350" y="82" width="275" height="68" rx="15" class="blue tube2 glow" pathLength="1"/><text x="390" y="124" class="txt" font-size="20">EMAIL ✉</text></a>
<a href="https://github.com/${esc(config.username)}"><rect x="665" y="82" width="275" height="68" rx="15" class="tile"/><rect x="665" y="82" width="275" height="68" rx="15" class="blue tube glow" pathLength="1"/><text x="705" y="124" class="txt" font-size="20">GITHUB ↗</text></a>`;
save("links","CONNECT WITH ME",1000,190,`${heading("LET'S CONNECT")}${links}`);

const footer = `<text x="35" y="112" class="txt glow" font-size="29" font-weight="700">${esc(config.footer)}</text><path d="M35 139 H965" class="blue tube2 glow" pathLength="1"/><text x="35" y="174" class="muted" font-size="15">Thanks for stopping by · ${esc(config.username)}</text>`;
save("footer","KEEP LEARNING. KEEP BUILDING.",1000,215,footer);

const projectMarkdown = (config.projects||[]).map(p=>`### ${esc(p.name)}\n${esc(p.description)}\n\n**Tech:** ${esc(p.tech)}\n\n[View repository](https://github.com/${esc(config.username)})`).join("\n\n");
const readme = `<!-- Generated from profile/config.json. -->\n<p align="center"><img src="profile/cards/header.svg" width="100%" alt="Animated electric blue neon introduction"/></p>\n<table><tr><td width="58%" valign="middle">\n\n# ${esc(config.name)}\n\n### ${esc(config.role)}\n\n📍 ${esc(config.location)}\n\nLearning by building practical projects and strengthening my software and data skills.\n\n[LinkedIn](${esc(config.linkedin)}) · [Email](mailto:${esc(config.email)}) · [GitHub](https://github.com/${esc(config.username)})\n\n</td><td width="42%" align="center"><img src="${esc(config.character)}" width="300" alt="Srujan's programmer character illustration"/></td></tr></table>\n<p align="center"><img src="profile/cards/about.svg" width="100%" alt="Animated about me card"/></p>\n<p align="center"><img src="profile/cards/stack.svg" width="100%" alt="Animated technology stack card"/></p>\n<p align="center"><img src="profile/cards/projects.svg" width="100%" alt="Animated featured projects card"/></p>\n\n${projectMarkdown}\n\n<p align="center"><img src="profile/cards/links.svg" width="100%" alt="Animated contact links"/></p>\n<p align="center"><img src="profile/cards/footer.svg" width="100%" alt="Animated neon footer"/></p>\n\n<!-- Live GitHub statistics can be added after confirming the cards render correctly. -->\n`;
fs.writeFileSync("README.md",readme,"utf8");
console.log("FULL ILLUSTRATED NEON PROFILE GENERATED");
console.log("Created: header, about, stack, projects, links, footer SVG cards");
console.log("Updated: README.md");
