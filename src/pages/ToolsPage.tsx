import { useEffect, useMemo, useRef, useState, type ComponentType, type Ref } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { interpolate, useI18n } from '../lib/i18n';
import {
  CRYPT_DEFAULTS,
  calculateCrypt,
  formatDdMm,
  loadCryptInputs,
  normalizeCryptInputs,
  saveCryptInputs,
  weekdayLabel,
  type CryptInputs,
} from '../lib/cryptCalculator';
import {
  AWAKENING_DEFAULTS,
  AWAKENING_MAX_CURRENT_LEVEL,
  AWAKENING_MAX_LEVEL,
  AWAKENING_SHOP_MODES,
  calculateAwakening,
  loadAwakeningInputs,
  normalizeAwakeningInputs,
  saveAwakeningInputs,
  type AwakeningInputs,
  type AwakeningShopMode,
} from '../lib/awakeningCalculator';
import { assetUrl, cx, formatNumber } from '../lib/utils';
import { Breadcrumbs } from '../components/ui';

interface ToolDefinition {
  id: string;
  labelKey: 'tabCrypt' | 'tabAwakening';
  component: ComponentType;
}

const TOOLS: ToolDefinition[] = [
  {
    id: 'crypt-stamina',
    labelKey: 'tabCrypt',
    component: CryptStaminaTool,
  },
  {
    id: 'awakening',
    labelKey: 'tabAwakening',
    component: AwakeningCostTool,
  },
];

const DEFAULT_TOOL_ID = TOOLS[0].id;
const TOOL_PARAM_ALIASES: Record<string, string> = {
  'crypt-stamina': 'crypt-stamina',
  crypt: 'crypt-stamina',
  stamina: 'crypt-stamina',
  'underworld-trek': 'crypt-stamina',
  awakening: 'awakening',
  'awakening-cost': 'awakening',
  cost: 'awakening',
};

function resolveToolId(raw: string | null): string {
  if (!raw) return DEFAULT_TOOL_ID;
  const normalized = raw.trim().toLowerCase();
  return TOOL_PARAM_ALIASES[normalized] ?? DEFAULT_TOOL_ID;
}

const NUMBER_FIELDS: Array<{
  key: keyof CryptInputs;
  labelKey: string;
  unitKey: string;
  min?: number;
  max?: number;
}> = [
  { key: 'regenPerHour', labelKey: 'defaultRegenPerHour', unitKey: 'defaultRegenPerHourUnit' },
  { key: 'coinsPerRun', labelKey: 'defaultCoinsPerRun', unitKey: 'defaultCoinsPerRunUnit' },
  { key: 'staminaPerRun', labelKey: 'defaultStaminaPerRun', unitKey: 'defaultStaminaPerRunUnit' },
  { key: 'staminaPerBuy', labelKey: 'defaultStaminaPerBuy', unitKey: 'defaultStaminaPerBuyUnit' },
  { key: 'gemsPerBuy', labelKey: 'defaultGemsPerBuy', unitKey: 'defaultGemsPerBuyUnit' },
  {
    key: 'maxBuysPerDay',
    labelKey: 'defaultMaxBuysPerDay',
    unitKey: 'defaultMaxBuysPerDayUnit',
  },
];

const CRYPT_LV20_COINS = 19200;
const CRYPT_LV25_COINS = 28800;

type CryptHero1Level = 'lv20' | 'lv25';
type CryptHero2Level = 'none' | 'lv20' | 'lv25';

const CRYPT_HERO1_LEVELS: readonly CryptHero1Level[] = ['lv20', 'lv25'];
const CRYPT_HERO2_LEVELS: readonly CryptHero2Level[] = ['none', 'lv20', 'lv25'];
const CRYPT_HERO1_COINS: Record<CryptHero1Level, number> = {
  lv20: CRYPT_LV20_COINS,
  lv25: CRYPT_LV25_COINS,
};
const CRYPT_HERO2_COINS: Record<CryptHero2Level, number> = {
  none: 0,
  lv20: CRYPT_LV20_COINS,
  lv25: CRYPT_LV25_COINS,
};

function cryptPresetForCoins(
  targetCoins: number,
): { hero1: CryptHero1Level; hero2: CryptHero2Level } | null {
  if (targetCoins === CRYPT_LV20_COINS) return { hero1: 'lv20', hero2: 'none' };
  if (targetCoins === CRYPT_LV25_COINS) return { hero1: 'lv25', hero2: 'none' };
  if (targetCoins === CRYPT_LV20_COINS * 2) return { hero1: 'lv20', hero2: 'lv20' };
  if (targetCoins === CRYPT_LV20_COINS + CRYPT_LV25_COINS) {
    return { hero1: 'lv20', hero2: 'lv25' };
  }
  if (targetCoins === CRYPT_LV25_COINS * 2) return { hero1: 'lv25', hero2: 'lv25' };
  return null;
}

function parseNumericInput(raw: string): number {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return 0;
  const value = Number.parseInt(digits, 10);
  return Number.isFinite(value) ? value : 0;
}

