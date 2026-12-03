import React from 'react';
import Link from 'next/link';

/** Renders text with [label](/path) inline links as Next links. */
export function GuideText({
  text,
  linkClassName = 'text-royale-gold font-bold underline',
}: {
  text: string;
  linkClassName?: string;
}) {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    nodes.push(
      <Link key={`${match.index}-${match[2]}`} href={match[2]} className={linkClassName}>
        {match[1]}
      </Link>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}
