/** Small helpers, so templates use only what the editor can show and change */

interface TextStyle {
  color?: string;
  size?: number;
  font?: string;
}

interface BlockStyle extends TextStyle {
  align?: "left" | "center" | "right";
}

export const text = (content: string, { color, size, font }: TextStyle) => {
  const style = [
    color && `color: ${color}`,
    size && `font-size: ${size}px`,
    font && `font-family: ${font}`,
  ]
    .filter(Boolean)
    .join("; ");
  return style ? `<span style="${style}">${content}</span>` : content;
};

const block =
  (tag: string) =>
  (content: string, { align, ...style }: BlockStyle = {}) =>
    `<${tag}${align ? ` style="text-align: ${align}"` : ""}>${text(content, style)}</${tag}>`;

export const h1 = block("h1");
export const h2 = block("h2");
export const h3 = block("h3");
export const p = block("p");
export const gap = "<p></p>";
export const line = "<hr>";
export const bold = (content: string) => `<strong>${content}</strong>`;
export const quote = (content: string) =>
  `<blockquote><p>${content}</p></blockquote>`;

const list = (tag: string) => (items: string[]) =>
  `<${tag}>${items.map((item) => `<li><p>${item}</p></li>`).join("")}</${tag}>`;

export const bullets = list("ul");
export const steps = list("ol");
export const checklist = (items: string[]) =>
  `<ul data-type="taskList">${items
    .map(
      (item) =>
        `<li data-type="taskItem" data-checked="false"><p>${item}</p></li>`,
    )
    .join("")}</ul>`;

/**
 * A picture from public/illustrations, as wide as the text unless it has a
 * width. Like any other image, people can resize, move or replace it.
 */
export const picture = (name: string, alt: string, width?: number) => {
  const container = width
    ? `width: ${width}px; height: auto; margin: 0 auto;`
    : "width: 100%; height: auto;";
  return `<img src="/illustrations/${name}.svg" alt="${alt}"${width ? ` width="${width}"` : ""} containerstyle="${container}" wrapperstyle="display: flex; margin: 0;">`;
};

/** The first row is the header */
export const table = ([header, ...rows]: string[][]) =>
  `<table><tbody>${[
    header.map((cell) => `<th><p>${cell}</p></th>`),
    ...rows.map((row) => row.map((cell) => `<td><p>${cell}</p></td>`)),
  ]
    .map((cells) => `<tr>${cells.join("")}</tr>`)
    .join("")}</tbody></table>`;

/** A table without a header, for facts side by side */
export const grid = (rows: string[][]) =>
  `<table><tbody>${rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td><p>${cell}</p></td>`).join("")}</tr>`,
    )
    .join("")}</tbody></table>`;
