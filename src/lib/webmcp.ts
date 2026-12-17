// WebMCP: exposes the portfolio to AI agents in the browser as read-only tools plus section navigation.
// https://webmachinelearning.github.io/webmcp/
import { experience, projects, site, toolkit } from "./data";
import { scrollToTarget } from "./motion";

type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
};
type ModelContext = { registerTool: (tool: Tool, options?: { signal?: AbortSignal }) => Promise<void> | void };

const SECTIONS = ["top", "about", "work", "toolkit", "experience", "outside", "contact"] as const;
const reply = (data: unknown) => ({ content: [{ type: "text", text: typeof data === "string" ? data : JSON.stringify(data, null, 2) }] });
const absolute = (url: string) => new URL(url, location.origin).href;

const tools: Tool[] = [
  {
    name: "get_profile",
    description: `Who ${site.fullName} is: title, location, summary and contact links (email, GitHub, LinkedIn, CV).`,
    inputSchema: { type: "object", properties: {} },
    execute: async () =>
      reply({
        name: site.fullName,
        title: site.title,
        location: site.location,
        summary: site.tagline,
        email: site.email,
        links: site.links.map((l) => ({ label: l.label, url: absolute(l.url) })),
      }),
  },
  {
    name: "list_projects",
    description: `${site.fullName}'s projects with role, year, description, tags and links. "work" is engineering projects; "outside" is side ventures (sim racing league, YouTube channel, design agency).`,
    inputSchema: {
      type: "object",
      properties: { category: { type: "string", enum: ["work", "outside", "all"], description: "Which projects to list. Defaults to all." } },
    },
    execute: async ({ category = "all" }) =>
      reply(
        projects
          .filter((p) => category === "all" || p.category === (category === "work" ? "projects" : "outside"))
          .map(({ title, status, year, role, description, tags, links }) => ({ title, status, year, role, description, tags, links })),
      ),
  },
  {
    name: "get_experience",
    description: `${site.fullName}'s work history (period, role, organisation, summary) and toolkit of skills.`,
    inputSchema: { type: "object", properties: {} },
    execute: async () => reply({ experience, toolkit }),
  },
  {
    name: "go_to_section",
    description: "Scroll the page to a section of the portfolio.",
    inputSchema: {
      type: "object",
      properties: { section: { type: "string", enum: SECTIONS, description: "Section to scroll to." } },
      required: ["section"],
    },
    execute: async ({ section }) => {
      if (!SECTIONS.includes(section as (typeof SECTIONS)[number])) return reply(`Unknown section. Use one of: ${SECTIONS.join(", ")}.`);
      scrollToTarget(`#${section}`);
      return reply(`Scrolled to #${section}.`);
    },
  },
];

/** Registers the tools if the browser supports WebMCP. Returns a function that unregisters them. */
export function registerWebMcpTools() {
  const mc = ((document as unknown as { modelContext?: ModelContext }).modelContext ??
    (navigator as unknown as { modelContext?: ModelContext }).modelContext);
  if (!mc?.registerTool) return () => {};
  const controller = new AbortController();
  for (const tool of tools) {
    Promise.resolve(mc.registerTool(tool, { signal: controller.signal })).catch(() => {});
  }
  return () => controller.abort();
}
