# Database

Quill keeps its data in three services. Only the first is defined in this repository.

| Service | What it stores |
| --- | --- |
| **Convex** | The list of documents (title, owner, organization and starting content), who they are shared with, and uploaded images |
| **Liveblocks** | The text people write, page setup, comments and notifications |
| **Clerk** | Users, organizations and roles |

The most important thing to know is that **the text of a document is not in Convex**. Convex holds only the template a document started from. Later edits go to Liveblocks, so a Convex backup alone does not contain people's writing.

## How the records connect

```mermaid
erDiagram
    CLERK_USER ||--o{ DOCUMENTS : "ownerId"
    CLERK_ORGANIZATION |o--o{ DOCUMENTS : "organizationId"
    DOCUMENTS ||--o{ SHARES : "documentId"
    DOCUMENTS ||--o{ IMAGES : "documentId"
    DOCUMENTS ||--o| LIVEBLOCKS_ROOM : "_id is the room ID"

    DOCUMENTS {
        id _id
        number _creationTime
        string title
        string initialContent
        string ownerId
        string roomId
        string organizationId
        string linkRole
    }
    SHARES {
        id documentId
        string email
        string role
    }
    IMAGES {
        id documentId
        id storageId
        string uploadedBy
    }
    LIVEBLOCKS_ROOM {
        yjs content
        number leftMargin
        number rightMargin
        number topMargin
        number bottomMargin
        string pageSize
        string orientation
        threads comments
    }
```

These links cross between services, so nothing enforces them. For example, deleting a user in Clerk leaves their documents in Convex.

## The `documents` table

Each row is one document. All tables are defined in [`convex/schema.ts`](convex/schema.ts).

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `_id` | `Id<"documents">` | Automatic | Also used in the page URL and as the Liveblocks room ID |
| `_creationTime` | number | Automatic | Creation time in milliseconds, shown in the document list |
| `title` | string | Yes | Defaults to "Untitled" |
| `initialContent` | string | No | HTML from the chosen template. It is not updated after creation. |
| `ownerId` | string | Yes | Clerk user ID of the person who created it |
| `organizationId` | string | No | Clerk organization that was active at creation. Empty for personal documents. |
| `linkRole` | `viewer`, `commenter` or `editor` | No | What signed-in people with the link can do. Empty means the link gives no access. |
| `roomId` | string | No | Not used by any code |

### Indexes

| Index | On | Used for |
| --- | --- | --- |
| `by_owner_id` | `ownerId` | Listing personal documents |
| `by_organization_id` | `organizationId` | Listing an organization's documents |
| `search_title` | Full-text search on `title`, filtered by `ownerId` or `organizationId` | The search box |

## The `shares` table

Each row gives one email address a role in one document.

| Field | Type | Meaning |
| --- | --- | --- |
| `documentId` | `Id<"documents">` | The shared document |
| `email` | string | In lower case. The person doesn't need an account yet. |
| `role` | `viewer`, `commenter` or `editor` | What they can do |

It has two indexes: `by_document_id_and_email`, to find someone's role, and `by_email`, for the "Shared with me" list.

## The `images` table

Each row links one uploaded image to its document. The files themselves are in Convex file storage. Images added by URL aren't stored here.

| Field | Type | Meaning |
| --- | --- | --- |
| `documentId` | `Id<"documents">` | The document the image was uploaded to |
| `storageId` | `Id<"_storage">` | The file in Convex storage |
| `uploadedBy` | string | Clerk user ID of the uploader |

It has two indexes: `by_document_id`, to delete a document's images with it, and `by_storage_id`, to stop one file being attached twice.

Uploading takes three steps, handled by [`useImageUpload`](hook/useImageUpload.ts): ask for an upload address, send the file to it, then call `images.save`. PNG, JPEG, GIF and WebP files up to 10 MB are accepted, and `images.save` checks this again on the server.

## Queries and mutations

These are in [`convex/documents.ts`](convex/documents.ts). The `sharing` and `images` functions are in [`convex/sharing.ts`](convex/sharing.ts) and [`convex/images.ts`](convex/images.ts). "Manager" means the owner or an admin of the document's organization.

