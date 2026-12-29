import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';

export const GET: APIRoute = async (context) => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
  );

  return rss({
    title: `${SITE.name} · B2B Sales & Partnerships Writing`,
    description: SITE.defaultDescription,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/blog/${post.id}/`,
      content: `${post.data.description}${post.data.keyTakeaways?.length ? '\n\nKey takeaways:\n- ' + post.data.keyTakeaways.join('\n- ') : ''}`,
    })),
    customData: `<language>en-us</language>`,
  });
};
