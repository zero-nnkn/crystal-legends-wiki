import { getAttributeMeta } from '../lib/data';
import { useI18n } from '../lib/i18n';
import type { AttributeKey } from '../lib/types';
import { assetUrl, cx } from '../lib/utils';

export const ATTRIBUTE_ICON_KEYS = ['strength', 'agility', 'intelligence'] as const;

export type AttributeIconKey = (typeof ATTRIBUTE_ICON_KEYS)[number];

/** Real in-game attribute crests extracted from the Global Full HD video. */
export const ATTRIBUTE_ICON: Record<AttributeIconKey, string> = {
  strength: 'images/attributes/str.png',
  agility: 'images/attributes/agi.png',
  intelligence: 'images/attributes/int.png',
};

const ICON_SIZE_CLASS = {
  sm: 'h-5 w-5',
  md: 'h-[23px] w-[23px]',
  lg: 'h-[28px] w-[28px]',
} as const;

const LABEL_TINT_CLASS: Record<AttributeIconKey, string> = {
  strength:
    'border-[#DDA28E] bg-[#FBECE4] text-[#A33A2B] dark:border-[#7A4A3C] dark:bg-[#3A2420] dark:text-[#F2B8A0]',
  agility:
    'border-[#B7C99A] bg-[#EFF4E4] text-[#4F7A2E] dark:border-[#4E6B3F] dark:bg-[#23301E] dark:text-[#B6D79A]',
  intelligence:
    'border-[#9DBBE8] bg-[#E8F0FB] text-[#2B5C9E] dark:border-[#3E5F87] dark:bg-[#1B2A3A] dark:text-[#9CC4F0]',
};

function isAttributeIconKey(value: unknown): value is AttributeIconKey {
  return value === 'strength' || value === 'agility' || value === 'intelligence';
}

/**
 * Shared attribute crest badge.
 *
 * - Default (`showLabel` false): crisp icon-only crest with zero visible text,
 *   sized like `ElementBadge` (`sm` / `md`, plus `lg` for filter buttons).
 * - `showLabel`: crest icon + bold STR / AGI / INT text in a cohesive
 *   red / green / blue tinted badge for Light and Dark Slate themes.
 */
export function AttributeBadge({
  attribute,
  size = 'sm',
  showLabel = false,
  testId = 'attribute-badge',
  className,
}: {
  attribute: AttributeKey | string | null | undefined;
  size?: keyof typeof ICON_SIZE_CLASS;
  showLabel?: boolean;
  testId?: string;
  className?: string;
}) {
  const { lang } = useI18n();
  if (!isAttributeIconKey(attribute)) return null;

  const meta = getAttributeMeta(attribute);
  const label = `${meta.short} · ${meta.label[lang]}`;
  const icon = (
    <img
      src={assetUrl(ATTRIBUTE_ICON[attribute])}
      alt=""
      width={64}
      height={64}
      loading="eager"
      decoding="async"
      draggable={false}
      data-testid="attribute-icon"
      data-attribute={attribute}
      className={cx(
        'shrink-0 object-contain drop-shadow-[0_1px_1.5px_rgba(21,13,7,0.35)]',
        showLabel ? 'h-[18px] w-[18px]' : 'h-full w-full',
      )}
    />
  );

  if (showLabel) {
    return (
      <span
        role="img"
        aria-label={label}
        title={label}
        data-testid={testId}
        data-attribute={attribute}
        data-mode="label"
        className={cx(
          'inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-md border pl-1 pr-2 text-[11.5px] font-extrabold tracking-[0.06em] shadow-[0_1px_2px_rgba(58,38,22,0.08)]',
          LABEL_TINT_CLASS[attribute],
          className,
        )}
      >
        {icon}
        <span aria-hidden="true">{meta.short}</span>
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      data-testid={testId}
      data-attribute={attribute}
      data-mode="icon"
      data-size={size}
      className={cx(
        'inline-flex shrink-0 items-center justify-center',
        ICON_SIZE_CLASS[size],
        className,
      )}
    >
      {icon}
    </span>
  );
}
