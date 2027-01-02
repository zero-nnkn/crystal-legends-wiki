import type { ReactNode } from 'react';
import { useI18n } from '../lib/i18n';
import {
  ATTRIBUTE_KEYS,
  ATTRIBUTE_META,
  heroInitialStarOptions,
  heroPositionOptions,
} from '../lib/data';
import type { AttributeKey, EquipmentCategory, HeroElement, HeroPosition } from '../lib/types';
import { assetUrl, cx } from '../lib/utils';
import { ELEMENT_ICON, HERO_ELEMENTS } from './ElementBadge';
import {
  IconAgility,
  IconCrown,
  IconFormationBack,
  IconFormationFront,
  IconFormationMid,
  IconGem,
  IconIntelligence,
  IconStar,
  IconStrength,
  IconX,
} from './Icons';
import { SearchInput } from './ui';

type FilterTint = 'neutral' | 'strength' | 'agility' | 'intelligence' | 'unique' | 'common';

const TINT_CLASS: Record<FilterTint, { idle: string; active: string }> = {
  neutral: {
    idle: 'border-borderwarm bg-paper/85 text-inksoft hover:border-borderhover hover:bg-cream',
    active: 'border-amber bg-amberwash text-ink ring-2 ring-amber/30 shadow-[inset_0_0_0_1px_rgba(212,134,34,0.55)]',
  },
  strength: {
    idle: 'border-[#D9A08C] bg-[#FBECE4] text-[#A15038] hover:border-[#C97B63] hover:bg-[#F7E0D4] dark:border-[#7A4A3C] dark:bg-[#3A2420] dark:text-[#F2B8A0] dark:hover:border-[#A65F4B] dark:hover:bg-[#48302A]',
    active: 'border-amber bg-amberwash text-[#8A3F2A] ring-2 ring-amber/30 shadow-[inset_0_0_0_1px_rgba(212,134,34,0.55)] dark:text-[#F5C7AE]',
  },
  agility: {
    idle: 'border-[#B7C99A] bg-[#EFF4E4] text-[#5F7A3C] hover:border-[#95AE70] hover:bg-[#E7EFD8] dark:border-[#4E6B3F] dark:bg-[#23301E] dark:text-[#B6D79A] dark:hover:border-[#6E9458] dark:hover:bg-[#2C3C25]',
    active: 'border-amber bg-amberwash text-[#4F6A30] ring-2 ring-amber/30 shadow-[inset_0_0_0_1px_rgba(212,134,34,0.55)] dark:text-[#C8E3AE]',
  },
  intelligence: {
    idle: 'border-teal/45 bg-tealwash/75 text-tealdeep hover:border-teal hover:bg-tealwash',
    active: 'border-amber bg-amberwash text-tealdeep ring-2 ring-amber/30 shadow-[inset_0_0_0_1px_rgba(212,134,34,0.55)]',
  },
  unique: {
    idle: 'border-amber/50 bg-amberwash/75 text-goldink hover:border-amber hover:bg-amberwash',
    active: 'border-amber bg-amberwash text-goldink ring-2 ring-amber/30 shadow-[inset_0_0_0_1px_rgba(212,134,34,0.55)]',
  },
  common: {
    idle: 'border-teal/45 bg-tealwash/75 text-tealdeep hover:border-teal hover:bg-tealwash',
    active: 'border-amber bg-amberwash text-tealdeep ring-2 ring-amber/30 shadow-[inset_0_0_0_1px_rgba(212,134,34,0.55)]',
  },
};

const ELEMENT_FILTER_CLASS: Record<HeroElement, { idle: string; active: string }> = {
  fire: {
    idle: 'border-[#EAB38A] bg-[#FFF3E6] hover:border-[#D9642B] hover:bg-[#FDE8D6] dark:border-[#7A4A32] dark:bg-[#2E211A] dark:hover:border-[#D9642B] dark:hover:bg-[#3B2A20]',
    active:
      'border-[#D9642B] bg-[#FFF1E6] ring-2 ring-[#D9642B]/40 shadow-[0_0_0_1px_rgba(217,100,43,0.35)] dark:border-[#E58A4E] dark:bg-[#3A261B] dark:ring-[#E58A4E]/45',
  },
  ice: {
    idle: 'border-[#A9D7EC] bg-[#E9F6FC] hover:border-[#2F8FBF] hover:bg-[#DDF1FA] dark:border-[#2F5A70] dark:bg-[#182B35] dark:hover:border-[#4C9CC9] dark:hover:bg-[#1E3542]',
    active:
      'border-[#2F8FBF] bg-[#E9F6FC] ring-2 ring-[#2F8FBF]/40 shadow-[0_0_0_1px_rgba(47,143,191,0.35)] dark:border-[#4C9CC9] dark:bg-[#182B35] dark:ring-[#4C9CC9]/45',
  },
  lightning: {
    idle: 'border-[#EAD98A] bg-[#FFF8DC] hover:border-[#C9A227] hover:bg-[#FFF2C2] dark:border-[#6B5C2A] dark:bg-[#2E2A18] dark:hover:border-[#C9A227] dark:hover:bg-[#3A341D]',
    active:
      'border-[#C9A227] bg-[#FFF8DC] ring-2 ring-[#C9A227]/45 shadow-[0_0_0_1px_rgba(201,162,39,0.35)] dark:border-[#D8B23A] dark:bg-[#2E2A18] dark:ring-[#D8B23A]/45',
  },
};

