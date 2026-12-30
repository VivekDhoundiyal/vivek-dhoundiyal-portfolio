import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

let cachedFont: Buffer | null = null;
let cachedMonoFont: Buffer | null = null;
let cachedPortraitDataUri: string | null = null;

function loadDisplayFont(): Buffer {
  if (!cachedFont) {
    cachedFont = fs.readFileSync(path.resolve('public/fonts/clash-display-600.woff2'));
  }
  return cachedFont;
}

function loadMonoFont(): Buffer {
  if (!cachedMonoFont) {
    cachedMonoFont = fs.readFileSync(
      path.resolve('node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2')
    );
  }
  return cachedMonoFont;
}

async function loadPortraitDataUri(): Promise<string> {
  if (!cachedPortraitDataUri) {
    const imgPath = path.resolve('src/assets/vivek-portrait.png');
    const resized = await sharp(imgPath)
      .resize(420, 500, { fit: 'cover', position: 'top' })
      .jpeg({ quality: 88 })
      .toBuffer();
    cachedPortraitDataUri = `data:image/jpeg;base64,${resized.toString('base64')}`;
  }
  return cachedPortraitDataUri;
}

export interface OgOptions {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  withPortrait?: boolean;
}

const el = (type: string, style: Record<string, unknown>, children?: unknown) => ({
  type,
  props: {
    style,
    ...(children !== undefined ? { children } : {}),
  },
});

export async function renderOgPng({
  title,
  subtitle = 'B2B Sales & Partnerships · Open to remote roles',
  eyebrow = 'vivekdhoundiyal.online',
  withPortrait = false,
}: OgOptions): Promise<Uint8Array> {
  const displayFont = loadDisplayFont();
  const monoFont = loadMonoFont();
  const portraitSrc = withPortrait ? await loadPortraitDataUri() : null;

  const titleFontSize = title.length > 68 ? 42 : title.length > 42 ? 50 : 58;

  const leftCol = el(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: portraitSrc ? '720px' : '1072px',
      height: '510px',
    },
    [
      el('div', { display: 'flex', alignItems: 'center', gap: '16px' }, [
        el(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '44px',
            height: '44px',
            borderRadius: '10px',
            backgroundColor: '#C5F82A',
            color: '#0B0C0E',
            fontFamily: 'ClashDisplay',
            fontSize: '18px',
            fontWeight: 600,
          },
          'VD'
        ),
        el(
          'div',
          {
            fontFamily: 'GeistMono',
            fontSize: '18px',
            color: '#C5F82A',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          },
          eyebrow
        ),
      ]),
      el('div', { display: 'flex', flexDirection: 'column', gap: '18px' }, [
        el(
          'div',
          {
            fontSize: `${titleFontSize}px`,
            fontWeight: 600,
            lineHeight: 0.98,
            letterSpacing: '-0.03em',
            color: '#F1EFEA',
          },
          title
        ),
        el(
          'div',
          {
            fontSize: '21px',
            lineHeight: 1.4,
            color: '#A3A7AF',
            fontFamily: 'GeistMono',
          },
          subtitle
        ),
      ]),
      el('div', { display: 'flex', flexDirection: 'column', gap: '16px' }, [
        // THE DEAL LINE (2px lime line ending in 10px lime signed dot)
        el('div', { display: 'flex', alignItems: 'center', width: '100%' }, [
          el('div', {
            flexGrow: 1,
            height: '2px',
            backgroundColor: '#C5F82A',
          }),
          el('div', {
            width: '10px',
            height: '10px',
            borderRadius: '9999px',
            backgroundColor: '#C5F82A',
          }),
        ]),
        el(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: 'GeistMono',
            fontSize: '17px',
            color: '#A3A7AF',
          },
          [
            el('span', {}, 'Vivek Dhoundiyal · Delhi, India (Remote Worldwide)'),
            el('span', { color: '#C5F82A' }, 'From first call to signed deal.'),
          ]
        ),
      ]),
    ]
  );

  const rootChildren: unknown[] = [leftCol];
  if (portraitSrc) {
    rootChildren.push(
      el(
        'div',
        {
          display: 'flex',
          width: '310px',
          height: '510px',
          borderRadius: '20px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          backgroundColor: '#16181C',
        },
        {
          type: 'img',
          props: {
            src: portraitSrc,
            width: 310,
            height: 510,
            style: { width: '310px', height: '510px', objectFit: 'cover' },
          },
        }
      )
    );
  }

  const root = el(
    'div',
    {
      width: '1200px',
      height: '630px',
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '56px 64px',
      backgroundColor: '#0B0C0E',
      color: '#F1EFEA',
      fontFamily: 'ClashDisplay',
    },
    rootChildren
  );

  const svg = await satori(root as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'ClashDisplay', data: displayFont, weight: 600, style: 'normal' },
      { name: 'GeistMono', data: monoFont, weight: 500, style: 'normal' },
    ],
  });

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
  return resvg.render().asPng();
}
