import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { PILLAR_LIST } from '../data/pillars';
import { SITE, TOOLS_LIST } from '../data/site';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
  );

  const lines = [
    `# ${SITE.name}`,
    '',
    `> B2B sales, business development, and strategic partnerships professional in Delhi, India (8+ years experience). Available for full-time international remote roles (USD) across EOR/HR-tech, fintech, edtech, B2B SaaS, and creator media.`,
    '',
    `## Key Pages`,
    `- [Home](${SITE.url}/): Overview, proof metrics, live IST overlap, experience timeline.`,
    `- [Hire Me (30-sec Recruiter Kit)](${SITE.url}/hire/): Target roles, EOR/contractor engagement options, FAQ, calendar booking.`,
    `- [About](${SITE.url}/about/): Full career timeline, education, verified certificates.`,
    `- [Work & Case Studies](${SITE.url}/work/): Case studies for SuperSurge, KreedOn, CollegeDunia, and founded ventures.`,
    `- [Resume](${SITE.url}/resume/): HTML resume and downloadable PDF.`,
    '',
    `## Topic Hubs`,
    ...PILLAR_LIST.map((p) => `- [${p.title}](${SITE.url}/topics/${p.slug}/): ${p.description}`),
    '',
    `## Free B2B Tools`,
    ...TOOLS_LIST.map((t) => `- [${t.title}](${SITE.url}${t.href}): ${t.description}`),
    '',
    `## Published Writing`,
    ...posts.map(
      (post) => `- [${post.data.title}](${SITE.url}/blog/${post.id}/): ${post.data.description}`
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