function IconFilterButton({
  active,
  onClick,
  label,
  tint = 'neutral',
  dataFilter,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  tint?: FilterTint;
  dataFilter?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      data-filter={dataFilter}
      className={cx(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors',
        active ? TINT_CLASS[tint].active : TINT_CLASS[tint].idle,
      )}
    >
      {children}
    </button>
  );
}

function FilterGroup({
  group,
  label,
  children,
}: {
  group: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      data-filter-group={group}
      className="inline-flex items-center gap-1 rounded-xl border border-borderwarm/70 bg-cream/45 p-1"
    >
      {children}
    </div>
  );
}

export function FilterResetButton({
  onClick,
  disabled,
  testId = 'filter-reset',
}: {
  onClick: () => void;
  disabled?: boolean;
  testId?: string;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={t.common.reset}
      aria-label={t.common.reset}
      data-testid={testId}
      className="btn h-9 px-2.5 text-[12px]"
    >
      <IconX size={14} strokeWidth={2} className="shrink-0" />
      {t.common.reset}
    </button>
  );
}

export function HeroFilterBar({
  query,
  onQueryChange,
  attribute,
  onAttributeChange,
  element,
  onElementChange,
  position,
  onPositionChange,
  stars,
  onStarsChange,
  onReset,
  searchPlaceholder,
  testId = 'hero-filter-bar',
}: {
  query: string;
  onQueryChange: (value: string) => void;
  attribute: AttributeKey | 'all';
  onAttributeChange: (value: AttributeKey | 'all') => void;
  element: HeroElement | 'all';
  onElementChange: (value: HeroElement | 'all') => void;
  position: HeroPosition | 'all';
  onPositionChange: (value: HeroPosition | 'all') => void;
  stars: 1 | 2 | 3 | 'all';
  onStarsChange: (value: 1 | 2 | 3 | 'all') => void;
  onReset: () => void;
  searchPlaceholder: string;
  testId?: string;
}) {
  const { t, lang } = useI18n();
  const hasActiveFilters =
    Boolean(query.trim()) ||
    attribute !== 'all' ||
    element !== 'all' ||
    (heroPositionOptions.length > 0 && position !== 'all') ||
    (heroInitialStarOptions.length > 0 && stars !== 'all');

  const attributeIcons: Record<string, ReactNode> = {
    strength: <IconStrength size={22} className="shrink-0" />,
    agility: <IconAgility size={22} className="shrink-0" />,
    intelligence: <IconIntelligence size={22} className="shrink-0" />,
  };
  const attributeTints: Record<string, FilterTint> = {
    strength: 'strength',
    agility: 'agility',
    intelligence: 'intelligence',
  };

  const positionMeta: Record<HeroPosition, { icon: ReactNode; label: string }> = {
    front: { icon: <IconFormationFront size={16} />, label: t.heroes.positionFront },
    mid: { icon: <IconFormationMid size={16} />, label: t.heroes.positionMid },
    back: { icon: <IconFormationBack size={16} />, label: t.heroes.positionBack },
  };

  return (
    <div className={cx('flex flex-wrap items-center gap-2')} data-testid={testId}>
      <SearchInput
        value={query}
        onChange={onQueryChange}
        placeholder={searchPlaceholder}
        ariaLabel={searchPlaceholder}
        className="w-full sm:w-60 lg:w-72"
      />

      <FilterGroup group="attribute" label={t.heroes.attributeFilterLabel}>
        {ATTRIBUTE_KEYS.map((key) => (
          <IconFilterButton
            key={key}
            active={attribute === key}
            onClick={() => onAttributeChange(attribute === key ? 'all' : key)}
            label={`${ATTRIBUTE_META[key].short} · ${ATTRIBUTE_META[key].label[lang]}`}
            tint={attributeTints[key]}
            dataFilter={key}
          >
            {attributeIcons[key]}
          </IconFilterButton>
        ))}
      </FilterGroup>

      <FilterGroup group="element" label={t.elements.filterLabel}>
        {HERO_ELEMENTS.map((key) => {
          const active = element === key;
          const label = t.elements[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onElementChange(active ? 'all' : key)}
              aria-pressed={active}
              aria-label={label}
              title={label}
              data-filter={key}
              data-testid={`element-filter-${key}`}
              className={cx(
                'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border p-[3px] transition-colors',
                active ? ELEMENT_FILTER_CLASS[key].active : ELEMENT_FILTER_CLASS[key].idle,
              )}
            >
              <img
                src={assetUrl(ELEMENT_ICON[key])}
                alt=""
                width={64}
                height={64}
                loading="eager"
                decoding="async"
                draggable={false}
                className="h-full w-full rounded-full object-cover"
              />
            </button>
          );
        })}
      </FilterGroup>

      {heroPositionOptions.length > 0 && (
        <FilterGroup group="position" label={t.heroes.positionFilterLabel}>
          {heroPositionOptions.map((key) => (
            <IconFilterButton
              key={key}
              active={position === key}
              onClick={() => onPositionChange(position === key ? 'all' : key)}
              label={positionMeta[key].label}
              dataFilter={key}
            >
              {positionMeta[key].icon}
            </IconFilterButton>
          ))}
        </FilterGroup>
      )}

      {heroInitialStarOptions.length > 0 && (
        <FilterGroup group="stars" label={t.heroes.starsFilterLabel}>
          {heroInitialStarOptions.map((star) => (
            <IconFilterButton
              key={star}
              active={stars === star}
              onClick={() => onStarsChange(stars === star ? 'all' : star)}
              label={`${t.heroes.starsFilterLabel}: ${star}★`}
              dataFilter={String(star)}
            >
              <span className="inline-flex items-center gap-0.5 text-[12px] font-extrabold leading-none tracking-tight">
                {star}
                <IconStar size={10} />
              </span>
            </IconFilterButton>
          ))}
        </FilterGroup>
      )}

      <FilterResetButton onClick={onReset} disabled={!hasActiveFilters} />
    </div>
  );
}

