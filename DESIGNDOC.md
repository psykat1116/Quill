# Design document

This document explains how Quill is put together and why. For setup, see [README.md](README.md). For the schema and access rules, see [DATABASE.md](DATABASE.md).

## What Quill is for

Quill lets a small team write a document together in the browser. The design aims for three things:

- Edits, cursors and comments reach everyone right away.
- A document belongs to a person or to an organization. Other people can open it only if it is shared with them, and only do what their role allows.
- There are no servers of our own to run. Hosted services handle sign-in, storage and syncing.

## Overview

```mermaid
flowchart LR
    Browser["Browser<br/>React and Tiptap"]
    Next["Next.js<br/>pages and auth route"]
    Clerk["Clerk<br/>users and organizations"]
    Convex["Convex<br/>document list"]
    Liveblocks["Liveblocks<br/>text, page setup, comments"]

    Browser -->|sign in| Clerk
    Browser -->|list, create, rename, delete| Convex
    Browser -->|edit and comment| Liveblocks
    Browser -->|load page, ask to join a room| Next
    Next -->|check user| Clerk
    Next -->|look up document| Convex
    Next -->|grant access| Liveblocks
```

The browser talks to Convex and Liveblocks directly. Next.js serves the pages and handles the steps that need a secret key.

## How it works

### Signing in

[`ConvexClientProvider`](store/ConvexClientProvider.tsx) wraps the whole app and shows one of three things: a skeleton of the page, the sign-in page, or the app. There is no separate sign-in URL. Someone who opens a document link while signed out isn't admitted to the document.

[`AuthScreen`](components/auth/AuthScreen.tsx) covers both sign-in and sign-up. An email address Clerk doesn't recognize leads to creating an account on the same page.

[`proxy.ts`](proxy.ts) makes the Clerk session available on the server. It doesn't block any routes, so each route and Convex function has to do its own checks.

### Opening a document

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js
    participant C as Convex
    participant L as Liveblocks

    B->>N: Open /document/ID
    N->>C: Load the document record
    N-->>B: Page with title and starting content
    B->>N: POST /api/liveblocks-auth
    N->>C: Find the person's role
    alt Viewer, commenter or editor
        N->>L: Authorize that role for this room
        N-->>B: Access token
        B->>L: Join the room
    else Anyone else
        N-->>B: Refused
    end
