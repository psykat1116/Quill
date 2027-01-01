import {
  Braces,
  CodeXml,
  Copy,
  Download,
  FilePen,
  FilePlus,
  FileText,
  FileType,
  FolderOpen,
  Link2,
  Printer,
  Settings2,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";

import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import { useAccess } from "@/hook/useAccess";
import { usePageSetup } from "@/hook/usePageSetup";
import { savePageSetup } from "@/lib/page-setup-copy";
import { useEditorStore } from "@/store/useEditorStore";
import { MenubarSeparator } from "@/components/ui/menubar";
import { MenuItem, SubMenu } from "@/components/navbar/menus/MenuParts";

/** Comments belong to the original, so their marks shouldn't be copied */
const removeCommentMarks = (html: string) => {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  body
    .querySelectorAll("[data-lb-thread-id]")
    .forEach((mark) => mark.replaceWith(...mark.childNodes));
  return body.innerHTML;
};

/** Pictures from templates have no website in their address, so add it */
const addOrigin = (html: string) =>
  html.replaceAll('src="/', `src="${window.location.origin}/`);

const FileMenu = ({ document: doc }: { document: Doc<"documents"> }) => {
  const router = useRouter();
  const { canEdit, canManage } = useAccess();
  const pageSetup = usePageSetup();
  const create = useMutation(api.documents.create);
  const { editor, setDialog } = useEditorStore();
  const title = doc.title || "Untitled";

  const onNew = () => {
    create({ title: "Untitled document", initialContent: "" })
      .then((id) => router.push(`/document/${id}`))
      .catch(() => {
        toast.error("Couldn't create the document. Please try again.");
      });
  };

  const onCopy = () => {
    if (!editor) return;
    create({
      title: `Copy of ${title}`,
      initialContent: removeCommentMarks(editor.getHTML()),
    })
      .then((id) => {
        savePageSetup(id, pageSetup);
        router.push(`/document/${id}`);
        toast.success("This is your copy");
      })
      .catch(() => {
        toast.error("Couldn't copy the document. Please try again.");
      });
  };

  const onCopyLink = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => toast.success("Link copied"))
      .catch(() => toast.error("Couldn't copy the link."));
  };

  const download = (content: string, type: string, extension: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <MenuItem icon={FilePlus} onSelect={onNew}>
        New document
      </MenuItem>
      <MenuItem icon={FolderOpen} onSelect={() => router.push("/")}>
        All documents
      </MenuItem>
      <MenuItem icon={Copy} disabled={!editor} onSelect={onCopy}>
        Make a copy
      </MenuItem>
      <MenubarSeparator />
      {canManage && (
        <MenuItem icon={UserPlus} onSelect={() => setDialog("share")}>
          Share
        </MenuItem>
      )}
      <MenuItem icon={Link2} onSelect={onCopyLink}>
        Copy link
      </MenuItem>
      <SubMenu icon={Download} label="Download" disabled={!editor}>
        <MenuItem icon={FileType} onSelect={() => window.print()}>
          PDF (.pdf)
        </MenuItem>
        <MenuItem
          icon={CodeXml}
          onSelect={() => download(addOrigin(editor!.getHTML()), "text/html", "html")}
        >
          Web page (.html)
        </MenuItem>
        <MenuItem
          icon={FileText}
          onSelect={() => download(editor!.getText(), "text/plain", "txt")}
        >
          Plain text (.txt)
        </MenuItem>
        <MenuItem
          icon={Braces}
          onSelect={() =>
            download(
              JSON.stringify(editor!.getJSON()),
              "application/json",
              "json"
            )
          }
        >
          JSON (.json)
        </MenuItem>
      </SubMenu>
      {canManage && (
        <>
          <MenubarSeparator />
          <MenuItem icon={FilePen} onSelect={() => setDialog("rename")}>
            Rename
          </MenuItem>
          <MenuItem
            icon={Trash2}
            variant="destructive"
            onSelect={() => setDialog("remove")}
          >
            Delete
          </MenuItem>
        </>
      )}
      <MenubarSeparator />
      {canEdit && (
        <MenuItem icon={Settings2} onSelect={() => setDialog("page-setup")}>
          Page setup
        </MenuItem>
      )}
      <MenuItem icon={Printer} keys="P" onSelect={() => window.print()}>
        Print
      </MenuItem>
    </>
  );
};

export default FileMenu;
