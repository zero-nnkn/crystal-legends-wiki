import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  glossaryColorHex,
  tokenizeGlossaryText,
  type GlossaryTerm,
} from '../data/glossary';
import { interpolate, useI18n } from '../lib/i18n';
import { useTheme } from '../lib/theme';
import { cx } from '../lib/utils';
import { IconArrowRight, IconX } from './Icons';

interface ActiveGlossaryTerm {
  term: GlossaryTerm;
  anchor: HTMLElement;
  pinned: boolean;
}

interface PopoverPosition {
  top: number;
  left: number;
}

const POPOVER_MARGIN = 12;
const POPOVER_GAP = 10;
const HOVER_CLOSE_DELAY = 180;

/**
 * Renders plain skill / awakening text with safely tokenized glossary terms.
 * No dangerouslySetInnerHTML is used; matches become accessible inline spans
 * that open either a hover/focus popover (desktop) or a tap-toggle popover
 * (mobile), dismissed by Escape, outside click or re-tap.
 */
export function RichSkillText({ text, className }: { text: string; className?: string }) {
  const { lang, t } = useI18n();
  const { effectiveTheme } = useTheme();
  const tokens = useMemo(() => tokenizeGlossaryText(text), [text]);

  const [active, setActive] = useState<ActiveGlossaryTerm | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<PopoverPosition | null>(null);
  const activeRef = useRef<ActiveGlossaryTerm | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverHoverRef = useRef(false);
  const suppressFocusOpenRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(
    (anchorElement?: HTMLElement) => {
      clearCloseTimer();
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        const current = activeRef.current;
        if (!current) return;
        if (current.pinned || popoverHoverRef.current) return;
        if (anchorElement && current.anchor !== anchorElement) return;
        setActive(null);
      }, HOVER_CLOSE_DELAY);
    },
    [clearCloseTimer],
  );

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  // Escape and outside click / tap dismiss the open popover.
  useEffect(() => {
    if (!active) return undefined;
    const anchorElement = active.anchor;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setActive(null);
      if (document.activeElement !== anchorElement) {
        suppressFocusOpenRef.current = true;
        anchorElement.focus?.({ preventScroll: true });
        window.setTimeout(() => {
          suppressFocusOpenRef.current = false;
        }, 0);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (anchorElement.contains(target)) return;
      setActive(null);
    };
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [active]);

  // Keep the fixed popover inside the viewport on every size (incl. 390px).
  useLayoutEffect(() => {
    if (!active) {
      setPopoverPosition(null);
      return undefined;
    }
    const updatePosition = () => {
      const popover = popoverRef.current;
      if (!popover) return;
      const anchorRect = active.anchor.getBoundingClientRect();
      const popRect = popover.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const width = Math.min(popRect.width, viewportWidth - POPOVER_MARGIN * 2);
      let left = anchorRect.left + anchorRect.width / 2 - width / 2;
      left = Math.min(
        Math.max(left, POPOVER_MARGIN),
        Math.max(POPOVER_MARGIN, viewportWidth - width - POPOVER_MARGIN),
      );
      let top = anchorRect.bottom + POPOVER_GAP;
      if (top + popRect.height > viewportHeight - POPOVER_MARGIN) {
        const above = anchorRect.top - POPOVER_GAP - popRect.height;
        if (above >= POPOVER_MARGIN) {
          top = above;
        } else {
          top = Math.max(
            POPOVER_MARGIN,
            Math.min(top, viewportHeight - POPOVER_MARGIN - popRect.height),
          );
        }
      }
      setPopoverPosition({ top: Math.round(top), left: Math.round(left) });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [active, lang]);

  const openHover = (term: GlossaryTerm, anchorElement: HTMLElement) => {
    clearCloseTimer();
    setActive((previous) => {
      if (previous?.pinned) return previous;
      if (previous && previous.anchor === anchorElement && previous.term.id === term.id) {
        return previous;
      }
      return { term, anchor: anchorElement, pinned: false };
    });
  };

  const toggleClick = (term: GlossaryTerm, anchorElement: HTMLElement) => {
    clearCloseTimer();
    setActive((previous) => {
      if (previous && previous.anchor === anchorElement && previous.term.id === term.id) {
        if (previous.pinned) return null;
        return { ...previous, pinned: true };
      }
      return { term, anchor: anchorElement, pinned: true };
    });
  };

  const handleBlur = (anchorElement: HTMLElement) => {
    window.setTimeout(() => {
      const current = activeRef.current;
      if (!current) return;
      if (current.anchor !== anchorElement) return;
      if (current.pinned || popoverHoverRef.current) return;
      if (popoverRef.current?.contains(document.activeElement)) return;
      setActive(null);
    }, 120);
  };

  const activeColor = active
    ? glossaryColorHex(active.term.colorGroup, effectiveTheme)
    : undefined;

  return (
    <span className={cx('rich-skill-text', className)}>
      {tokens.map((token, index) => {
        if (token.kind === 'text') return token.text;
        const colorHex = glossaryColorHex(token.term.colorGroup, effectiveTheme);
        const isActive = Boolean(
          active && active.term.id === token.term.id,
        );
        return (
          <span
            key={`${index}-${token.term.id}`}
            role="button"
            tabIndex={0}
            data-glossary-term={token.term.id}
            data-color-group={token.term.colorGroup}
            aria-haspopup="dialog"
            aria-expanded={isActive}
            className={cx(
              'glossary-term inline font-semibold underline decoration-dotted underline-offset-2',
              isActive && 'glossary-term-active',
            )}
            style={{ color: colorHex }}
            onClick={(event: ReactMouseEvent<HTMLSpanElement>) => {
              event.preventDefault();
              toggleClick(token.term, event.currentTarget);
            }}
            onMouseEnter={(event) => openHover(token.term, event.currentTarget)}
            onMouseLeave={(event) => scheduleClose(event.currentTarget)}
            onFocus={(event) => {
              if (suppressFocusOpenRef.current) {
                suppressFocusOpenRef.current = false;
                return;
              }
              openHover(token.term, event.currentTarget);
            }}
            onBlur={(event) => handleBlur(event.currentTarget)}
            onKeyDown={(event: ReactKeyboardEvent<HTMLSpanElement>) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleClick(token.term, event.currentTarget);
              }
            }}
          >
            {token.text}
          </span>
        );
      })}
      {active &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={interpolate(t.glossary.tooltipLabel, {
              term: lang === 'vi' ? active.term.termVi : active.term.termEn,
            })}
            data-testid="glossary-tooltip"
            data-term-id={active.term.id}
            data-color-group={active.term.colorGroup}
            className="glossary-popover"
            style={{
              top: popoverPosition?.top ?? 0,
              left: popoverPosition?.left ?? POPOVER_MARGIN,
              visibility: popoverPosition ? 'visible' : 'hidden',
            }}
            onMouseEnter={() => {
              popoverHoverRef.current = true;
              clearCloseTimer();
            }}
            onMouseLeave={() => {
              popoverHoverRef.current = false;
              scheduleClose(active.anchor);
            }}
            onFocusCapture={() => {
              popoverHoverRef.current = true;
              clearCloseTimer();
            }}
            onBlurCapture={(event: FocusEvent<HTMLDivElement>) => {
              if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
              popoverHoverRef.current = false;
              scheduleClose(active.anchor);
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p
                  className="text-[13.5px] font-extrabold leading-snug"
                  style={{ color: activeColor }}
                >
                  {lang === 'vi' ? active.term.termVi : active.term.termEn}
                </p>
                {lang === 'vi' && (
                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted">
                    {active.term.termEn}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label={t.glossary.tooltipClose}
                className="glossary-popover-close"
              >
                <IconX size={13} />
              </button>
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-inksoft">
              {lang === 'vi' ? active.term.meaningVi : active.term.meaningEn}
            </p>
            {lang === 'vi' && (
              <p lang="en" className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                {active.term.meaningEn}
              </p>
            )}
            <Link
              to={`/guides/glossary#${active.term.id}`}
              onClick={() => setActive(null)}
              className="glossary-popover-link"
            >
              {t.glossary.tooltipLink}
              <IconArrowRight size={12} />
            </Link>
          </div>,
          document.body,
        )}
    </span>
  );
}
