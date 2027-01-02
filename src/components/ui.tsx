import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import type { DetailNode } from '../lib/types';
import { cx } from '../lib/utils';
import { IconSearch, IconX } from './Icons';

export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-muted">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
          {index > 0 && (
            <span className="text-separator" aria-hidden="true">
              /
            </span>
          )}
          {item.to ? (
            <Link to={item.to} className="transition-colors hover:text-ink">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-teal" aria-current="page">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function PageHeader({
  title,
  meta,
  description,
  className,
  children,
}: {
  title: ReactNode;
  meta?: ReactNode;
  description?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header className={cx('border-b border-borderwarm/70 pb-3', className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-1.5">
        <h1 className="text-[25px] font-extrabold leading-tight tracking-tight text-ink sm:text-[30px]">{title}</h1>
        {meta && (
          <p className="pb-1 text-[13px] font-medium text-muted" aria-live="polite">
            {meta}
          </p>
        )}
      </div>
      {description && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{description}</p>}
      {children}
    </header>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
  size = 'md',
  autoFocus,
  className,
  id,
  inputRef,
  testId,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  size?: 'md' | 'lg';
  autoFocus?: boolean;
  className?: string;
  id?: string;
  inputRef?: Ref<HTMLInputElement>;
  testId?: string;
}) {
  const { t } = useI18n();
  return (
    <div className={cx('relative', className)}>
      <span
        className={cx(
          'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mutedsoft',
          size === 'lg' && 'left-3.5',
        )}
        aria-hidden="true"
      >
        <IconSearch size={size === 'lg' ? 19 : 16} />
      </span>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoFocus={autoFocus}
        autoComplete="off"
        spellCheck={false}
        data-testid={testId}
        className={cx('input appearance-none pl-9 pr-9', size === 'lg' && 'py-3 pl-11 text-base', className)}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          data-testid={testId ? `${testId}-clear` : undefined}
          aria-label={t.common.clear}
          title={t.common.clear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted transition hover:bg-cream hover:text-ink"
        >
          <IconX size={14} />
        </button>
      )}
    </div>
  );
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-md border border-borderwarm/80 bg-paper/70 px-2 py-0.5 text-[11px] font-semibold text-inksoft',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  hint,
  action,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center justify-center px-6 py-14 text-center">
      {icon && (
        <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-borderwarm/70 bg-cream/60 text-muted">
          {icon}
        </span>
      )}
      <h2 className="text-base font-bold text-ink">{title}</h2>
      {hint && <p className="mt-1.5 max-w-md text-sm text-muted">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function DetailNodes({ nodes, className }: { nodes: DetailNode[]; className?: string }) {
  if (!nodes.length) return null;
  let numberedIndex = 0;
  return (
    <div className={cx('space-y-1.5', className)}>
      {nodes.map((node, index) => {
        const indent = node.depth > 0 ? { paddingLeft: `${node.depth * 1.1}rem` } : undefined;
        if (node.kind === 'heading') {
          numberedIndex = 0;
          return (
            <h4
              key={`${index}-${node.text}`}
              style={indent}
              className={cx(
                'pt-1.5 text-[13px] font-bold text-ink first:pt-0',
                node.depth > 0 && 'text-xs text-inksoft',
              )}
            >
              {node.text}
            </h4>
          );
        }
        if (node.kind === 'bullet' || node.kind === 'numbered') {
          if (node.kind === 'numbered') numberedIndex += 1;
          else numberedIndex = 0;
          return (
            <div
              key={`${index}-${node.text}`}
              style={indent}
              className="flex gap-2 text-[13px] leading-relaxed text-inksoft"
            >
              <span
                className={cx(
                  'mt-[2px] w-4 shrink-0 text-right text-[11px] font-bold',
                  node.kind === 'numbered' ? 'text-teal' : 'text-amber',
                )}
                aria-hidden="true"
              >
                {node.kind === 'numbered' ? `${numberedIndex}.` : '•'}
              </span>
              <span className="min-w-0">{node.text}</span>
            </div>
          );
        }
        numberedIndex = 0;
        return (
          <p key={`${index}-${node.text}`} style={indent} className="text-[13px] leading-relaxed text-inksoft">
            {node.text}
          </p>
        );
      })}
    </div>
  );
}