function NumberField({
  id,
  label,
  value,
  unit,
  onChange,
  testId,
  min = 0,
  max,
  className,
  inputRef,
}: {
  id: string;
  label: string;
  value: number;
  unit: string;
  onChange: (next: number) => void;
  testId: string;
  min?: number;
  max?: number;
  className?: string;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <label htmlFor={id} className={cx('block min-w-0', className)}>
      <span className="mb-1.5 block text-[12px] font-bold leading-snug text-inksoft">{label}</span>
      <span className="relative block">
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          spellCheck={false}
          value={String(value)}
          data-testid={testId}
          onChange={(event) => {
            const parsed = parseNumericInput(event.target.value);
            const clamped =
              typeof max === 'number' ? Math.min(max, Math.max(min, parsed)) : Math.max(min, parsed);
            onChange(clamped);
          }}
          className="input w-full pr-14 text-right font-bold tabular-nums"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md bg-cream/80 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-muted"
        >
          {unit}
        </span>
      </span>
    </label>
  );
}

function CryptStaminaTool() {
  const { t, lang } = useI18n();
  const [inputs, setInputs] = useState<CryptInputs>(() => loadCryptInputs());
  const [targetMode, setTargetMode] = useState<'preset' | 'custom'>(() =>
    cryptPresetForCoins(inputs.targetCoins) ? 'preset' : 'custom',
  );
  const [hero1Level, setHero1Level] = useState<CryptHero1Level>(
    () => cryptPresetForCoins(inputs.targetCoins)?.hero1 ?? 'lv20',
  );
  const [hero2Level, setHero2Level] = useState<CryptHero2Level>(
    () => cryptPresetForCoins(inputs.targetCoins)?.hero2 ?? 'none',
  );
  const [defaultsOpen, setDefaultsOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const targetInputRef = useRef<HTMLInputElement>(null);
  const focusTargetRef = useRef(false);

  useEffect(() => {
    saveCryptInputs(inputs);
  }, [inputs]);

  useEffect(() => {
    if (focusTargetRef.current && targetMode === 'custom') {
      focusTargetRef.current = false;
      targetInputRef.current?.focus();
      targetInputRef.current?.select();
    }
  }, [targetMode]);

  const result = useMemo(() => calculateCrypt(inputs), [inputs]);

  const setField = (key: keyof CryptInputs, next: number) => {
    setInputs((prev) => normalizeCryptInputs({ ...prev, [key]: next }));
  };

  const handleReset = () => {
    const next = { ...CRYPT_DEFAULTS };
    setInputs(next);
    setTargetMode('preset');
    setHero1Level('lv20');
    setHero2Level('none');
    saveCryptInputs(next);
    setDefaultsOpen(false);
    setDetailsOpen(false);
  };

  const applyHeroTarget = (nextHero1: CryptHero1Level, nextHero2: CryptHero2Level) => {
    setHero1Level(nextHero1);
    setHero2Level(nextHero2);
    setTargetMode('preset');
    setField('targetCoins', CRYPT_HERO1_COINS[nextHero1] + CRYPT_HERO2_COINS[nextHero2]);
  };

  const handleSelectHero1 = (level: CryptHero1Level) => {
    applyHeroTarget(level, hero2Level);
  };

  const handleSelectHero2 = (level: CryptHero2Level) => {
    applyHeroTarget(hero1Level, level);
  };

  const handleToggleCustom = () => {
    if (targetMode === 'custom') {
      setTargetMode('preset');
      setField('targetCoins', CRYPT_HERO1_COINS[hero1Level] + CRYPT_HERO2_COINS[hero2Level]);
    } else {
      focusTargetRef.current = true;
      setTargetMode('custom');
    }
  };

  const heroLevelLabel: Record<'lv20' | 'lv25', string> = {
    lv20: t.tools.heroLevel20,
    lv25: t.tools.heroLevel25,
  };

  const stopWeekday = weekdayLabel(result.stopDate, lang);
  const stopShortDate = formatDdMm(result.stopDate);
  const todayWeekday = weekdayLabel(new Date(), lang);
  const todayShortDate = result.todayShortDate;

  const verdictTone =
    result.verdict === 'free'
      ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
      : result.verdict === 'over'
        ? 'border-red-400/55 bg-red-500/15 text-red-100'
        : 'border-amber-400/50 bg-amber-500/15 text-amber-100';

  const verdictText =
    result.verdict === 'free'
      ? t.tools.verdictFree
      : result.verdict === 'over'
        ? interpolate(t.tools.verdictOver, {
            buys: formatNumber(result.buysNeeded, lang),
            max: formatNumber(result.maxAllowedBuys, lang),
          })
        : interpolate(t.tools.verdictBuy, {
            buys: formatNumber(result.buysNeeded, lang),
            gems: formatNumber(result.gemsNeeded, lang),
            weekday: stopWeekday,
            date: stopShortDate,
          });

  return (
    <div className="space-y-5" data-testid="crypt-tools-page">
      <Breadcrumbs
        items={[
          { label: t.heroes.breadcrumbRoot, to: '/' },
          { label: t.tools.breadcrumb },
        ]}
      />

      <header
        data-testid="crypt-banner"
        className="relative flex min-h-[120px] items-center overflow-hidden rounded-2xl border border-[#3a4b5b] px-5 py-5 text-white shadow-[0_24px_55px_-30px_rgba(15,23,32,0.85)] sm:min-h-[144px] sm:px-8 sm:py-6"
      >
        <img
          data-testid="crypt-banner-image"
          src={assetUrl('images/tools/crypt-exploration-banner.jpg')}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          data-testid="crypt-banner-scrim"
          className="absolute inset-0 bg-gradient-to-r from-[#141A21]/92 via-[#141A21]/68 to-[#141A21]/25"
        />
        <div className="relative max-w-2xl">
          <span
            data-testid="crypt-eyebrow"
            className="inline-flex items-center rounded-full border border-amber-300/35 bg-amber-300/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-amber-200 sm:text-[11px]"
          >
            {t.tools.eyebrow}
          </span>
          <h1
            data-testid="crypt-title"
            className="mt-2.5 text-[26px] font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:text-[36px]"
          >
            {t.tools.title}
          </h1>
          <p
            data-testid="crypt-subtitle"
            className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-slate-100/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)] sm:text-[14px]"
          >
            {t.tools.subtitle}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <section
          data-testid="crypt-input-card"
          className="rounded-2xl border border-borderwarm/80 bg-white p-4 shadow-[0_12px_34px_-24px_rgba(58,38,22,0.55)] transition-colors duration-300 dark:border-[#2A394A] dark:bg-[#17212B] dark:shadow-[0_12px_34px_-24px_rgba(0,0,0,0.85)] sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[17px] font-extrabold tracking-tight text-ink">
                {t.tools.inputsTitle}
              </h2>
              <p className="mt-0.5 text-[12px] leading-snug text-muted">{t.tools.inputsSub}</p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              data-testid="crypt-reset"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-borderwarm bg-paper px-2.5 py-1.5 text-[12px] font-bold text-inksoft transition-colors hover:border-amber/70 hover:bg-amberwash/60 hover:text-ink"
            >
              {t.tools.reset}
            </button>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[12px] font-bold text-inksoft">{t.tools.targetChoose}</p>
                <button
                  type="button"
                  onClick={handleToggleCustom}
                  aria-pressed={targetMode === 'custom'}
                  data-testid="crypt-custom-toggle"
                  className={cx(
                    'inline-flex h-7 shrink-0 items-center rounded-lg border px-2.5 text-[11px] font-bold transition-colors',
                    targetMode === 'custom'
                      ? 'border-amber bg-amberwash/70 text-ink shadow-[inset_0_0_0_1px_rgba(212,134,34,0.35)]'
                      : 'border-borderwarm bg-paper text-inksoft hover:border-amber/60 hover:bg-amberwash/35',
                  )}
                >
                  {t.tools.presetCustom}
                </button>
              </div>

              {targetMode === 'preset' ? (
                <div data-testid="crypt-preset-panel" className="space-y-2">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
                    <span className="text-[11.5px] font-bold text-inksoft">
                      {t.tools.hero1Label}
                    </span>
                    <div
                      role="group"
                      aria-label={t.tools.hero1GroupLabel}
                      className="grid grid-cols-2 gap-1.5"
                    >
                      {CRYPT_HERO1_LEVELS.map((level) => {
                        const active = hero1Level === level;
                        return (
                          <button
                            key={level}
                            type="button"
                            onClick={() => handleSelectHero1(level)}
                            aria-pressed={active}
                            data-testid={`crypt-hero1-${level}`}
                            className={cx(
                              'flex min-h-[44px] min-w-0 flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center leading-tight transition-colors',
                              active
                                ? 'border-amber bg-amberwash/70 text-ink shadow-[inset_0_0_0_1px_rgba(212,134,34,0.35)]'
                                : 'border-borderwarm bg-paper text-inksoft hover:border-amber/60 hover:bg-amberwash/35',
                            )}
                          >
                            <span className="text-[11.5px] font-extrabold leading-tight sm:text-[12px]">
                              {heroLevelLabel[level]}
                            </span>{' '}
                            <span
                              className={cx(
                                'text-[9.5px] font-bold leading-tight sm:text-[10px]',
                                active ? 'text-ink/70' : 'text-muted',
                              )}
                            >
                              ({formatNumber(CRYPT_HERO1_COINS[level], lang)})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
                    <span className="text-[11.5px] font-bold text-inksoft">
                      {t.tools.hero2Label}
                    </span>
                    <div
                      role="group"
                      aria-label={t.tools.hero2GroupLabel}
                      className="grid grid-cols-3 gap-1.5"
                    >
                      {CRYPT_HERO2_LEVELS.map((level) => {
                        const active = hero2Level === level;
                        const coins = CRYPT_HERO2_COINS[level];
                        return (
                          <button
                            key={level}
                            type="button"
                            onClick={() => handleSelectHero2(level)}
                            aria-pressed={active}
                            data-testid={`crypt-hero2-${level}`}
                            className={cx(
                              'flex min-h-[44px] min-w-0 flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center leading-tight transition-colors',
                              active
                                ? 'border-amber bg-amberwash/70 text-ink shadow-[inset_0_0_0_1px_rgba(212,134,34,0.35)]'
                                : 'border-borderwarm bg-paper text-inksoft hover:border-amber/60 hover:bg-amberwash/35',
                            )}
                          >
                            <span className="text-[11.5px] font-extrabold leading-tight sm:text-[12px]">
                              {level === 'none' ? t.tools.hero2None : heroLevelLabel[level]}
                            </span>
                            {level !== 'none' && (
                              <>
                                {' '}
                                <span
                                  className={cx(
                                    'text-[9.5px] font-bold leading-tight sm:text-[10px]',
                                    active ? 'text-ink/70' : 'text-muted',
                                  )}
                                >
                                  (+{formatNumber(coins, lang)})
                                </span>
                              </>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end pt-0.5">
                    <span
                      data-testid="crypt-target-summary"
                      data-target={inputs.targetCoins}
                      className="inline-flex items-center rounded-full border border-amber/40 bg-amberwash/55 px-3 py-1 text-[11.5px] font-bold leading-none text-ink"
                    >
                      {interpolate(t.tools.targetSummary, {
                        target: formatNumber(inputs.targetCoins, lang),
                      })}
                    </span>
                  </div>
                </div>
              ) : (
                <NumberField
                  id="crypt-target-coins"
                  label={t.tools.targetLabel}
                  value={inputs.targetCoins}
                  unit={t.tools.targetUnit}
                  testId="crypt-targetCoins-input"
                  inputRef={targetInputRef}
                  onChange={(next) => setField('targetCoins', next)}
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumberField
                id="crypt-current-coins"
                label={t.tools.currentCoinsLabel}
                value={inputs.currentCoins}
                unit={t.tools.currentCoinsUnit}
                testId="crypt-currentCoins"
                onChange={(next) => setField('currentCoins', next)}
              />
              <NumberField
                id="crypt-current-stamina"
                label={t.tools.currentStaminaLabel}
                value={inputs.currentStamina}
                unit={t.tools.currentStaminaUnit}
                testId="crypt-currentStamina"
                onChange={(next) => setField('currentStamina', next)}
              />
              <NumberField
                id="crypt-remaining-days"
                label={t.tools.remainingDaysLabel}
                value={inputs.remainingDays}
                unit={t.tools.remainingDaysUnit}
                testId="crypt-remainingDays"
                min={0}
                onChange={(next) => setField('remainingDays', next)}
              />
              <NumberField
                id="crypt-remaining-hours"
                label={t.tools.remainingHoursLabel}
                value={inputs.remainingHours}
                unit={t.tools.remainingHoursUnit}
                testId="crypt-remainingHours"
                min={0}
                max={23}
                onChange={(next) => setField('remainingHours', next)}
              />
            </div>

            <div className="rounded-xl border border-borderwarm/70 bg-creamlight/45 dark:bg-cream/45">
              <button
                type="button"
                onClick={() => setDefaultsOpen((open) => !open)}
                aria-expanded={defaultsOpen}
                aria-controls="crypt-game-defaults"
                data-testid="crypt-defaults-toggle"
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left text-[12.5px] font-bold text-inksoft transition-colors hover:bg-amberwash/35"
              >
                <span>
                  {t.tools.defaultsToggle} {defaultsOpen ? '▴' : '▾'}
                </span>
              </button>
              {defaultsOpen && (
                <div
                  id="crypt-game-defaults"
                  data-testid="crypt-game-defaults"
                  className="border-t border-borderwarm/60 px-3.5 pb-3.5 pt-3"
                >
                  <p className="mb-3 text-[11.5px] leading-snug text-muted">
                    {t.tools.defaultsHint}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {NUMBER_FIELDS.map((field) => (
                      <NumberField
                        key={field.key}
                        id={`crypt-default-${field.key}`}
                        label={t.tools[field.labelKey as keyof typeof t.tools] as string}
                        value={inputs[field.key]}
                        unit={t.tools[field.unitKey as keyof typeof t.tools] as string}
                        testId={`crypt-default-${field.key}`}
                        onChange={(next) => setField(field.key, next)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section
          data-testid="crypt-result-card"
          className="relative overflow-hidden rounded-2xl border border-[rgba(229,169,60,0.6)] p-4 text-white shadow-[0_24px_50px_-30px_rgba(15,23,32,0.9)] sm:p-5"
          style={{ backgroundColor: '#142026' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl"
          />
          <div className="relative space-y-3.5">
            <div
              role="status"
              aria-live="polite"
              data-testid="crypt-verdict"
              data-verdict={result.verdict}
              className={cx(
                'rounded-xl border px-3.5 py-2.5 text-[13px] font-bold leading-snug sm:text-[14px]',
                verdictTone,
              )}
            >
              {verdictText}
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div
                data-testid="crypt-kpi-buys"
                className="rounded-xl border border-[rgba(229,169,60,0.45)] bg-[rgba(245,158,11,0.14)] px-2.5 py-3 sm:px-3.5"
              >
                <p className="text-[10.5px] font-bold uppercase leading-tight tracking-[0.05em] text-amber-200/90">
                  {t.tools.kpiBuys}
                </p>
                <p
                  data-testid="crypt-kpi-buys-value"
                  className="mt-1 text-[24px] font-extrabold leading-none tabular-nums text-amber-100 sm:text-[28px]"
                >
                  {formatNumber(result.buysNeeded, lang)}
                </p>
                <p
                  data-testid="crypt-kpi-buys-sub"
                  className="mt-1.5 text-[11px] font-semibold text-white/65"
                >
                  {interpolate(t.tools.daysCount, { count: result.buyDays })}
                </p>
              </div>
              <div
                data-testid="crypt-kpi-gems"
                className="rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-3 sm:px-3.5"
              >
                <p className="text-[10.5px] font-bold uppercase leading-tight tracking-[0.05em] text-white/60">
                  {t.tools.kpiGems}
                </p>
                <p
                  data-testid="crypt-kpi-gems-value"
                  className="mt-1 text-[24px] font-extrabold leading-none tabular-nums text-white sm:text-[28px]"
                >
                  {formatNumber(result.gemsNeeded, lang)}
                </p>
                <p
                  data-testid="crypt-kpi-gems-sub"
                  className="mt-1.5 text-[11px] font-semibold text-white/60"
                >
                  {t.tools.kpiGemsUnit}
                </p>
              </div>
              <div
                data-testid="crypt-kpi-stop"
                className="rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-3 sm:px-3.5"
              >
                <p className="text-[10.5px] font-bold uppercase leading-tight tracking-[0.05em] text-white/60">
                  {t.tools.kpiStop}
                </p>
                <p
                  data-testid="crypt-kpi-stop-value"
                  className="mt-1 text-[20px] font-extrabold leading-tight tabular-nums text-white sm:text-[24px]"
                >
                  {result.buysNeeded === 0 ? t.tools.today : stopShortDate}
                </p>
                <p
                  data-testid="crypt-kpi-stop-sub"
                  className="mt-1.5 text-[11px] font-semibold leading-tight text-white/60"
                >
                  {result.buysNeeded === 0
                    ? `${todayWeekday}, ${todayShortDate}`
                    : stopWeekday}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
              <button
                type="button"
                onClick={() => setDetailsOpen((open) => !open)}
                aria-expanded={detailsOpen}
                aria-controls="crypt-details"
                data-testid="crypt-details-toggle"
                className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-[12px] font-bold text-slate-200 transition-colors hover:bg-white/[0.05] sm:text-[12.5px]"
              >
                <span>
                  {detailsOpen ? `${t.tools.hideDetails} ▴` : `${t.tools.showDetails} ▾`}
                </span>
              </button>
              {detailsOpen && (
                <dl
                  id="crypt-details"
                  data-testid="crypt-details"
                  className="divide-y divide-white/10 border-t border-white/10 px-3.5"
                >
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-[11.5px] font-semibold leading-snug text-white/65">
                      {t.tools.coinsNeeded}
                    </dt>
                    <dd
                      data-testid="crypt-breakdown-missing"
                      className="text-[13px] font-extrabold tabular-nums text-white"
                    >
                      {formatNumber(result.missingCoins, lang)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-[11.5px] font-semibold leading-snug text-white/65">
                      {t.tools.sweepsNeeded}
                    </dt>
                    <dd
                      data-testid="crypt-breakdown-runs"
                      className="text-[13px] font-extrabold tabular-nums text-white"
                    >
                      {formatNumber(result.runsNeeded, lang)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-[11.5px] font-semibold leading-snug text-white/65">
                      {t.tools.totalStamina}
                    </dt>
                    <dd
                      data-testid="crypt-breakdown-total"
                      className="text-[13px] font-extrabold tabular-nums text-white"
                    >
                      {formatNumber(result.staminaNeeded, lang)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-[11.5px] font-semibold leading-snug text-white/65">
                      {interpolate(t.tools.regenStamina, {
                        hours: formatNumber(result.totalHours, lang),
                      })}
                    </dt>
                    <dd
                      data-testid="crypt-breakdown-regen"
                      className="text-[13px] font-extrabold tabular-nums text-white"
                    >
                      {formatNumber(result.regenStamina, lang)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-[11.5px] font-semibold leading-snug text-white/65">
                      {t.tools.staminaToBuy}
                    </dt>
                    <dd
                      data-testid="crypt-breakdown-buy"
                      className="text-[13px] font-extrabold tabular-nums text-white"
                    >
                      {formatNumber(result.staminaToBuy, lang)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-[11.5px] font-semibold leading-snug text-white/65">
                      {interpolate(t.tools.finalCoins, {
                        excess: formatNumber(result.excessCoins, lang),
                      })}
                    </dt>
                    <dd
                      data-testid="crypt-breakdown-final"
                      className="text-[13px] font-extrabold tabular-nums text-white"
                    >
                      {formatNumber(result.finalCoins, lang)}
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function AwakeningCostTool() {
  const { t, lang } = useI18n();
  const [inputs, setInputs] = useState<AwakeningInputs>(() => loadAwakeningInputs());
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    saveAwakeningInputs(inputs);
  }, [inputs]);

  const result = useMemo(() => calculateAwakening(inputs), [inputs]);

  const updateInputs = (patch: Partial<AwakeningInputs>) => {
    setInputs((prev) => normalizeAwakeningInputs({ ...prev, ...patch }));
  };

  const handleReset = () => {
    const next = { ...AWAKENING_DEFAULTS };
    setInputs(next);
    saveAwakeningInputs(next);
    setDetailsOpen(false);
  };

  const quick20Target = Math.min(
    AWAKENING_MAX_LEVEL,
    Math.max(20, inputs.currentLevel + 1),
  );
  const quick25Target = AWAKENING_MAX_LEVEL;
  const quick20Active =
    inputs.targetLevel === quick20Target &&
    (quick20Target !== quick25Target || inputs.currentLevel < 20);
  const quick25Active = inputs.targetLevel === quick25Target && !quick20Active;

  const shopModeLabels: Record<AwakeningShopMode, string> = {
    direct: t.tools.awakeningShopDirect,
    chests: t.tools.awakeningShopChests,
    both: t.tools.awakeningShopBoth,
  };
  const shopModePacks: Record<AwakeningShopMode, string> = {
    direct: '120k/200',
    chests: '180k/200',
    both: '300k/400',
  };

  return (
    <div className="space-y-5" data-testid="awakening-tools-page">
      <Breadcrumbs
        items={[
          { label: t.heroes.breadcrumbRoot, to: '/' },
          { label: t.tools.breadcrumb },
        ]}
      />

      <header
        data-testid="awakening-banner"
        className="relative flex min-h-[120px] items-center overflow-hidden rounded-2xl border border-[#3a4b5b] px-5 py-5 text-white shadow-[0_24px_55px_-30px_rgba(15,23,32,0.85)] sm:min-h-[144px] sm:px-8 sm:py-6"
      >
        <img
          data-testid="awakening-banner-image"
          src={assetUrl('images/tools/awakening-cost-banner.jpg')}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-right sm:object-center"
        />
        <div
          aria-hidden="true"
          data-testid="awakening-banner-scrim"
          className="absolute inset-0 bg-gradient-to-r from-[#141A21]/92 via-[#141A21]/72 to-[#141A21]/18"
        />
        <div className="relative max-w-2xl">
          <span
            data-testid="awakening-eyebrow"
            className="inline-flex items-center rounded-full border border-amber-300/35 bg-amber-300/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-amber-200 sm:text-[11px]"
          >
            {t.tools.awakeningEyebrow}
          </span>
          <h1
            data-testid="awakening-title"
            className="mt-2 text-[24px] font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-[32px]"
          >
            {t.tools.awakeningTitle}
          </h1>
          <p
            data-testid="awakening-subtitle"
            className="mt-1 max-w-xl text-[13px] leading-relaxed text-slate-200/90 sm:text-[14px]"
          >
            {t.tools.awakeningSubtitle}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <section
          data-testid="awakening-input-card"
          className="rounded-2xl border border-borderwarm/80 bg-white p-4 shadow-[0_12px_34px_-24px_rgba(58,38,22,0.55)] transition-colors duration-300 dark:border-[#2A394A] dark:bg-[#17212B] dark:shadow-[0_12px_34px_-24px_rgba(0,0,0,0.85)] sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[17px] font-extrabold tracking-tight text-ink">
                {t.tools.awakeningInputsTitle}
              </h2>
              <p className="mt-0.5 text-[12px] leading-snug text-muted">
                {t.tools.awakeningInputsSub}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              data-testid="awakening-reset"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-borderwarm bg-paper px-2.5 py-1.5 text-[12px] font-bold text-inksoft transition-colors hover:border-amber/70 hover:bg-amberwash/60 hover:text-ink"
            >
              {t.tools.reset}
            </button>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <p className="mb-1.5 text-[12px] font-bold text-inksoft">
                {t.tools.awakeningQuickTargets}
              </p>
              <div
                role="group"
                aria-label={t.tools.awakeningQuickTargetGroup}
                className="grid grid-cols-2 gap-2"
              >
                <button
                  type="button"
                  onClick={() => updateInputs({ targetLevel: quick20Target })}
                  aria-pressed={quick20Active}
                  data-testid="awakening-preset-20"
                  className={cx(
                    'flex min-h-[48px] items-center justify-center rounded-xl border px-2 py-2 text-center text-[12.5px] font-bold leading-tight transition-colors sm:text-[13px]',
                    quick20Active
                      ? 'border-amber bg-amberwash/70 text-ink shadow-[inset_0_0_0_1px_rgba(212,134,34,0.35)]'
                      : 'border-borderwarm bg-paper text-inksoft hover:border-amber/60 hover:bg-amberwash/35',
                  )}
                >
                  {t.tools.awakeningPreset20}
                </button>
                <button
                  type="button"
                  onClick={() => updateInputs({ targetLevel: quick25Target })}
                  aria-pressed={quick25Active}
                  data-testid="awakening-preset-25"
                  className={cx(
                    'flex min-h-[48px] items-center justify-center rounded-xl border px-2 py-2 text-center text-[12.5px] font-bold leading-tight transition-colors sm:text-[13px]',
                    quick25Active
                      ? 'border-amber bg-amberwash/70 text-ink shadow-[inset_0_0_0_1px_rgba(212,134,34,0.35)]'
                      : 'border-borderwarm bg-paper text-inksoft hover:border-amber/60 hover:bg-amberwash/35',
                  )}
                >
                  {t.tools.awakeningPreset25}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumberField
                id="awakening-current-level"
                label={t.tools.awakeningCurrentLevel}
                value={inputs.currentLevel}
                unit={t.tools.awakeningLevelUnit}
                testId="awakening-current-level"
                min={0}
                max={AWAKENING_MAX_CURRENT_LEVEL}
                onChange={(next) => updateInputs({ currentLevel: next })}
              />
              <NumberField
                id="awakening-target-level"
                label={t.tools.awakeningTargetLevel}
                value={inputs.targetLevel}
                unit={t.tools.awakeningLevelUnit}
                testId="awakening-target-level"
                min={Math.min(AWAKENING_MAX_LEVEL, inputs.currentLevel + 1)}
                max={AWAKENING_MAX_LEVEL}
                onChange={(next) => updateInputs({ targetLevel: next })}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <NumberField
                id="awakening-owned-material"
                label={t.tools.awakeningOwnedMaterial}
                value={inputs.ownedMaterial}
                unit={t.tools.awakeningMaterialUnit}
                testId="awakening-owned-material"
                min={0}
                onChange={(next) => updateInputs({ ownedMaterial: next })}
              />
            </div>

            <div>
              <p className="mb-1.5 text-[12px] font-bold text-inksoft">
                {t.tools.awakeningShopLabel}
              </p>
              <div
                role="group"
                aria-label={t.tools.awakeningShopGroupLabel}
                data-testid="awakening-shop-group"
                className="grid grid-cols-3 gap-1 rounded-xl border border-borderwarm bg-cream/60 p-1"
              >
                {AWAKENING_SHOP_MODES.map((mode) => {
                  const active = inputs.shopMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={active}
                      data-testid={`awakening-shop-${mode}`}
                      onClick={() => updateInputs({ shopMode: mode })}
                      className={cx(
                        'flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg px-1.5 py-1.5 text-center transition-colors',
                        active
                          ? 'bg-amber text-[#2b1a0e] shadow-[0_2px_8px_-4px_rgba(58,38,22,0.55)]'
                          : 'text-inksoft hover:bg-soft/80 hover:text-ink',
                      )}
                    >
                      <span className="text-[11.5px] font-extrabold leading-tight sm:text-[12px]">
                        {shopModeLabels[mode]}
                      </span>{' '}
                      <span
                        className={cx(
                          'text-[9.5px] font-bold leading-none sm:text-[10px]',
                          active ? 'text-[#2b1a0e]/75' : 'text-muted',
                        )}
                      >
                        ({shopModePacks[mode]})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section
          data-testid="awakening-result-card"
          data-current-level={result.currentLevel}
          data-target-level={result.targetLevel}
          data-total-material={result.totalMaterial}
          data-missing-material={result.missingMaterial}
          data-upgrade-gold={result.upgradeGold}
          data-shop-mode={result.shopMode}
          data-shop-packs={result.shopPacks}
          data-shop-gold={result.shopGold}
          data-total-gold={result.totalGoldWithShop}
          className="relative overflow-hidden rounded-2xl border border-[rgba(229,169,60,0.6)] p-4 text-white shadow-[0_24px_50px_-30px_rgba(15,23,32,0.9)] sm:p-5"
          style={{ backgroundColor: '#142026' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl"
          />
          <div className="relative space-y-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-amber-200/85">
                  {t.tools.awakeningResultEyebrow}
                </p>
                <h2 className="mt-0.5 text-[17px] font-extrabold tracking-tight text-white">
                  {t.tools.awakeningResultTitle}
                </h2>
              </div>
              <span
                data-testid="awakening-level-range"
                className="inline-flex shrink-0 items-center rounded-full border border-amber-300/35 bg-amber-300/10 px-2.5 py-1 text-[10.5px] font-bold text-amber-200"
              >
                {interpolate(t.tools.awakeningLevelRange, {
                  from: result.currentLevel,
                  to: result.targetLevel,
                })}
              </span>
            </div>

            <div className="@container">
              <div className="grid grid-cols-1 gap-2 @md:grid-cols-3 @md:gap-3">
                <div
                  data-testid="awakening-kpi-missing"
                  className="rounded-xl border border-[rgba(229,169,60,0.45)] bg-[rgba(245,158,11,0.14)] px-3 py-2.5 sm:px-3.5 sm:py-3"
                >
                  <p className="text-[10.5px] font-bold uppercase leading-tight tracking-[0.05em] text-amber-200/90">
                    {t.tools.awakeningKpiMissing}
                  </p>
                  <p
                    data-testid="awakening-kpi-missing-value"
                    className={cx(
                      'mt-1 font-extrabold tabular-nums',
                      result.isReady
                        ? 'text-[20px] leading-tight text-emerald-100 @md:text-[16px]'
                        : 'text-[28px] leading-none text-amber-100 @md:text-[21px]',
                    )}
                  >
                    {result.isReady
                      ? t.tools.awakeningReady
                      : formatNumber(result.missingMaterial, lang)}
                  </p>
                  <p
                    data-testid="awakening-kpi-missing-sub"
                    className="mt-1.5 text-[11px] font-semibold leading-snug text-white/65"
                  >
                    {interpolate(t.tools.awakeningOfTotal, {
                      total: formatNumber(result.totalMaterial, lang),
                    })}
                  </p>
                </div>
                <div
                  data-testid="awakening-kpi-upgrade-gold"
                  className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5 sm:px-3.5 sm:py-3"
                >
                  <p className="text-[10.5px] font-bold uppercase leading-tight tracking-[0.05em] text-white/60">
                    {t.tools.awakeningKpiUpgradeGold}
                  </p>
                  <p
                    data-testid="awakening-kpi-upgrade-gold-value"
                    className="mt-1 text-[28px] font-extrabold leading-none tabular-nums text-white @md:text-[21px]"
                  >
                    {formatNumber(result.upgradeGold, lang)}
                  </p>
                  <p
                    data-testid="awakening-kpi-upgrade-gold-sub"
                    className="mt-1.5 text-[11px] font-semibold leading-snug text-white/60"
                  >
                    {interpolate(t.tools.awakeningLevelCount, { count: result.levelCount })}
                  </p>
                </div>
                <div
                  data-testid="awakening-kpi-total"
                  className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5 sm:px-3.5 sm:py-3"
                >
                  <p className="text-[10.5px] font-bold uppercase leading-tight tracking-[0.05em] text-white/60">
                    {t.tools.awakeningKpiTotalGold}
                  </p>
                  <p
                    data-testid="awakening-kpi-total-value"
                    className="mt-1 text-[28px] font-extrabold leading-none tabular-nums text-amber-100 @md:text-[21px]"
                  >
                    {formatNumber(result.totalGoldWithShop, lang)}
                  </p>
                  <p
                    data-testid="awakening-kpi-total-breakdown"
                    className="mt-1.5 text-[10.5px] font-semibold leading-snug text-white/65"
                  >
                    {t.tools.awakeningUpgradeShort} {formatNumber(result.upgradeGold, lang)} +{' '}
                    {t.tools.awakeningShopShort} {formatNumber(result.shopGold, lang)}
                  </p>
                </div>
              </div>
            </div>

            <div
              data-testid="awakening-shop-summary"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11.5px]">
                <span className="font-bold text-white/80">
                  {t.tools.awakeningShopShort} · {shopModeLabels[inputs.shopMode]}
                </span>
                <span
                  data-testid="awakening-shop-packs"
                  data-packs={result.shopPacks}
                  className="font-semibold text-white/70"
                >
                  {result.shopPacks > 0
                    ? interpolate(t.tools.awakeningShopSummaryPacks, {
                        packs: formatNumber(result.shopPacks, lang),
                        qty: formatNumber(result.shopPackMaterial, lang),
                      })
                    : t.tools.awakeningShopSummaryNone}
                </span>
              </div>
              {result.shopPacks > 0 && (
                <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[11px] font-semibold text-white/60">
                  <span data-testid="awakening-shop-pack-cost">
                    {interpolate(t.tools.awakeningShopSummaryPackCost, {
                      cost: formatNumber(result.shopPackCost, lang),
                    })}
                  </span>
                  <span data-testid="awakening-shop-gold" className="font-bold text-white/80">
                    {formatNumber(result.shopGold, lang)} {t.tools.awakeningGoldUnit}
                  </span>
                </div>
              )}
            </div>

            <details
              open={detailsOpen}
              onToggle={(event) => setDetailsOpen(event.currentTarget.open)}
              data-testid="awakening-breakdown"
              className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]"
            >
              <summary
                data-testid="awakening-breakdown-toggle"
                className="flex w-full cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-2.5 text-left text-[12px] font-bold text-slate-200 transition-colors hover:bg-white/[0.05] sm:text-[12.5px] [&::-webkit-details-marker]:hidden"
              >
                <span className="min-w-0">{t.tools.awakeningBreakdownTitle}</span>
                <span className="shrink-0 text-[11px] font-semibold text-white/55">
                  {detailsOpen ? `${t.tools.hideDetails} ▴` : `${t.tools.showDetails} ▾`}
                </span>
              </summary>
              <div
                data-testid="awakening-breakdown-content"
                className="border-t border-white/10 px-3.5 pb-3 pt-2.5"
              >
                <div className="overflow-x-auto">
                  <table
                    data-testid="awakening-breakdown-table"
                    className="w-full border-collapse text-left"
                  >
                    <thead>
                      <tr className="text-[10px] font-bold uppercase leading-tight tracking-[0.04em] text-white/55">
                        <th scope="col" className="pb-1.5 pr-2 font-bold">
                          {t.tools.awakeningColLevel}
                        </th>
                        <th scope="col" className="px-2 pb-1.5 text-right font-bold">
                          {t.tools.awakeningColMaterial}
                        </th>
                        <th scope="col" className="px-2 pb-1.5 text-right font-bold">
                          {t.tools.awakeningColGold}
                        </th>
                        <th scope="col" className="pb-1.5 pl-2 text-right font-bold">
                          {t.tools.awakeningColCumulative}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {result.rows.map((row) => (
                        <tr
                          key={row.level}
                          data-testid={`awakening-breakdown-row-${row.level}`}
                          data-level={row.level}
                          data-material={row.material}
                          data-gold={row.gold}
                          data-cumulative-material={row.cumulativeMaterial}
                          className="text-[11.5px] font-semibold text-white/85"
                        >
                          <td className="whitespace-nowrap py-1.5 pr-2 font-bold text-white">
                            Lv.{row.level}
                          </td>
                          <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums">
                            {formatNumber(row.material, lang)}
                          </td>
                          <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums">
                            {formatNumber(row.gold, lang)}
                          </td>
                          <td className="whitespace-nowrap py-1.5 pl-2 text-right tabular-nums text-amber-100/90">
                            {formatNumber(row.cumulativeMaterial, lang)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </details>
          </div>
        </section>
      </div>
    </div>
  );
}

export function ToolsPage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const rawTab = searchParams.get('tab') ?? location.hash.replace(/^#/, '');
  const activeToolId = resolveToolId(rawTab);
  const activeTool = TOOLS.find((tool) => tool.id === activeToolId) ?? TOOLS[0];
  const ActiveTool = activeTool.component;

  const selectTool = (id: string) => {
    const next = new URLSearchParams(searchParams);
    if (id === DEFAULT_TOOL_ID) {
      next.delete('tab');
    } else {
      next.set('tab', id);
    }
    const search = next.toString();
    navigate(
      { pathname: location.pathname, search: search ? `?${search}` : '', hash: '' },
      { replace: true },
    );
  };

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label={t.tools.tabsLabel}
        data-testid="tools-tablist"
        className="grid w-full grid-cols-2 gap-1 rounded-xl border border-borderwarm bg-cream/60 p-1"
      >
        {TOOLS.map((tool) => {
          const active = tool.id === activeTool.id;
          return (
            <button
              key={tool.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`tool-tab-${tool.id}`}
              data-active={active ? 'true' : 'false'}
              onClick={() => selectTool(tool.id)}
              className={cx(
                'flex h-9 min-w-0 items-center justify-center rounded-lg px-2 text-center text-[12px] font-extrabold leading-none transition-colors sm:text-[13px]',
                active
                  ? 'bg-amber text-[#2b1a0e] shadow-[0_2px_8px_-4px_rgba(58,38,22,0.55)]'
                  : 'text-inksoft hover:bg-soft/80 hover:text-ink',
              )}
            >
              <span className="truncate">{t.tools[tool.labelKey]}</span>
            </button>
          );
        })}
      </div>
      <ActiveTool />
    </div>
  );
}
