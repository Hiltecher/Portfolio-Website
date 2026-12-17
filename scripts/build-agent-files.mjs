// Writes public/index.md, public/llms.txt and the /.well-known discovery files from src/data/*.json,
// so agents get the same content as the page.
// Runs before every build (npm run build) and can be run alone: node scripts/build-agent-files.mjs
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const read = (f) => JSON.parse(readFileSync(fileURLToPath(new URL(`../src/data/${f}.json`, import.meta.url)), "utf8"));
const write = (f, s) => {
  const path = fileURLToPath(new URL(`../public/${f}`, import.meta.url));
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, s);
};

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

// Agent skill: how to answer questions about Mano from this site. The index carries its digest, so both are written together.
const SKILL = "mano-portfolio";
const skill = `---
name: ${SKILL}
description: Answer questions about ${site.fullName}, a ${site.title.toLowerCase()} in ${site.location}, using the portfolio at ${ORIGIN}. Covers projects, experience, skills and how to get in touch.
---

# ${site.fullName}: portfolio

Use this when someone asks about ${site.fullName}'s work, experience, skills or contact details.

## Where the content lives

- ${ORIGIN}/index.md is the whole portfolio as one markdown page: contact, selected work, toolkit, experience and side projects. Requesting ${ORIGIN}/ with \`Accept: text/markdown\` returns the same page.
- ${ORIGIN}/llms.txt is a short index of links.
- ${ORIGIN}/assets/cv.pdf is the CV.

## Guidance

- Quote facts from index.md rather than inferring them; if something isn't there, say so.
- For contact, give the email (${site.email}) or the LinkedIn link listed in index.md.
- Project links (GitHub, live sites) are listed under each project.
`;
const sha256 = (s) => `sha256:${createHash("sha256").update(s).digest("hex")}`;
const skillUrl = `${ORIGIN}/.well-known/agent-skills/${SKILL}/SKILL.md`;
const skillsIndex = {
  $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
  skills: [
    {
      name: SKILL,
      type: "skill-md",
      description: `Answer questions about ${site.fullName}'s projects, experience, skills and contact details from the portfolio.`,
      url: skillUrl,
      digest: sha256(skill),
    },
  ],
};

// ARD capability manifest: lists only what really exists on the site
const HOST = new URL(ORIGIN).host;
const aiCatalog = {
  specVersion: "1.0",
  host: { displayName: site.fullName, identifier: `did:web:${HOST}` },
  entries: [
    {
      identifier: `urn:air:${HOST}:content:portfolio`,
      displayName: `${site.fullName}: portfolio (markdown)`,
      description: "The whole portfolio as one markdown page: contact, projects, toolkit, experience and side projects.",
      type: "text/markdown",
      url: `${ORIGIN}/index.md`,
      representativeQueries: [
        `what has ${site.fullName} built`,
        `${site.fullName} work experience`,
        `how do I contact ${site.fullName}`,
        `what skills does ${site.fullName} have`,
      ],
    },
    {
      identifier: `urn:air:${HOST}:skill:${SKILL}`,
      displayName: "Portfolio agent skill",
      description: `Agent skill for answering questions about ${site.fullName} from this site.`,
      type: "text/markdown",
      url: skillUrl,
      representativeQueries: [`answer questions about ${site.fullName}`, `summarise ${site.fullName}'s portfolio`],
    },
    {
      identifier: `urn:air:${HOST}:content:llms-txt`,
      displayName: "llms.txt",
      description: "Short index of the portfolio, CV and profile links.",
      type: "text/plain",
      url: `${ORIGIN}/llms.txt`,
      representativeQueries: [`${site.fullName} CV`, `${site.fullName} GitHub and LinkedIn`],
    },
  ],
};

write("index.md", md);
write("llms.txt", llms);
write(`.well-known/agent-skills/${SKILL}/SKILL.md`, skill);
write(".well-known/agent-skills/index.json", JSON.stringify(skillsIndex, null, 2) + "\n");
write(".well-known/ai-catalog.json", JSON.stringify(aiCatalog, null, 2) + "\n");
console.log("agent files written");
