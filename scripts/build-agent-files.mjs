// Writes public/index.md and public/llms.txt from src/data/*.json so agents get the same content as the page.
// Runs before every build (npm run build) and can be run alone: node scripts/build-agent-files.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const read = (f) => JSON.parse(readFileSync(fileURLToPath(new URL(`../src/data/${f}.json`, import.meta.url)), "utf8"));
const write = (f, s) => writeFileSync(fileURLToPath(new URL(`../public/${f}`, import.meta.url)), s);

const ORIGIN = "https://manomanikandan.dev";
const site = read("site");
const projects = read("projects");
const experience = read("experience");
const toolkit = read("toolkit");
const abs = (u) => (u.startsWith("http") ? u : `${ORIGIN}/${u.replace(/^\//, "")}`);

const projectBlock = (p) =>
  [
    `### ${p.title}`,
    `${p.status}, ${p.year}. ${p.role}.`,
    "",
    p.description,
    "",
    `Tags: ${p.tags.join(", ")}`,
    ...p.links.map((l) => `- [${l.label}](${l.url})`),
  ].join("\n");

const md = `# ${site.fullName}

${site.title}. ${site.location}.

${site.tagline}

## Contact

- Email: ${site.email}
${site.links.map((l) => `- [${l.label}](${abs(l.url)})`).join("\n")}

## Selected work

${projects.filter((p) => p.category === "projects").map(projectBlock).join("\n\n")}

## Toolkit

${toolkit.map((g) => `- ${g.group}: ${g.items.join(", ")}`).join("\n")}

## Experience

${experience.map((e) => `- ${e.period}: ${e.title}, ${e.org}. ${e.note}`).join("\n")}

## Outside the office

${projects.filter((p) => p.category === "outside").map(projectBlock).join("\n\n")}
`;

const llms = `# ${site.fullName}

> ${site.title} based in ${site.location}. Portfolio of embedded, simulation and web projects.

- [Portfolio as markdown](${ORIGIN}/index.md): the whole site in one page
- [CV (PDF)](${ORIGIN}/assets/cv.pdf)
${site.links.filter((l) => l.url.startsWith("http")).map((l) => `- [${l.label}](${l.url})`).join("\n")}
`;

write("index.md", md);
write("llms.txt", llms);
console.log("agent files written");
