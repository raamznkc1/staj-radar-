import { Fragment, type ReactNode } from "react";
import { safeUrl } from "./format.ts";

/** Özet için küçük, güvenli Markdown işleyici: başlık, madde, bağlantı, `kod`. HTML üretmez, React öğeleri döner. */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\bYENİ\b/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) {
      const href = safeUrl(m[2]);
      out.push(
        href ? (
          <a key={`${key}-${i++}`} href={href} target="_blank" rel="noopener noreferrer">
            {m[1]} ↗
          </a>
        ) : (
          m[1]
        ),
      );
    } else if (m[3]) out.push(<code key={`${key}-${i++}`}>{m[3]}</code>);
    else out.push(<b key={`${key}-${i++}`} className="new-tag">YENİ</b>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = (k: number) => {
    if (list.length) {
      blocks.push(
        <ul key={`ul-${k}`}>
          {list.map((li, j) => (
            <li key={j}>{inline(li, `li-${k}-${j}`)}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  source.split("\n").forEach((line, k) => {
    if (/^\* /.test(line)) return void list.push(line.slice(2));
    flush(k);
    if (/^# /.test(line)) blocks.push(<h1 key={k}>{line.slice(2)}</h1>);
    else if (/^## /.test(line)) blocks.push(<h2 key={k}>{line.slice(3)}</h2>);
    else if (/^[^\s].*\(\d+\)$/.test(line)) blocks.push(<h3 key={k}>{line}</h3>);
    else if (line.trim()) blocks.push(<p key={k}>{inline(line, `p-${k}`)}</p>);
  });
  flush(-1);
  return <Fragment>{blocks}</Fragment>;
}
