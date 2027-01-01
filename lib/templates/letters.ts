import { Template } from "@/types";
import {
  bold,
  bullets,
  gap,
  h1,
  h2,
  h3,
  line,
  p,
  picture,
  text,
} from "@/lib/templates/html";

const SERIF = "Georgia";
const MUTED = "#64748b";
const CORAL = "#c2410c";
const GREEN = "#047857";
const BLUE = "#1d4ed8";

const letter = (body: string[]) =>
  [
    p("[Date]", { color: MUTED }),
    gap,
    p("[Recipient’s name]"),
    p("[Job title, company]"),
    p("[Address]"),
    gap,
    ...body,
  ].join("");

export const letters: Template[] = [
  {
    id: "resume",
    label: "Resume",
    category: "Resumes and letters",
    initialContent: [
      picture("portrait", "Portrait, to replace with your photo", 112),
      h1("[Your name]", { align: "center", font: SERIF, size: 34 }),
      p("[City] · [Phone] · [Email] · [Website]", {
        align: "center",
        color: MUTED,
      }),
      line,
      h2("Experience", { font: SERIF }),
      p(`${bold("[Job title]")}, [Company]`),
      p("[Month Year] to present", { color: MUTED }),
      bullets([
        "[What you improved, and by how much]",
        "[A project you led, and its result]",
        "[A responsibility that fits the job you want]",
      ]),
      p(`${bold("[Job title]")}, [Company]`),
      p("[Month Year] to [Month Year]", { color: MUTED }),
      bullets([
        "[An achievement with a number in it]",
        "[Something you built, fixed or started]",
      ]),
      h2("Education", { font: SERIF }),
      p(`${bold("[Degree]")}, [School], [Year]`),
      h2("Skills", { font: SERIF }),
      p("[Skill] · [Skill] · [Skill] · [Skill] · [Skill]"),
    ].join(""),
  },
  {
    id: "resume-modern",
    label: "Modern resume",
    category: "Resumes and letters",
    initialContent: [
      picture("modern-resume", "Header with a portrait"),
      h1("[Your name]", { color: CORAL, size: 40 }),
      p("[The job you do, in a few words]", { size: 20, color: MUTED }),
      p("[Email]  |  [Phone]  |  [Portfolio]"),
      h3("PROFILE", { color: CORAL }),
      p(
        "[Two sentences about what you do best and the kind of work you are looking for.]",
      ),
      h3("WORK", { color: CORAL }),
      p(`${bold("[Company]")}  ${text("[Year] to now", { color: MUTED })}`),
      p("[Job title]"),
      bullets(["[Result you are proud of]", "[Tools or methods you used]"]),
      p(`${bold("[Company]")}  ${text("[Year] to [Year]", { color: MUTED })}`),
      p("[Job title]"),
      bullets(["[Result you are proud of]", "[Team you worked with]"]),
      h3("PROJECTS", { color: CORAL }),
      p(`${bold("[Project]")}: [what it does and your part in it]`),
      h3("EDUCATION", { color: CORAL }),
      p(`${bold("[Degree]")}, [School]  ${text("[Year]", { color: MUTED })}`),
    ].join(""),
  },
  {
    id: "cover-letter",
    label: "Cover letter",
    category: "Resumes and letters",
    initialContent: [
      picture("leaves", "Green leaves and a yellow flower"),
      h1("[Your name]", { color: GREEN, size: 32 }),
      p("[Phone] · [Email]", { color: MUTED }),
      line,
      letter([
        p("Dear [Hiring manager’s name],"),
        gap,
        p(
          "I’m applying for the [job title] role at [company]. [One sentence on why this company interests you.]",
        ),
        gap,
        p(
          "In my current role at [company], I [achievement that matches the job]. Before that, I [second achievement]. Both taught me [skill the job needs].",
        ),
        gap,
        p(
          "I’d welcome the chance to talk about how I can help with [a goal or project from the job advert]. Thank you for your time.",
        ),
        gap,
        p("Sincerely,"),
        p("[Your name]"),
      ]),
    ].join(""),
  },
  {
    id: "business-letter",
    label: "Business letter",
    category: "Resumes and letters",
    initialContent: [
      picture("skyline", "City skyline"),
      h2("[Your company]", { color: BLUE, size: 26 }),
      p("[Address] · [Phone] · [Website]", { color: MUTED }),
      line,
      letter([
        p(bold("Re: [Subject]")),
        gap,
        p("Dear [Recipient’s name],"),
        gap,
        p("[Say why you are writing in the first sentence.]"),
        gap,
        p("[Give the details they need, such as dates, amounts or documents.]"),
        gap,
        p("[Say what should happen next, and by when.]"),
        gap,
        p("Yours sincerely,"),
        gap,
        p("[Your name]"),
        p("[Your job title]"),
      ]),
    ].join(""),
  },
  {
    id: "recommendation-letter",
    label: "Recommendation letter",
    category: "Resumes and letters",
    initialContent: [
      picture("laurel", "Award rosette with a star"),
      letter([
        p("Dear [Recipient’s name],"),
        gap,
        p(
          "I’m pleased to recommend [name] for [role or program]. I have known [name] for [length of time] as their [manager, teacher or colleague].",
        ),
        gap,
        p(
          "[Name] stands out for [quality]. For example, [a specific moment that shows it, and what came of it].",
        ),
        gap,
        p(
          "[Name] also works well with others. [A short example involving a team or class.]",
        ),
        gap,
        p(
          "I’m confident that [name] will do well. Please contact me at [phone or email] if you have any questions.",
        ),
        gap,
        p("Sincerely,"),
        p("[Your name]"),
        p("[Your job title and organization]"),
      ]),
    ].join(""),
  },
  {
    id: "resignation-letter",
    label: "Resignation letter",
    category: "Resumes and letters",
    initialContent: [
      picture("sunrise", "Sunrise over hills"),
      letter([
        p("Dear [Manager’s name],"),
        gap,
        p(
          "I’m writing to let you know that I’m resigning from my position as [job title]. My last day will be [date].",
        ),
        gap,
        p(
          "Thank you for the opportunities I’ve had here. I’ve especially valued [something you learned or enjoyed].",
        ),
        gap,
        p(
          "Before I leave, I’ll finish [current work] and help hand over my other tasks.",
        ),
        gap,
        p("Best wishes,"),
        p("[Your name]"),
      ]),
    ].join(""),
  },
  {
    id: "letter",
    label: "Personal letter",
    category: "Resumes and letters",
    initialContent: [
      picture("flowers", "Pink flowers"),
      p("[Date]", { align: "right", color: MUTED, font: SERIF }),
      gap,
      h2("Dear [name],", { font: SERIF, size: 28 }),
      gap,
      p("[How are you? Mention the last time you spoke or met.]", {
        font: SERIF,
        size: 18,
      }),
      gap,
      p("[Share your news.]", { font: SERIF, size: 18 }),
      gap,
      p("[Ask about theirs, or suggest when to meet.]", {
        font: SERIF,
        size: 18,
      }),
      gap,
      p("With love,", { font: SERIF, size: 18 }),
      p("[Your name]", { font: SERIF, size: 18 }),
    ].join(""),
  },
];
