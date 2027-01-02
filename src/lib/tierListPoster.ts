import { assetUrl } from './utils';
import { gearRarityCanvasStroke } from './gearRarityBorder';
import {
  HERO_PORTRAIT_CROP_SCALE,
  heroRarityCanvasStroke,
} from './heroRarityBorder';
import type { EquipmentCategory } from './types';

export const TIER_LIST_POSTER_WIDTH = 1200;
export const TIER_LIST_POSTER_EXPORT_SCALE = 2;
export const TIER_LIST_POSTER_SUBTITLE = 'Crystal Legends Wiki';
export const TIER_LIST_POSTER_WATERMARK = 'Crystal Legends Wiki';

export interface TierListPosterItem {
  id: string;
  name: string;
  /** Repo-relative image path, resolved through `assetUrl(...)` on load. */
  image?: string;
  /** Verified base-star tier (1-3) used for the hero rarity border stroke. */
  initialStars?: 1 | 2 | 3 | null;
  /** Gear category used for the verified Unique (orange) / Common (warm gold) border stroke. */
  category?: EquipmentCategory;
  /** Star count drawn along the bottom edge of Gear tiles (Unique = board star, Common = 5). */
  displayStars?: number;
}

export interface TierListPosterTier {
  key: string;
  label: string;
  /** Palette 1 solid label-column fill. */
  fill: string;
  /** Label text color for the solid fill. */
  text: string;
  items: TierListPosterItem[];
}

export interface TierListPosterOptions {
  variant: 'hero' | 'gear';
  title: string;
  subtitle?: string;
  filename: string;
  tiers: TierListPosterTier[];
  emptyText?: string;
  footer?: string;
}

interface CachedPosterImage {
  image: HTMLImageElement;
}

const imageCache = new Map<string, Promise<CachedPosterImage>>();
const FONT_FAMILY = '"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", sans-serif';

const MARGIN_X = 48;
const CONTENT_TOP = 184;
const FOOTER_HEIGHT = 78;
const FOOTER_GAP = 40;
const LABEL_WIDTH = 172;
const CONTENT_PADDING_X = 20;
const ROW_PADDING_Y = 14;
const TIER_GAP = 14;
const ROW_GAP = 14;
const TILE_GAP = 12;
const NAME_GAP = 6;
const NAME_AREA_HEIGHT = 28;
const HERO_TILE_WIDTH = 86;
const HERO_TILE_HEIGHT = 138;
const GEAR_TILE_WIDTH = 132;
const GEAR_TILE_HEIGHT = 82;

function loadPosterImage(src: string): Promise<CachedPosterImage> {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const promise = new Promise<CachedPosterImage>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (image.naturalWidth > 0) resolve({ image });
      else reject(new Error('Image failed to load'));
    };
    image.onerror = () => reject(new Error('Image failed to load'));
    image.src = src;
  });
  imageCache.set(src, promise);
  promise.catch(() => imageCache.delete(src));
  return promise;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom = 1,
): void {
  const iw = image.naturalWidth || image.width;
  const ih = image.naturalHeight || image.height;
  if (!iw || !ih) return;
  const targetRatio = dw / dh;
  const sourceRatio = iw / ih;
  let sw = iw;
  let sh = ih;
  let sx = 0;
  let sy = 0;
  if (sourceRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / targetRatio;
    sy = Math.min(ih - sh, ih * 0.05);
  }
  if (zoom > 1) {
    const zoomW = sw / zoom;
    const zoomH = sh / zoom;
    sx += (sw - zoomW) / 2;
    sy += (sh - zoomH) / 2;
    sw = zoomW;
    sh = zoomH;
  }
  ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
}

function wrapWords(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function fitWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  baseSize: number,
  weight: number,
  minSize: number,
): { size: number; lines: string[] } {
  const clean = text.trim();
  let size = baseSize;
  while (size >= minSize - 0.001) {
    ctx.font = `${weight} ${size}px ${FONT_FAMILY}`;
    const lines = wrapWords(ctx, clean, maxWidth);
    const fits =
      lines.length <= maxLines &&
      lines.every((line) => ctx.measureText(line).width <= maxWidth + 0.5);
    if (fits) return { size, lines };
    size -= 0.5;
  }
  ctx.font = `${weight} ${minSize}px ${FONT_FAMILY}`;
  let lines = wrapWords(ctx, clean, maxWidth);
  if (lines.length > maxLines) lines = lines.slice(0, maxLines);
  if (lines.length > 0) {
    const lastIndex = lines.length - 1;
    let last = lines[lastIndex] ?? '';
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    if (ctx.measureText(last).width > maxWidth && last.length > 0) {
      last = last.slice(0, -1);
    }
    lines[lastIndex] = `${last.trimEnd()}…`;
  }
  return { size: minSize, lines };
}

function fitSingleLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  baseSize: number,
  weight: number,
): { size: number; text: string } {
  let size = baseSize;
  while (size > 14) {
    ctx.font = `${weight} ${size}px ${FONT_FAMILY}`;
    if (ctx.measureText(text).width <= maxWidth) return { size, text };
    size -= 0.5;
  }
  ctx.font = `${weight} ${size}px ${FONT_FAMILY}`;
  let fitted = text;
  while (fitted.length > 1 && ctx.measureText(`${fitted}…`).width > maxWidth) {
    fitted = fitted.slice(0, -1);
  }
  return { size, text: fitted };
}

function drawPlaceholderTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  label: string,
  borderColor: string,
): void {
  const gradient = ctx.createLinearGradient(x, y, x, y + height);
  gradient.addColorStop(0, '#2A3C46');
  gradient.addColorStop(1, '#1B2931');
  roundedRectPath(ctx, x, y, width, height, 10);
  ctx.fillStyle = gradient;
  ctx.fill();
  const initial = label.trim().charAt(0).toUpperCase() || '?';
  ctx.save();
  ctx.fillStyle = 'rgba(250, 246, 238, 0.48)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(Math.min(width, height) * 0.34)}px ${FONT_FAMILY}`;
  ctx.fillText(initial, x + width / 2, y + height / 2 + 1);
  ctx.restore();
  roundedRectPath(ctx, x, y, width, height, 10);
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderColor;
  ctx.stroke();
}

