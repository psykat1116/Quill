import {
  AnchoredThreads,
  FloatingComposer,
  FloatingThreads,
} from "@liveblocks/react-tiptap";
import { Editor } from "@tiptap/react";
import { useThreads, ClientSideSuspense } from "@liveblocks/react/suspense";

import { useAccess } from "@/hook/useAccess";
import { useGuestComment } from "@/hook/useGuestComment";
import { useViewStore } from "@/store/useViewStore";

const Threads = ({ editor }: { editor: Editor | null }) => {
  const zoom = useViewStore((state) => state.zoom);
  const { canEdit } = useAccess();
  const addGuestComment = useGuestComment(editor);
  const { threads } = useThreads({ query: { resolved: false } });

  return (
    <ClientSideSuspense fallback={null}>
      {/* The key makes threads find their place again after zooming */}
      <div key={zoom} className="anchored-threads">
        <AnchoredThreads editor={editor} threads={threads} />
      </div>
      <FloatingThreads
        editor={editor}
        threads={threads}
        className="floating-threads"
      />
      <FloatingComposer
        editor={editor}
        className="floating-composer"
        onComposerSubmit={(comment, event) => {
          if (canEdit) return;
          event.preventDefault();
          addGuestComment(comment);
        }}
      />
    </ClientSideSuspense>
  );
};

export default Threads;
