import { useI18n } from '../lib/i18n';
import type { HeroElement } from '../lib/types';
import { assetUrl, cx } from '../lib/utils';

export const HERO_ELEMENTS: readonly HeroElement[] = ['fire', 'ice', 'lightning'];

export const ELEMENT_ICON: Record<HeroElement, string> = {
  fire: 'images/elements/fire.jpg',
  ice: 'images/elements/ice.jpg',
  lightning: 'images/elements/lightning.jpg',
};

const SIZE_CLASS = {
  sm: 'h-5 w-5 p-[1px]',
  md: 'h-[23px] w-[23px] p-[1.5px]',
} as const;

const RING_CLASS: Record<HeroElement, string> = {
  fire: 'border-[#E39A54] bg-[#FFF3E6] ring-1 ring-white/60 dark:bg-[#2E2118] dark:ring-white/20',
  ice: 'border-[#7CBEDD] bg-[#E9F6FC] ring-1 ring-white/60 dark:bg-[#162A35] dark:ring-white/20',
  lightning: 'border-[#E4C14A] bg-[#FFF8DC] ring-1 ring-white/60 dark:bg-[#2E2A16] dark:ring-white/20',
};

/**
 * Icon-only element badge (Fire / Ice / Lightning). Renders the real in-game
 * element artwork as a crisp circular icon; no visible text is ever shown.
 */
export function ElementBadge({
  element,
  size = 'sm',
}: {
  element: HeroElement | null | undefined;
  size?: 'sm' | 'md';
}) {
  const { t } = useI18n();
  if (!element) return null;
  const label = t.elements[element];

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      data-testid="element-badge"
      data-element={element}
      data-size={size}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full border shadow-[0_1px_3px_rgba(21,13,7,0.3)]',
        RING_CLASS[element],
        SIZE_CLASS[size],
      )}
    >
      <img
        src={assetUrl(ELEMENT_ICON[element])}
        alt=""
        width={64}
        height={64}
        loading="eager"
        decoding="async"
        draggable={false}
        className="h-full w-full rounded-full object-cover"
      />
    </span>
  );
}
