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
    cachedFont = fs.readFileSync(
      path.resolve('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')
    );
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
      height: '490px',
    },
    [
      el('div', { display: 'flex', alignItems: 'center', gap: '14px' }, [
        el(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: '#14161A',
            color: '#F7F5F0',
            fontFamily: 'GeistMono',
            fontSize: '16px',
            fontWeight: 700,
          },
          'VD'
        ),
        el(
          'div',
          {
            fontFamily: 'GeistMono',
            fontSize: '18px',
            color: '#B8460A',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          },
          eyebrow
        ),
      ]),
      el('div', { display: 'flex', flexDirection: 'column', gap: '18px' }, [
        el(
          'div',
          {
            fontSize: `${titleFontSize}px`,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            color: '#14161A',
          },
          title
        ),
        el(
          'div',
          {
            fontSize: '23px',
            lineHeight: 1.35,
            color: '#4A4F57',
            fontFamily: 'GeistMono',
          },
          subtitle
        ),
      ]),
      el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          borderTop: '2px solid #E6E1D8',
          paddingTop: '18px',
          fontFamily: 'GeistMono',
          fontSize: '18px',
          color: '#4A4F57',
        },
        'Vivek Dhoundiyal · Delhi, India (Remote · US / EU / APAC)'
      ),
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
          height: '506px',
          borderRadius: '20px',
          overflow: 'hidden',
          border: '2px solid #E6E1D8',
          backgroundColor: '#FFFFFF',
        },
        {
          type: 'img',
          props: {
            src: portraitSrc,
            width: 310,
            height: 506,
            style: { width: '310px', height: '506px', objectFit: 'cover' },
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
      flexDirection: 'column',
      justifyContent: 'space-between',
      backgroundColor: '#F7F5F0',
      color: '#14161A',
      fontFamily: 'Bricolage',
    },
    [
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '56px 64px 48px 64px',
          width: '1200px',
          height: '616px',
        },
        rootChildren
      ),
      el('div', {
        width: '1200px',
        height: '14px',
        backgroundColor: '#E8590C',
      }),
    ]
  );

  const svg = await satori(root as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Bricolage', data: displayFont, weight: 700, style: 'normal' },
      { name: 'GeistMono', data: monoFont, weight: 500, style: 'normal' },
    ],
  });

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
  return resvg.render().asPng();
}
