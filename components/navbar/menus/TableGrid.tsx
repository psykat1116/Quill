import { useState } from "react";

import { useEditorStore } from "@/store/useEditorStore";
import { MenuGrid } from "@/components/navbar/menus/MenuParts";

const SIZE = 8;

/** Point at a square to choose how many rows and columns a new table has */
const TableGrid = () => {
  const { editor } = useEditorStore();
  const [last, setLast] = useState(-1);

  const getColumn = (index: number) => index % SIZE;
  const getRow = (index: number) => Math.floor(index / SIZE);

  return (
    <>
      <MenuGrid
        columns={SIZE}
        count={SIZE * SIZE}
        onFocusChange={setLast}
        getLabel={(i) => `${getRow(i) + 1} rows, ${getColumn(i) + 1} columns`}
        getClassName={(i, focused) =>
          getRow(i) <= getRow(focused) && getColumn(i) <= getColumn(focused)
            ? "rounded-sm border border-primary bg-blue-100 focus:bg-blue-200"
            : "rounded-sm border border-slate-300 bg-white"
        }
        onSelect={(i) =>
          editor
            ?.chain()
            .focus()
            .insertTable({
              rows: getRow(i) + 1,
              cols: getColumn(i) + 1,
              withHeaderRow: false,
            })
            .run()
        }
      />
      <p
        aria-hidden="true"
        className="pb-1 pt-1.5 text-center text-xs text-muted-foreground"
      >
        {last < 0
          ? "Choose a size"
          : `${getColumn(last) + 1} × ${getRow(last) + 1}`}
      </p>
    </>
  );
};

export default TableGrid;
