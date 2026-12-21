// Help text written in simple HTML in the content pack, rebuilt as React elements from a short list of tags.
// Anything else (attributes, scripts, unknown tags) is dropped and only its text is kept: no dangerouslySetInnerHTML.
import { createElement, Fragment, useMemo, type ReactNode } from 'react';

const TAGS = new Set(['p', 'ul', 'ol', 'li', 'b', 'i', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td']);
const SKIP = new Set(['script', 'style']);

function build(node: Node, key: number): ReactNode {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeType !== 1) return null;
  const tag = node.nodeName.toLowerCase();
  if (SKIP.has(tag)) return null;
  const kids = [...node.childNodes].map(build);
  return createElement(TAGS.has(tag) ? tag : Fragment, { key }, ...kids);
}

export function SafeHtml({ html }: { html: string }) {
  return useMemo(() => <>{[...new DOMParser().parseFromString(html, 'text/html').body.childNodes].map(build)}</>, [html]);
}
