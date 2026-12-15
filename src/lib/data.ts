import site from "../data/site.json";
import projects from "../data/projects.json";
import experience from "../data/experience.json";
import logos from "../data/logos.json";
import toolkit from "../data/toolkit.json";

export type Project = (typeof projects)[number];
export { site, projects, experience, logos, toolkit };
