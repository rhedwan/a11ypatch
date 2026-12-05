export interface Announcement {
  element: string;
  before: string;
  after: string;
  changed: boolean;
}

function accessibleName(el: Element): string {
  const ariaLabel = el.getAttribute("aria-label")?.trim();
  if (ariaLabel) return ariaLabel;
  const tag = el.tagName.toLowerCase();
  if (tag === "img") {
    const alt = el.getAttribute("alt");
    if (alt === null) return "(missing alt — reads filename)";
    return alt.trim() === "" ? "(decorative, skipped)" : alt.trim();
  }
  if (tag === "iframe") {
    const title = el.getAttribute("title")?.trim();
    return title || "(unnamed frame)";
  }
  const labelledBy = el.getAttribute("aria-labelledby")?.trim();
  if (labelledBy && el.ownerDocument) {
    const labelText = labelledBy
      .split(/\s+/)
      .map((id) => el.ownerDocument?.getElementById(id)?.textContent?.trim() ?? "")
      .filter(Boolean)
      .join(" ");
    if (labelText) return labelText;
  }
  if ((tag === "input" || tag === "select" || tag === "textarea") && el.ownerDocument) {
    const id = el.getAttribute("id");
    if (id) {
      const label = el.ownerDocument.querySelector(`label[for="${CSS.escape(id)}"]`);
      if (label?.textContent?.trim()) return label.textContent.trim();
    }
    const parentLabel = el.closest("label");
    if (parentLabel) {
      const clone = parentLabel.cloneNode(true) as Element;
      clone.querySelectorAll("input,select,textarea").forEach((n) => n.remove());
      const t = clone.textContent?.trim();
      if (t) return t;
    }
  }
  const imgAlt = el.querySelector("img[alt]")?.getAttribute("alt")?.trim();
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  if (text) return text;
  if (imgAlt) return imgAlt;
  const title = el.getAttribute("title")?.trim();
  if (title) return title;
  return "(unlabeled)";
}

function roleLabel(el: Element): string {
  const tag = el.tagName.toLowerCase();
  if (tag === "a") return "link";
  if (tag === "img") return "image";
  if (tag === "button") return "button";
  if (tag === "select") return "combobox";
  if (tag === "input") return `${el.getAttribute("type") || "text"} field`;
  if (tag === "iframe") return "frame";
  return tag;
}

export function extractScreenReaderDiff(beforeHtml: string, afterHtml: string): Announcement[] {
  if (typeof DOMParser === "undefined") return [];
  try {
    const parser = new DOMParser();
    const bDoc = parser.parseFromString(
      `<!doctype html><html><body>${beforeHtml}</body></html>`,
      "text/html",
    );
    const aDoc = parser.parseFromString(
      `<!doctype html><html><body>${afterHtml}</body></html>`,
      "text/html",
    );
    const selector = "a[href], img, button, select, input:not([type='hidden']), iframe";
    const bEls = Array.from(bDoc.querySelectorAll(selector));
    const aEls = Array.from(aDoc.querySelectorAll(selector));
    const out: Announcement[] = [];
    const n = Math.min(bEls.length, aEls.length);
    for (let i = 0; i < n; i++) {
      const bEl = bEls[i];
      const aEl = aEls[i];
      if (!bEl || !aEl || bEl.tagName !== aEl.tagName) continue;
      const role = roleLabel(aEl);
      const bName = accessibleName(bEl);
      const aName = accessibleName(aEl);
      if (bName !== aName) {
        out.push({
          element: role,
          before: `${role}, ${bName}`,
          after: `${role}, ${aName}`,
          changed: true,
        });
      }
      if (out.length >= 6) break;
    }
    return out;
  } catch {
    return [];
  }
}
