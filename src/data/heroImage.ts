/**
 * Hero photo sources, built once and shared by the <head> preload (Base.astro)
 * and the <picture> in Hero.astro, so the preloaded URL is exactly the one the
 * browser then picks.
 *
 * Phones: `sizes` deliberately asks for ~2× density at most (a 3× phone gets
 * the ~960w file, not 1600w). The photo sits behind a glow and a bottom fade,
 * so the difference isn't visible, and the first paint is much faster.
 *
 * LQIP: a 20px-wide WebP (with alpha) inlined as a data URI, shown blurred
 * immediately and cross-faded to the full photo once it has decoded.
 */
import { getImage } from 'astro:assets';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import bobCutout from '../assets/bob-cutout.png';

export const heroWidths = [400, 640, 800, 960, 1200, 1600];
export const heroSizes =
  '(max-width: 767px) 72vw, (max-aspect-ratio: 4/5) 60vw, 56vw';

async function build(format: 'avif' | 'webp' | 'png') {
  const img = await getImage({ src: bobCutout, widths: heroWidths, format });
  return { src: img.src, srcset: img.srcSet.attribute };
}

let cache: Promise<{
  avif: { src: string; srcset: string };
  webp: { src: string; srcset: string };
  png: { src: string; srcset: string };
  lqip: string;
  width: number;
  height: number;
}> | null = null;

export function heroImage() {
  cache ??= (async () => {
    const [avif, webp, png] = await Promise.all([build('avif'), build('webp'), build('png')]);
    const file = path.join(process.cwd(), 'src/assets/bob-cutout.png');
    const tiny = await sharp(fs.readFileSync(file)).resize(20).webp({ quality: 40 }).toBuffer();
    return {
      avif,
      webp,
      png,
      lqip: `data:image/webp;base64,${tiny.toString('base64')}`,
      width: bobCutout.width,
      height: bobCutout.height,
    };
  })();
  return cache;
}