export function GearFilterBar({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  onReset,
  testId = 'gear-filter-bar',
}: {
  query: string;
  onQueryChange: (value: string) => void;
  category: EquipmentCategory | 'all';
  onCategoryChange: (value: EquipmentCategory | 'all') => void;
  onReset: () => void;
  testId?: string;
}) {
  const { t } = useI18n();
  const hasActiveFilters = Boolean(query.trim()) || category !== 'all';

  return (
    <div className="flex flex-wrap items-center gap-2" data-testid={testId}>
      <SearchInput
        value={query}
        onChange={onQueryChange}
        placeholder={t.equipment.searchPlaceholder}
        ariaLabel={t.equipment.searchPlaceholder}
        className="w-full sm:w-60 lg:w-72"
      />

      <FilterGroup group="gear-category" label={t.equipment.categoryFilterLabel}>
        <button
          type="button"
          onClick={() => onCategoryChange(category === 'unique' ? 'all' : 'unique')}
          aria-pressed={category === 'unique'}
          aria-label={t.equipment.categoryUnique}
          title={t.equipment.categoryUnique}
          data-filter="unique"
          className={cx(
            'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12px] font-bold transition-colors',
            category === 'unique'
              ? 'border-[#DF6714] bg-[#DF6714] text-white ring-2 ring-[#DF6714]/30 shadow-[0_2px_8px_-3px_rgba(223,103,20,0.55)] dark:border-[#EE7621] dark:bg-[#EE7621] dark:text-[#1D0D03] dark:ring-[#EE7621]/30'
              : 'border-[#DF6714]/45 bg-[#DF6714]/12 text-[#B84E0A] hover:border-[#DF6714] hover:bg-[#DF6714]/20 dark:border-[#EE7621]/45 dark:bg-[#EE7621]/14 dark:text-[#FDBA8C] dark:hover:border-[#EE7621] dark:hover:bg-[#EE7621]/24',
          )}
        >
          <IconCrown size={15} />
          {t.equipment.categoryUniquePill}
        </button>
        <button
          type="button"
          onClick={() => onCategoryChange(category === 'common' ? 'all' : 'common')}
          aria-pressed={category === 'common'}
          aria-label={t.equipment.categoryCommon}
          title={t.equipment.categoryCommon}
          data-filter="common"
          className={cx(
            'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12px] font-bold transition-colors',
            category === 'common'
              ? 'border-[#B6913B] bg-[#B6913B] text-white ring-2 ring-[#B6913B]/30 shadow-[0_2px_8px_-3px_rgba(182,145,59,0.55)] dark:border-[#CCA954] dark:bg-[#CCA954] dark:text-[#1F1605] dark:ring-[#CCA954]/30'
              : 'border-[#B6913B]/45 bg-[#B6913B]/12 text-[#7A5B14] hover:border-[#B6913B] hover:bg-[#B6913B]/20 dark:border-[#CCA954]/45 dark:bg-[#CCA954]/14 dark:text-[#E7CA7E] dark:hover:border-[#CCA954] dark:hover:bg-[#CCA954]/24',
          )}
        >
          <IconGem size={15} />
          {t.equipment.categoryCommonPill}
        </button>
      </FilterGroup>

      <FilterResetButton onClick={onReset} disabled={!hasActiveFilters} />
    </div>
  );
}
