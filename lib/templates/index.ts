import { Template } from "@/types";
import { work } from "@/lib/templates/work";
import { letters } from "@/lib/templates/letters";
import { education, personal } from "@/lib/templates/personal";

export const blankTemplate: Template = {
  id: "blank",
  label: "Blank document",
  initialContent: "",
};

/** In the order they appear in the gallery. Each category is one section. */
export const templates: Template[] = [
  ...letters,
  ...work,
  ...education,
  ...personal,
];

const featuredIds = [
  "resume",
  "meeting-notes",
  "project-proposal",
  "cover-letter",
  "report",
  "recipe",
];

/** Shown on the home page before the gallery is opened */
export const featuredTemplates = [
  blankTemplate,
  ...templates.filter(({ id }) => featuredIds.includes(id)),
];