| Function | Kind | What it does | Who can call it |
| --- | --- | --- | --- |
| `get` | Query | Lists or searches documents, one page at a time | Signed-in users |
| `getById` | Query | Returns one document with the caller's role, or "Document not found" if it doesn't exist or they can't open it | Viewers and up |
| `getByIds` | Query | Returns the ID and title of several documents. Any that are missing or that the caller can't read are named "[Removed]". | Signed-in users |
| `create` | Mutation | Adds a document for the current user and active organization | Signed-in users |
| `updateById` | Mutation | Changes the title | Managers |
| `removeById` | Mutation | Deletes the document record, its shares and its uploaded images | Managers |
| `images.generateUploadUrl` | Mutation | Returns a short-lived address to upload a file to | Editors |
| `images.save` | Mutation | Attaches an uploaded file to the document and returns its address | Editors |
| `sharing.get` | Query | Returns the link role and the people with access | Managers. Others get `null`. |
| `sharing.invite` | Mutation | Gives an email address a role, or changes it | Managers |
| `sharing.remove` | Mutation | Removes an email address | Managers, or the person it belongs to |
| `sharing.setLinkRole` | Mutation | Sets or turns off access through the link | Managers |
| `sharing.listSharedWithMe` | Query | Lists documents shared with the caller's email address, one page at a time | Signed-in users |
| `sharing.getPeople` | Query | Returns who can be mentioned in comments | Commenters and up. Others get `null`. |

### Who can do what

A person's role in a document is the highest of these:

1. **Editor**, if they own it or it belongs to their active organization.
2. The role in `shares` for their email address.
3. The document's `linkRole`, if they are signed in.

Someone who gets none of these can't open it. An email address that Clerk reports as unverified is ignored.

"Its organization" always means the one the caller has active. Someone who belongs to an organization but is working in their personal account, or in another organization, doesn't get its access.

The rules are in `getRole` and `canManage`, in [`convex/access.ts`](convex/access.ts). Server code that calls these functions must pass the user's Clerk token, as [`getDocs`](actions/getDocs.ts) does.

### Which documents `get` returns

| Active organization | Result |
| --- | --- |
| Yes | Every document in that organization, whoever created it |
| No | Every document the user owns, **including** those they created in an organization |

Search follows the same rule.

## Identity

Convex reads the user from a Clerk token made with the JWT template named `convex`. [`convex/auth.config.ts`](convex/auth.config.ts) trusts the issuer in `JWT_ISSUER_URL`, which is set on the Convex deployment.

| Claim | Used for |
| --- | --- |
| `subject` | The user's ID, compared with `ownerId` |
| `email`, `email_verified` | Finding documents shared with the person |
| `org_id` | The active organization |
| `org_role` | Compared with the exact text `admin` |

Clerk's default role keys start with `org:`, as in `org:admin`. Check what your template sends: if it is `org:admin`, the comparison never matches and only owners can rename or delete.

## Liveblocks data

Each document has one Liveblocks room, whose ID is the document's `_id`. Types are in [`liveblocks.config.ts`](liveblocks.config.ts).

| Data | Details |
| --- | --- |
| Content | A Yjs document managed by the Liveblocks Tiptap extension |
| `leftMargin`, `rightMargin`, `topMargin`, `bottomMargin` | Page margins in pixels. All start at 56. Older documents have no top or bottom value, so the editor uses 56. |
| `pageSize`, `orientation` | One of the names in `PAGE_SIZES` in [`constant.ts`](constant.ts), such as `letter` or `a4`, and `portrait` or `landscape`. Both are missing until someone uses **Page setup**, and the editor then uses US Letter portrait. |
| Comments | Threads attached to selected text |
| User info | Name, avatar and cursor colour, set when the user joins |

Entry to a room is decided separately, in [`app/api/liveblocks-auth/route.ts`](app/api/liveblocks-auth/route.ts). It asks Convex for the person's role. Editors can change everything, commenters can read and write comments, and viewers can only read.

## Known gaps

- **Removing access isn't instant in an open tab.** A Liveblocks token that was already handed out works until it expires.
- **Image addresses are public.** They are long and can't be guessed, but anyone who has one can view that image without signing in.
- **Removing an image from the text keeps its file**, so that undo works. The file is deleted along with the document. An image copied into another document, including with **Make a copy**, stops working when the original document is deleted.
- **Deleting leaves the content behind.** `removeById` deletes the Convex record but not the Liveblocks room.
- **`roomId` is unused** and could be removed.

## Changing the schema

1. Edit [`convex/schema.ts`](convex/schema.ts).
2. With `bunx convex dev` running, the change is pushed and the types in `convex/_generated` are rebuilt. Commit those files, and don't edit them by hand.
3. Convex checks existing records against the new schema and rejects a push that doesn't fit. Add new fields as `v.optional(...)`, fill them in, then make them required.
4. Release with `bunx convex deploy`.
