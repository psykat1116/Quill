# Quill

Quill is an online document editor for writing together. Several people can edit the same document at once, see each other's cursors, and leave comments. You choose who can view, comment or edit.

**Live site:** [quill-nu.vercel.app](https://quill-nu.vercel.app/)

![Quill: write documents together, in real time. A shared document shows two people's cursors and a comment.](public/Opengraph.png)

## Features

- **Real-time editing** with live cursors and an avatar for everyone in the document
- **Sharing** by email address or by link, with three roles: viewer, commenter and editor
- **Comments and mentions**, with an inbox for notifications
- **Rich text**: headings, fonts, colours, highlights, alignment, line height, lists, task lists, tables, quotes, code, superscript and subscript, links, dates, special characters and resizable images
- **Real pages** in 11 paper sizes, including US Letter, Legal, A3, A4 and A5, portrait or landscape, that print the same way they look
- **Page breaks** you add with Ctrl+Enter (Cmd+Enter on a Mac)
- **Full menus** for files, editing, viewing, inserting, formatting, tables and tools, with a list of **keyboard shortcuts** on Ctrl+/ (Cmd+/ on a Mac)
- **Zoom**, full screen and a **document outline** for moving between headings
- **Make a copy** of any document
- **Table tools** to add, delete, merge and split cells, rows and columns
- **Find and replace** with Ctrl+F (Cmd+F on a Mac), and a **word count** for the document or the selected text
- **Page margins** you drag on the rulers along the top and side, or pick from four presets, shared with everyone in the document
- **25 illustrated templates** for resumes, letters, work, education and personal plans, and a blank page
- **Personal, organization and shared documents**, with search by title
- **Export** to HTML, plain text or JSON, and to PDF through the browser's print dialog

## Built with

| Part | Technology |
| --- | --- |
| App | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript |
| Styling | [Tailwind CSS 4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com), Radix UI |
| Editor | [Tiptap 3](https://tiptap.dev) |
| Real-time editing and comments | [Liveblocks 3](https://liveblocks.io) |
| Database | [Convex](https://convex.dev) |
| Sign-in and organizations | [Clerk 7](https://clerk.com) |

## Getting started

You need [Node.js](https://nodejs.org) 22 or later, [Bun](https://bun.sh), and free accounts with Clerk, Convex and Liveblocks.

### 1. Install

```bash
git clone https://github.com/psykat1116/Quill.git
cd Quill
bun install
```

### 2. Set up Clerk

1. Create an application and turn on the sign-in methods you want.
2. Turn on **Organizations**.
3. Create a JWT template from the **Convex** preset. Keep the name `convex`, because the app asks for it by that name.
4. Add these claims to the template. Convex uses them to find an organization's documents and check for admins:

   ```json
   {
     "org_id": "{{org.id}}",
     "org_role": "{{org.role}}"
   }
   ```

5. Keep the preset's `email` and `email_verified` claims. Quill uses them to find documents shared with a person's email address.
6. Copy the template's **Issuer** URL for the next step.

### 3. Set up Convex

```bash
bunx convex dev
```

This creates a development deployment, pushes the schema and functions in [`convex/`](convex), and keeps them in sync while it runs. In the Convex dashboard, add an environment variable named `JWT_ISSUER_URL` with the Issuer URL from Clerk. The push fails until this is set.

### 4. Add environment variables

Create `.env.local` in the project root. Git ignores this file, so your keys stay out of the repository.

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_CONVEX_URL` | Convex dashboard, as the deployment URL. `convex dev` usually adds it for you. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk dashboard, under API keys |
| `CLERK_SECRET_KEY` | Clerk dashboard, under API keys |
| `LIVEBLOCK_SECRET_KEY` | Liveblocks dashboard, under API keys. Note the spelling: `LIVEBLOCK`, without an "S". |

`JWT_ISSUER_URL` belongs in Convex, not in this file.

### 5. Run it

Leave `bunx convex dev` running, and in a second terminal run:

```bash
bun run dev
```

Open [localhost:3000](http://localhost:3000).

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Starts the development server |
| `bun run build` | Builds for production. Needs `NEXT_PUBLIC_CONVEX_URL` to be set. |
| `bun run start` | Serves the production build |
| `bun run lint` | Runs ESLint |
| `bunx tsc --noEmit` | Checks types |
| `bunx convex dev` | Syncs `convex/` to your development deployment |

There are no automated tests yet.

## Project structure

```text
actions/      Functions that look up users and document names
app/          Pages, layout, the Liveblocks sign-in route and the comment highlight route
components/   Interface, grouped by area (auth, editor, home, navbar, tools, ui)
convex/       Database schema, queries and mutations
hook/         Shared React hooks
lib/          Templates, roles and small helpers
store/        App providers and shared editor state
constant.ts   Paper sizes and page measurements
proxy.ts      Clerk middleware
```

## Deploying

The live site runs on Vercel. To deploy your own copy:

1. Deploy the backend with `bunx convex deploy`, and set `JWT_ISSUER_URL` on the production deployment.
2. Import the repository into Vercel and add the four variables from step 4, using production keys.

## More documentation

- [DESIGNDOC.md](DESIGNDOC.md): how the parts fit together, and why
- [DATABASE.md](DATABASE.md): the schema, queries and access rules