```

The document's ID is also its Liveblocks room ID, so no lookup is needed between the two.

### Sharing and roles

| Role | Can do |
| --- | --- |
| Viewer | Read, print, download and copy |
| Commenter | The same, and write comments |
| Editor | The same, and change the text and page setup |

The owner and admins of the document's organization can also rename, share and delete it. Members of the organization are editors. Everyone else gets a role through their email address or the link, as described in [DATABASE.md](DATABASE.md#who-can-do-what).

Servers enforce these rules. Convex checks the role in every function, and Liveblocks gets a token that only allows what the role does. In the browser, [`useAccess`](hook/useAccess.tsx) only decides which buttons to show.

- **Changing a role takes effect at once in Quill.** The page reconnects with new permissions. A Liveblocks token that was already handed out keeps working until it expires.
- **People who can't edit never start a room.** The template is added by the first editor, and offline copies are off for everyone else, so their browser has no changes of its own to save.
- **No invitation is sent.** The owner copies the link and sends it.

### Editing

[`Editor.tsx`](components/editor/Editor.tsx) sets up Tiptap and its extensions. The Liveblocks extension syncs the text using Yjs, which merges edits made at the same time. A few choices here matter:

- **Undo and redo come from Liveblocks.** Tiptap's own history is turned off, because it isn't aware of other people's edits.
- **The template fills a room only once.** `initialContent` is used the first time a room is opened. After that, the text comes from Liveblocks.
- **Links and underline are registered separately.** Tiptap 3 bundles both in StarterKit, so they are turned off there to avoid duplicates.
- **Images keep the node name `image`.** The resize extension now calls its node `imageResize`. Using that name would leave images in older documents without resizing.
- **Pages are drawn, not stored.** [`pagination.ts`](components/extension/pagination.ts) measures the text and adds empty space where a page ends. That space is a decoration, so it is never saved or sent to other people. Long paragraphs split between lines and tables split between rows. Printing uses the same breaks.
- **Manual page breaks are stored.** [`page-break.ts`](components/extension/page-break.ts) adds them to the text as their own block, and `pagination.ts` moves whatever follows to the next page. In a list or table, the break goes after the whole list or table.
- **Search highlights are also decorations.** [`search.ts`](components/extension/search.ts) keeps the matches in the editor's state, so other people don't see them. Replacing text is an ordinary edit.
- **Font size and line height are our own extensions**, in [`components/extension/`](components/extension).
- **Zoom scales the finished page.** Zooming the layout itself would round text sizes differently, so lines and page breaks would depend on each person's zoom level.

The toolbar and menus sit outside the editor component, so they reach it through a small Zustand store, [`useEditorStore`](store/useEditorStore.ts). The editor writes itself to the store on every change, which also keeps button states up to date.

- **Menus** are in [`components/navbar/menus`](components/navbar/menus), one file each. A menu only renders while it is open, so it adds nothing to the cost of typing.
- **Dialogs** that several places can open, such as the link dialog, are in [`EditorDialogs`](components/editor/EditorDialogs.tsx). Buttons and menus open them through the store.
- **View settings** are in [`useViewStore`](store/useViewStore.ts), saved in the browser.
- **Make a copy** creates a document whose starting content is the current text, without comments. The page setup is kept in the browser tab until the copy's room is created.

### Comments and mentions

Liveblocks provides the comment threads and the notification inbox. On wide screens, threads sit beside the text. At 640px and below, they float over it.

[`Room.tsx`](components/editor/Room.tsx) supplies names and avatars for mentions. The first time someone types @, it loads the document's owner, the people it is shared with and, for organization members, the rest of the organization, through [`getPeople`](actions/getUsers.ts).

The highlight under a comment is part of the document's text, which commenters can't change. For them, the browser sends the position of the selected text to [`/api/comment-mark`](app/api/comment-mark/route.ts). That route checks the role and that the person wrote the comment, then adds the highlight and nothing else.

### Templates

Templates are HTML, written with the small helpers in [`lib/templates`](lib/templates). They use only what the editor supports, so everything in them can be edited. The gallery draws each preview from the template itself, so there are no previews to keep up to date. Their illustrations are drawn for Quill and kept in [`public/illustrations`](public/illustrations). Don't rename or delete these files, because documents made from a template link to them. To add a template, add it to a file in that folder.

### Finding documents

The home page lists documents ten at a time from Convex, either the person's own or those shared with their email address. The search text is kept in the URL, so a search can be reloaded or shared.

## Where state lives

| State | Kept in |
| --- | --- |
| Document text, page setup, margins, comments | Liveblocks |
| Titles, ownership, sharing and uploaded images | Convex |
| Session, active organization, roles | Clerk |
| Search text, and which list is shown | The URL |
| Current editor and open document dialogs | Zustand |
| Zoom, outline, rulers and other view settings | The browser's local storage |
| Open dialogs and unsaved input | React component state |

## Main decisions

| Decision | Benefit | Cost |
| --- | --- | --- |
| Keep text in Liveblocks and the document list in Convex | Each service does what it is good at, and there is no syncing code to maintain | Text can't be searched or backed up through Convex, and deleting has to happen in two places |
| Use the document ID as the room ID | The two can't get out of step | A document can't move to another room |
| Work out roles in one Convex file, and use them everywhere | The page, text, comments and images always follow the same rules | Every check needs a database lookup |
| Share with an email address, not an account | People can be added before they sign up | Access is lost if they change their email address |
| Export in the browser | No server work | PDF output depends on the browser's print dialog |
| Draw pages at their real size, 96 pixels to the inch | The screen, ruler and printed page all match | Small screens have to scroll sideways |

## Interface

- **Typeface:** Poppins, loaded through `next/font`.
- **Logo:** a letter Q whose tail is a feather. `public/logo.svg` is for light backgrounds and `public/logo-light.svg` for dark ones. The browser tab icon, `app/icon.svg`, is a simpler drawing that stays clear at 16px.
- **Brand colours:** navy and pink from the logo, with cyan as an accent. They are defined as `brand-*` in [`app/globals.css`](app/globals.css). The pink is darker than the logo's so that white text on it is readable.
- **Components:** shadcn/ui, in [`components/ui`](components/ui). These are our own copies and can be edited.
- **Layout:** white bars over a pale grey canvas, thin borders, and blue only for actions and active states.
- **Toolbar:** every tool uses `ToolbarButton` or `ToolbarMenu`, in [`components/tools`](components/tools), so each has a label and menus return focus to the text.
- **Loading:** skeletons in [`components/skeletons`](components/skeletons) mirror each page, so nothing jumps when the content arrives.
- **Error and not-found pages** share [`StatusPage`](components/StatusPage.tsx).
- **Theme:** light only. Dark values exist in the stylesheet, but nothing turns them on.
- **Printing:** the toolbar, ruler and menus are hidden with `print:` styles, leaving only the page.
- **Cursor colours:** worked out from the person's name, so they stay the same between visits.

## Known limitations

- **Page setup covers the whole document.** One document can't mix portrait and landscape pages.
- **Images and table rows taller than a page** run across the gap between pages.
- **Documents opened by link aren't listed** under "Shared with me". Only those shared with an email address are.
- **Searching "Shared with me" filters page by page**, so a page of results can hold fewer than ten.
- **Offline support is experimental.** It relies on the Liveblocks option `offlineSupport_experimental`.
- **There are no automated tests.**
- **Database gaps**, such as text left behind after deletion, are listed in [DATABASE.md](DATABASE.md#known-gaps).

## Possible next steps

1. Delete the Liveblocks room along with its document.
2. Send an email when a document is shared.
3. Add tests, starting with who can open, rename and delete a document.
