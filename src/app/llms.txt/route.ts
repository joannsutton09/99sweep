import { absUrl, fieldById, RESPONSIBLE_NOTE, socials } from '@/data/media-kit';

export const dynamic = 'force-static';

/** /llms.txt (llmstxt.org format): short summary + links. Generated from src/data/media-kit.ts. */
export function GET() {
  const v = (id: string) => fieldById(id)?.value ?? 'TODO';
  const lines = [
    '# 99Sweepstakes',
    '',
    `> ${v('medium-description')}`,
    '',
    `${RESPONSIBLE_NOTE} 99Sweepstakes is a website (not SaaS, no plans, no public API).`,
    '',
    '## Key pages',
    `- [Home](${absUrl('/')})`,
    `- [Games](${absUrl('/games')})`,
    `- [House rules](${absUrl('/rules')})`,
    `- [Guides](${absUrl('/guides')})`,
    `- [Blog](${absUrl('/blog')})`,
    `- [About](${absUrl('/about')})`,
    `- [Author: Olivia Jane Parker](${absUrl('/author/olivia-jane-parker')})`,
    `- [Contact](${absUrl('/contact')})`,
    `- [Responsible gaming](${absUrl('/responsible-gaming')})`,
    '',
    '## Contact',
    `- Support: ${v('email-support')}`,
    `- Press & partnerships: ${v('email-press')}`,
    `- Affiliates: ${v('email-affiliates')}`,
    `- Editorial: ${v('email-editorial')}`,
    '',
    '## Profiles',
    ...socials.filter((s) => s.value).map((s) => `- [${s.label}](${s.value})`),
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
