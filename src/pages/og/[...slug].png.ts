import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { PILLAR_LIST } from '../../data/pillars';
import { SITE, TOOLS_LIST } from '../../data/site';
import { renderOgPng } from '../../lib/og';

interface OgRouteProps {
  title: string;
  subtitle: string;
  eyebrow: string;
  withPortrait?: boolean;
}

export async function getStaticPaths() {
  const paths: { params: { slug: string }; props: OgRouteProps }[] = [
    {
      params: { slug: 'home' },
      props: {
        title: SITE.name,
        subtitle: 'B2B Sales & Partnerships · Open to remote roles',
        eyebrow: 'vivekdhoundiyal.online',
        withPortrait: true,
      },
    },
  ];

  const posts = await getCollection('blog', ({ data }) => !data.draft);
  for (const post of posts) {
    paths.push({
      params: { slug: `blog/${post.id}` },
      props: {
        title: post.data.seoTitle || post.data.title,
        subtitle: post.data.description,
        eyebrow: `Writing · ${post.data.pillar.replace(/-/g, ' ')}`,
      },
    });
  }

  for (const pillar of PILLAR_LIST) {
    paths.push({
      params: { slug: `pillar-${pillar.slug}` },
      props: {
        title: pillar.title,
        subtitle: pillar.description,
        eyebrow: 'Topic Hub · Vivek Dhoundiyal',
      },
    });
  }

  for (const tool of TOOLS_LIST) {
    paths.push({
      params: { slug: `tool-${tool.slug}` },
      props: {
        title: tool.title,
        subtitle: tool.description,
        eyebrow: `Free B2B Tool · ${tool.tag}`,
      },
    });
  }

  return paths;
}

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOgPng(props as OgRouteProps);
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