export async function renderTierListPosterToCanvas(
  canvas: HTMLCanvasElement,
  options: TierListPosterOptions,
): Promise<void> {
  try {
    await document.fonts?.ready;
  } catch {
    // Font loading fallback is safe; canvas uses the local system font stack.
  }

  const isHero = options.variant === 'hero';
  const tileWidth = isHero ? HERO_TILE_WIDTH : GEAR_TILE_WIDTH;
  const tileHeight = isHero ? HERO_TILE_HEIGHT : GEAR_TILE_HEIGHT;
  const contentWidth = TIER_LIST_POSTER_WIDTH - MARGIN_X * 2;
  const contentStartX = MARGIN_X + LABEL_WIDTH + CONTENT_PADDING_X;
  const availableTileWidth = MARGIN_X + contentWidth - CONTENT_PADDING_X - contentStartX;
  const columns = Math.max(
    1,
    Math.floor((availableTileWidth + TILE_GAP) / (tileWidth + TILE_GAP)),
  );
  const blockHeight = tileHeight + NAME_GAP + NAME_AREA_HEIGHT;

  const activeTiers = options.tiers.filter((tier) => tier.items.length > 0);
  const tierLayouts = activeTiers.map((tier) => {
    const rows = Math.max(1, Math.ceil(tier.items.length / columns));
    const height = ROW_PADDING_Y * 2 + rows * blockHeight + (rows - 1) * ROW_GAP;
    return { tier, rows, height };
  });

  const layoutHeight =
    tierLayouts.reduce((sum, layout) => sum + layout.height, TIER_GAP) +
    (tierLayouts.length > 0 ? TIER_GAP : 0);
  const contentHeight = Math.max(layoutHeight, 150);
  const posterHeight = CONTENT_TOP + contentHeight + FOOTER_GAP + FOOTER_HEIGHT;

  // Resolve all artwork URLs (same-origin via assetUrl) before drawing.
  const imageSources = new Map<string, string>();
  for (const tier of activeTiers) {
    for (const item of tier.items) {
      if (!item.image) continue;
      const resolved = assetUrl(item.image);
      if (resolved) imageSources.set(`${tier.key}:${item.id}`, resolved);
    }
  }
  const uniqueSources = Array.from(new Set(imageSources.values()));
  const loaded = new Map<string, HTMLImageElement>();
  await Promise.all(
    uniqueSources.map(async (src) => {
      try {
        const cached = await loadPosterImage(src);
        loaded.set(src, cached.image);
      } catch {
        // Missing artwork falls back to a clean placeholder tile.
      }
    }),
  );

  const scale = TIER_LIST_POSTER_EXPORT_SCALE;
  canvas.width = TIER_LIST_POSTER_WIDTH * scale;
  canvas.height = posterHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.textBaseline = 'alphabetic';

  // Dark slate base gradient (matches the Pre-farm poster family).
  const background = ctx.createLinearGradient(0, 0, 0, posterHeight);
  background.addColorStop(0, '#1C2E39');
  background.addColorStop(0.36, '#142026');
  background.addColorStop(1, '#0B1318');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, TIER_LIST_POSTER_WIDTH, posterHeight);

  // Subtle top radial warmth + cool portal glow.
  const warmGlow = ctx.createRadialGradient(190, 20, 10, 190, 20, 460);
  warmGlow.addColorStop(0, 'rgba(230, 179, 74, 0.18)');
  warmGlow.addColorStop(0.6, 'rgba(230, 179, 74, 0.04)');
  warmGlow.addColorStop(1, 'rgba(230, 179, 74, 0)');
  ctx.fillStyle = warmGlow;
  ctx.fillRect(0, 0, TIER_LIST_POSTER_WIDTH, 300);

  const coolGlow = ctx.createRadialGradient(1080, 0, 10, 1080, 0, 420);
  coolGlow.addColorStop(0, 'rgba(26, 150, 170, 0.14)');
  coolGlow.addColorStop(1, 'rgba(26, 150, 170, 0)');
  ctx.fillStyle = coolGlow;
  ctx.fillRect(0, 0, TIER_LIST_POSTER_WIDTH, 300);

  // Header: accent bar, board title, subtitle, divider.
  roundedRectPath(ctx, MARGIN_X, 44, 46, 4, 2);
  ctx.fillStyle = '#E6B34A';
  ctx.fill();

  const titleMaxWidth = TIER_LIST_POSTER_WIDTH - MARGIN_X * 2;
  const fittedTitle = fitSingleLine(ctx, options.title, titleMaxWidth, 38, 800);
  ctx.font = `800 ${fittedTitle.size}px ${FONT_FAMILY}`;
  ctx.fillStyle = '#FAF6EE';
  ctx.textAlign = 'left';
  ctx.fillText(fittedTitle.text, MARGIN_X, 96);

  const subtitle = options.subtitle ?? TIER_LIST_POSTER_SUBTITLE;
  ctx.font = `600 16px ${FONT_FAMILY}`;
  ctx.fillStyle = '#B7C8CF';
  ctx.fillText(subtitle, MARGIN_X, 128);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, 156);
  ctx.lineTo(TIER_LIST_POSTER_WIDTH - MARGIN_X, 156);
  ctx.stroke();

  const heroBorder = 'rgba(212, 134, 34, 0.72)';
  const gearBorder = 'rgba(26, 150, 170, 0.68)';
  const tileBorder = isHero ? heroBorder : gearBorder;

  let cursorY = CONTENT_TOP;
  if (tierLayouts.length === 0) {
    roundedRectPath(ctx, MARGIN_X, cursorY, contentWidth, 150, 16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(212, 190, 142, 0.18)';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8FA4AE';
    ctx.font = `600 18px ${FONT_FAMILY}`;
    ctx.fillText(options.emptyText ?? '—', TIER_LIST_POSTER_WIDTH / 2, cursorY + 80);
  } else {
    for (const { tier, height } of tierLayouts) {
      // Tier container card.
      roundedRectPath(ctx, MARGIN_X, cursorY, contentWidth, height, 14);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(212, 190, 142, 0.18)';
      ctx.stroke();

      // Solid Palette 1 label column.
      ctx.save();
      roundedRectPath(ctx, MARGIN_X, cursorY, contentWidth, height, 14);
      ctx.clip();
      ctx.fillStyle = tier.fill;
      ctx.fillRect(MARGIN_X, cursorY, LABEL_WIDTH, height);
      ctx.restore();

      const fittedLabel = fitWrappedText(
        ctx,
        tier.label,
        LABEL_WIDTH - 28,
        2,
        20,
        800,
        13,
      );
      ctx.fillStyle = tier.text;
      ctx.textAlign = 'center';
      ctx.font = `800 ${fittedLabel.size}px ${FONT_FAMILY}`;
      const labelCx = MARGIN_X + LABEL_WIDTH / 2;
      const labelCy = cursorY + height / 2;
      if (fittedLabel.lines.length <= 1) {
        ctx.fillText(fittedLabel.lines[0] ?? tier.label, labelCx, labelCy + fittedLabel.size * 0.36);
      } else {
        const lineHeight = fittedLabel.size + 4;
        const firstBaseline = labelCy - lineHeight / 2 + fittedLabel.size * 0.34;
        fittedLabel.lines.slice(0, 2).forEach((line, lineIndex) => {
          ctx.fillText(line, labelCx, firstBaseline + lineIndex * lineHeight);
        });
      }

      // Wrapped item grid inside the tier container.
      tier.items.forEach((item, index) => {
        const rowIndex = Math.floor(index / columns);
        const colIndex = index % columns;
        const tileX = contentStartX + colIndex * (tileWidth + TILE_GAP);
        const tileY = cursorY + ROW_PADDING_Y + rowIndex * (blockHeight + ROW_GAP);

        const source = imageSources.get(`${tier.key}:${item.id}`);
        const image = source ? loaded.get(source) : undefined;
        const tileStroke = isHero
          ? (heroRarityCanvasStroke(item.initialStars) ?? tileBorder)
          : item.category
            ? gearRarityCanvasStroke(item.category)
            : tileBorder;
        if (image) {
          ctx.save();
          roundedRectPath(ctx, tileX, tileY, tileWidth, tileHeight, 10);
          ctx.clip();
          drawCoverImage(
            ctx,
            image,
            tileX,
            tileY,
            tileWidth,
            tileHeight,
            isHero ? HERO_PORTRAIT_CROP_SCALE : 1,
          );
          if (!isHero && item.displayStars && item.displayStars > 0) {
            const scrimH = Math.round(tileHeight * 0.34);
            const scrim = ctx.createLinearGradient(0, tileY + tileHeight - scrimH, 0, tileY + tileHeight);
            scrim.addColorStop(0, 'rgba(0, 0, 0, 0)');
            scrim.addColorStop(1, 'rgba(0, 0, 0, 0.78)');
            ctx.fillStyle = scrim;
            ctx.fillRect(tileX, tileY + tileHeight - scrimH, tileWidth, scrimH);
            ctx.fillStyle = '#F5C542';
            ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText('★'.repeat(item.displayStars), tileX + tileWidth / 2, tileY + tileHeight - 3);
          }
          ctx.restore();
          roundedRectPath(ctx, tileX, tileY, tileWidth, tileHeight, 10);
          ctx.lineWidth = 2;
          ctx.strokeStyle = tileStroke;
          ctx.stroke();
        } else {
          drawPlaceholderTile(ctx, tileX, tileY, tileWidth, tileHeight, item.name, tileStroke);
        }

        // Localized display name, crisp 1-2 lines below the tile.
        const fittedName = fitWrappedText(
          ctx,
          item.name,
          tileWidth + 2,
          2,
          isHero ? 12.5 : 13,
          600,
          10,
        );
        ctx.fillStyle = '#E9EEF0';
        ctx.textAlign = 'center';
        ctx.font = `600 ${fittedName.size}px ${FONT_FAMILY}`;
        const nameAreaTop = tileY + tileHeight + NAME_GAP;
        const nameAreaMid = nameAreaTop + NAME_AREA_HEIGHT / 2;
        if (fittedName.lines.length <= 1) {
          ctx.fillText(
            fittedName.lines[0] ?? item.name,
            tileX + tileWidth / 2,
            nameAreaMid + fittedName.size * 0.34,
          );
        } else {
          const lineHeight = fittedName.size + 2.5;
          const firstBaseline = nameAreaMid - lineHeight / 2 + fittedName.size * 0.32;
          fittedName.lines.slice(0, 2).forEach((line, lineIndex) => {
            ctx.fillText(
              line,
              tileX + tileWidth / 2,
              firstBaseline + lineIndex * lineHeight,
            );
          });
        }
      });

      cursorY += height + TIER_GAP;
    }
  }

  // Footer divider + watermark.
  const footerLineY = posterHeight - 54;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, footerLineY);
  ctx.lineTo(TIER_LIST_POSTER_WIDTH - MARGIN_X, footerLineY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8FA4AE';
  ctx.font = `600 14px ${FONT_FAMILY}`;
  ctx.fillText(
    options.footer ?? TIER_LIST_POSTER_WATERMARK,
    MARGIN_X,
    posterHeight - 24,
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#6F858F';
  ctx.font = `500 13px ${FONT_FAMILY}`;
  ctx.fillText(fittedTitle.text, TIER_LIST_POSTER_WIDTH - MARGIN_X, posterHeight - 24);
}

export interface TierListPosterRenderResult {
  blob: Blob;
  filename: string;
  width: number;
  height: number;
}

export async function renderTierListPosterPng(
  options: TierListPosterOptions,
): Promise<TierListPosterRenderResult> {
  const canvas = document.createElement('canvas');
  await renderTierListPosterToCanvas(canvas, options);
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
  if (!blob) throw new Error('PNG encoding failed');
  return {
    blob,
    filename: options.filename,
    width: canvas.width,
    height: canvas.height,
  };
}

export function downloadTierListPosterBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
}

export async function exportTierListPosterPng(
  options: TierListPosterOptions,
): Promise<{ filename: string; width: number; height: number }> {
  const { blob, filename, width, height } = await renderTierListPosterPng(options);
  downloadTierListPosterBlob(blob, filename);
  return {
    filename,
    width,
    height,
  };
}
