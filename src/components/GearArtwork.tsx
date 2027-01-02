import type { ReactNode } from 'react';
import { useI18n } from '../lib/i18n';
import { gearRarityBorderClass, gearRarityDataAttrs } from '../lib/gearRarityBorder';
import type { EquipmentCategory } from '../lib/types';
import { assetUrl, cx } from '../lib/utils';

/**
 * Shared Gear category pill used on every Gear thumbnail across /gear,
 * /tier-list/gear and /forecast.
 */
export function GearCategoryBadge({
  category,
  compact = false,
  placementClassName,
}: {
  category: EquipmentCategory;
  compact?: boolean;
  placementClassName?: string;
}) {
  const { t } = useI18n();
  return (
    <span
      data-testid="gear-category-badge"
      data-category={category}
      data-compact={compact ? 'true' : undefined}
      className={cx(
        'absolute z-10 inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold leading-none tracking-[0.01em] shadow-[0_1px_2px_rgba(21,13,7,0.18)]',
        placementClassName ?? (compact ? 'left-1 top-1' : 'left-1.5 top-1.5'),
        category === 'unique'
          ? 'border-[#DC2626] bg-[#DC2626] text-white dark:border-[#F05252] dark:bg-[#F05252] dark:text-[#22090A]'
          : 'border-[#94A3B8] bg-[#F1F5F9] text-[#334155] dark:border-[#E2E8F0] dark:bg-[#E2E8F0] dark:text-[#0F172A]',
      )}
    >
      {category === 'unique' ? t.equipment.categoryUniquePill : t.equipment.categoryCommonPill}
    </span>
  );
}

/**
 * Shared landscape Gear artwork frame: always aspect-[16/10] with object-cover
 * and an optional top-left Unique/Common pill, so no Gear artwork ever letterboxes.
 */
export function GearArtwork({
  image,
  name,
  category,
  alt,
  className,
  imageClassName,
  imageTestId,
  compact,
  loading = 'eager',
  badgeClassName,
  hideBadge = false,
  children,
}: {
  image?: string;
  name: string;
  category: EquipmentCategory;
  alt?: string;
  className?: string;
  imageClassName?: string;
  imageTestId?: string;
  compact?: boolean;
  loading?: 'eager' | 'lazy';
  badgeClassName?: string;
  /** Hide the category pill where the 2px rarity border already communicates Unique vs Common. */
  hideBadge?: boolean;
  children?: ReactNode;
}) {
  return (
    <span
      data-testid="gear-artwork"
      data-category={category}
      data-aspect="16:10"
      {...gearRarityDataAttrs(category)}
      className={cx(
        'relative block aspect-[16/10] w-full overflow-hidden bg-[#2a1a0e]',
        gearRarityBorderClass(category),
        className,
      )}
    >
      <img
        src={assetUrl(image ?? '')}
        alt={alt ?? name}
        data-testid={imageTestId}
        className={cx('h-full w-full object-cover', imageClassName)}
        loading={loading}
        decoding="async"
      />
      {!hideBadge && (
        <GearCategoryBadge
          category={category}
          compact={compact}
          placementClassName={badgeClassName}
        />
      )}
      {children}
    </span>
  );
}
