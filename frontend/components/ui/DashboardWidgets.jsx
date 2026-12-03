'use client';

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import { ArrowUpRight, CheckCircle2, XCircle } from 'lucide-react';
import PhotoViewButton from '../PhotoViewButton';

export const E_OUT = [0.22, 1, 0.36, 1];
export const E_INOUT = [0.65, 0, 0.35, 1];
export const E_P4 = [0.16, 1, 0.3, 1];

export const cardV = {
  hidden: { opacity: 0, y: 24, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.65, ease: E_OUT },
  },
};

export const rowV = {
  hidden: { opacity: 0, x: 14 },
  show: (i = 0) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, ease: E_OUT, delay: 0.15 + i * 0.04 },
  }),
};

export function useCountUp(to, { duration = 1.1, delay = 0.25 } = {}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? to : 0);
  const [val, setVal] = useState(reduce ? to : 0);

  useEffect(() => {
    if (reduce) {
      setVal(to);
      return;
    }
    const ctrl = animate(mv, to, {
      duration,
      delay,
      ease: E_OUT,
      onUpdate: (latest) => setVal(latest),
    });
    return () => ctrl.stop();
  }, [to, duration, delay, reduce, mv]);

  return val;
}

export function CountUp({ value, suffix = '', decimals = 0 }) {
  const v = useCountUp(Number(value) || 0);
  const factor = 10 ** decimals;
  const formatted =
    decimals > 0
      ? (Math.round(v * factor) / factor).toFixed(decimals)
      : Math.round(v).toLocaleString();
  return (
    <>
      {formatted}
      {suffix}
    </>
  );
}

export function Highlight({ text, q }) {
  const str = String(text || '');
  const query = String(q || '').trim();
  if (!query) return str;
  const idx = str.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return str;
  return (
    <>
      {str.slice(0, idx)}
      <mark>{str.slice(idx, idx + query.length)}</mark>
      {str.slice(idx + query.length)}
    </>
  );
}

export function Card({ children, className = '', area, label, lift }) {
  return (
    <motion.section
      variants={cardV}
      initial="hidden"
      animate="show"
      style={area ? { gridArea: area } : undefined}
      aria-label={label}
      whileHover={lift ? { y: -3 } : undefined}
      transition={{ duration: 0.25, ease: E_OUT }}
      className={`relative min-w-0 rounded-[20px] bg-card p-[18px] shadow-[var(--fy-shadow)] sm:p-5 ${className}`}
    >
      {children}
    </motion.section>
  );
}

export function CardTitle({ children, id }) {
  return (
    <h2
      id={id}
      className="text-[17px] font-semibold tracking-[-0.02em] text-foreground sm:text-[18px]"
    >
      {children}
    </h2>
  );
}

export function ViewHead({ title, sub, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[30px]">
          {title}
        </h1>
        {sub ? (
          <p className="mt-1 text-[14px] text-muted-foreground">{sub}</p>
        ) : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2.5">{children}</div> : null}
    </div>
  );
}

export function StatCard({
  title,
  value,
  suffix = '',
  decimals = 0,
  note,
  hero = false,
  area,
  href,
  onOpen,
}) {
  const actionClass = `fy-focus grid h-[32px] w-[32px] flex-none place-items-center rounded-full transition-all duration-300 hover:rotate-45 sm:h-[38px] sm:w-[38px] ${
    hero
      ? 'bg-[#f1f8f3] text-[var(--fy-950)] hover:bg-[var(--fy-400)]'
      : 'shadow-[inset_0_0_0_1.5px_currentColor] hover:bg-foreground hover:text-card'
  }`;

  return (
    <Card
      area={area}
      lift
      className={`flex min-h-[146px] flex-col xl:min-h-[160px] ${
        hero ? 'fy-hero' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <h2 className="text-[14.5px] font-medium tracking-[-0.015em] sm:text-[16px]">
          {title}
        </h2>
        {href ? (
          <Link href={href} aria-label={`Open ${title}`} className={actionClass}>
            <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </Link>
        ) : onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Open ${title}`}
            className={actionClass}
          >
            <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        ) : null}
      </div>

      <p className="mb-2 mt-auto pt-3 text-[36px] font-semibold leading-none tracking-[-0.04em] sm:text-[44px]">
        <CountUp value={value} suffix={suffix} decimals={decimals} />
      </p>

      {note ? (
        <p
          className={`text-[12px] sm:text-[13px] ${
            hero ? 'text-[#b9e6cb]' : 'text-muted-foreground'
          }`}
        >
          {note}
        </p>
      ) : null}
    </Card>
  );
}

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function BarsCard({
  collections = [],
  title = 'Weekly Collections',
  area = 'an',
}) {
  const cardRef = useRef(null);
  const barRefs = useRef([]);
  const tipRef = useRef(null);
  const [sel, setSel] = useState(new Date().getDay());
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const id = useId();

  const bars = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(now.getDate() - now.getDay());

    const counts = Array(7).fill(0);
    for (const col of collections) {
      if (!col?.createdAt) continue;
      const d = new Date(col.createdAt);
      if (d >= startOfWeek) {
        counts[d.getDay()] += 1;
      }
    }

    const maxCount = Math.max(1, ...counts);
    const todayIdx = now.getDay();

    return DAY_LABELS.map((d, i) => {
      const count = counts[i];
      const pct = count === 0 ? 18 : Math.max(25, Math.round((count / maxCount) * 96));
      let kind = 'plan';
      if (count > 0) {
        if (i === todayIdx) kind = 'dark';
        else if (count === maxCount) kind = 'mid';
        else kind = 'light';
      }
      return {
        d,
        full: DAY_FULL[i],
        count,
        v: pct,
        kind,
      };
    });
  }, [collections]);

  useLayoutEffect(() => {
    const place = () => {
      const c = cardRef.current;
      const b = barRefs.current[sel];
      const t = tipRef.current;
      if (!c || !b || !t) return;
      const cr = c.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      setPos({
        x: br.left + br.width / 2 - cr.left - t.offsetWidth / 2,
        y: br.top - cr.top - t.offsetHeight - 10,
      });
    };
    place();
    const c = cardRef.current;
    if (!c) return;
    const ro = new ResizeObserver(place);
    ro.observe(c);
    return () => ro.disconnect();
  }, [sel, ready, bars]);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 600);
    return () => window.clearTimeout(t);
  }, []);

  const selectedBar = bars[sel] || bars[0];

  return (
    <motion.section
      ref={cardRef}
      variants={cardV}
      initial="hidden"
      animate="show"
      style={{ gridArea: area }}
      aria-labelledby={`${id}-h`}
      className="relative flex min-w-0 flex-col rounded-[20px] bg-card p-[18px] shadow-[var(--fy-shadow)] sm:p-5"
    >
      <CardTitle id={`${id}-h`}>{title}</CardTitle>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Collections logged per day this week
      </p>
      <ol className="mt-5 grid min-h-[165px] flex-1 grid-cols-7 gap-2 sm:gap-3 xl:min-h-[148px]">
        {bars.map((bar, i) => (
          <li key={bar.full} className="grid min-w-0 grid-rows-[1fr_auto] gap-2.5">
            <button
              ref={(el) => {
                barRefs.current[i] = el;
              }}
              type="button"
              aria-label={`${bar.full}, ${bar.count} collections`}
              aria-pressed={sel === i}
              onPointerEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
              onClick={() => setSel(i)}
              style={{ height: `${bar.v}%` }}
              className="fy-focus relative min-h-10 w-full self-end overflow-hidden rounded-full [-webkit-tap-highlight-color:transparent]"
            >
              <motion.span
                initial={{ y: '101%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.85, ease: E_P4, delay: 0.25 + i * 0.05 }}
                className={`absolute inset-0 rounded-[inherit] transition-[filter] hover:brightness-110 ${
                  bar.kind === 'plan'
                    ? 'fy-hatch'
                    : bar.kind === 'mid'
                    ? 'bg-[var(--fy-700)]'
                    : bar.kind === 'light'
                    ? 'bg-[var(--fy-400)]'
                    : 'bg-[var(--fy-strong)]'
                }`}
              />
            </button>
            <span
              aria-hidden="true"
              className={`text-center text-sm ${
                sel === i ? 'font-semibold text-foreground' : 'text-[var(--fy-faint)]'
              }`}
            >
              {bar.d}
            </span>
          </li>
        ))}
      </ol>
      <motion.div
        ref={tipRef}
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
          x: pos.x,
          y: pos.y,
          opacity: ready ? 1 : 0,
          scale: ready ? 1 : 0.8,
        }}
        transition={{
          x: { duration: 0.35, ease: E_OUT },
          y: { duration: 0.35, ease: E_OUT },
          opacity: { duration: 0.25 },
        }}
        className="fy-stem pointer-events-none absolute left-0 top-0 z-[2] whitespace-nowrap rounded-[7px] bg-card px-2 py-[3px] text-[11px] font-semibold text-foreground shadow-[0_0_0_1px_var(--border),0_6px_16px_-8px_rgb(19_26_21/0.35)]"
      >
        {selectedBar.full.slice(0, 3)}: {selectedBar.count}
      </motion.div>
    </motion.section>
  );
}

export function Gauge({ completed = 0, cancelled = 0, label = 'Completed' }) {
  const raw = useId();
  const pid = `fy-hatch-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const total = completed + cancelled;
  const completedPct = total > 0 ? (completed / total) * 100 : 0;
  const cancelledPct = total > 0 ? (cancelled / total) * 100 : 0;
  const pct = useCountUp(Math.round(completedPct), { duration: 1.1, delay: 0.3 });

  const segs = [
    { k: 'completed', len: completedPct, off: 0 },
    { k: 'cancelled', len: cancelledPct, off: -completedPct },
  ];
  const stroke = {
    completed: 'var(--fy-700)',
    cancelled: `url(#${pid})`,
  };
  const D = 'M32 120a98 98 0 0 1 196 0';

  return (
    <div className="relative mx-auto mt-3 grid w-full max-w-[280px] flex-1 place-items-end">
      <svg viewBox="0 0 260 142" className="h-auto w-full overflow-visible" aria-hidden="true">
        <defs>
          <pattern id={pid} patternUnits="userSpaceOnUse" width="8" height="8">
            <rect width="8" height="8" style={{ fill: 'var(--card)' }} />
            <path
              d="M-2 2l4-4M0 8l8-8M6 10l4-4"
              style={{ stroke: 'var(--fy-hatch)', strokeWidth: 2 }}
            />
          </pattern>
        </defs>
        <path
          d={D}
          pathLength={100}
          fill="none"
          strokeWidth={44}
          strokeLinecap="round"
          style={{ stroke: 'var(--muted)' }}
        />
        {[...segs].reverse().map((s, i) => (
          <motion.path
            key={s.k}
            d={D}
            pathLength={100}
            fill="none"
            strokeWidth={44}
            strokeLinecap="round"
            style={{ stroke: stroke[s.k] }}
            initial={{ strokeDasharray: '0 100', strokeDashoffset: 0, opacity: 0 }}
            animate={{
              strokeDasharray: `${s.len} 100`,
              strokeDashoffset: s.off,
              opacity: s.len < 0.5 ? 0 : 1,
            }}
            transition={{ duration: 1.1, ease: E_INOUT, delay: 0.25 + (1 - i) * 0.08 }}
          />
        ))}
      </svg>
      <p className="absolute inset-x-0 bottom-0 grid justify-items-center">
        <span className="text-[40px] font-semibold leading-none tracking-[-0.05em] xl:text-[44px]">
          {Math.round(pct)}%
        </span>
        <span className="mt-1 text-[13px] text-muted-foreground">{label}</span>
      </p>
    </div>
  );
}

export function ReadOnlyCollectionBoard({
  collections = [],
  searchQuery = '',
  showCitizen = false,
  showCentre = true,
}) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = collections.filter((col) => {
    if (!q) return true;
    const text = [
      col.centreId?.name,
      col.userId?.name,
      col.userId?.email,
      col.operatorId?.name,
      col._id,
      col.status,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return text.includes(q);
  });

  const columns = [
    {
      id: 'completed',
      title: 'Completed',
      dot: 'var(--fy-700)',
      icon: CheckCircle2,
      items: filtered.filter((c) => c.status !== 'cancelled'),
    },
    {
      id: 'cancelled',
      title: 'Cancelled',
      dot: 'var(--fy-rose)',
      icon: XCircle,
      items: filtered.filter((c) => c.status === 'cancelled'),
    },
  ];

  return (
    <div className="fy-kanban-2">
      {columns.map((colGroup) => {
        const Icon = colGroup.icon;
        return (
          <div
            key={colGroup.id}
            className="flex flex-col rounded-[20px] bg-[color-mix(in_srgb,var(--muted)_70%,var(--background))] p-3.5 shadow-[inset_0_0_0_1px_var(--border)]"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: colGroup.dot }}
                />
                <h3 className="text-[15px] font-semibold text-foreground">
                  {colGroup.title}
                </h3>
              </div>
              <span className="rounded-md bg-card px-2 py-0.5 text-xs font-semibold text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)]">
                {colGroup.items.length}
              </span>
            </div>

            {colGroup.items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center text-xs text-muted-foreground">
                No {colGroup.title.toLowerCase()} collections.
              </div>
            ) : (
              <div className="grid gap-3">
                {colGroup.items.map((item, idx) => (
                  <motion.article
                    key={item._id}
                    custom={idx}
                    variants={rowV}
                    initial="hidden"
                    animate="show"
                    className="rounded-2xl bg-card p-4 shadow-[var(--fy-shadow)] ring-1 ring-border"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        {showCitizen ? (
                          <p className="truncate text-[15px] font-semibold text-foreground">
                            <Highlight
                              text={item.userId?.name || 'Citizen'}
                              q={searchQuery}
                            />
                          </p>
                        ) : null}
                        {showCentre ? (
                          <p
                            className={`truncate ${
                              showCitizen
                                ? 'text-xs text-muted-foreground'
                                : 'text-[15px] font-semibold text-foreground'
                            }`}
                          >
                            <Highlight
                              text={item.centreId?.name || 'Collection Centre'}
                              q={searchQuery}
                            />
                          </p>
                        ) : null}
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.status === 'cancelled'
                            ? 'bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]'
                            : 'bg-[var(--fy-soft)] text-[var(--fy-text)]'
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        {item.status}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-muted/60 px-3 py-2 text-xs">
                      <div>
                        <span className="block text-[10px] uppercase text-muted-foreground">
                          Plastic
                        </span>
                        <span className="font-semibold text-foreground">
                          {item.plasticWeight} kg
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-muted-foreground">
                          Metal
                        </span>
                        <span className="font-semibold text-foreground">
                          {item.metalWeight} kg
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-muted-foreground">
                          General
                        </span>
                        <span className="font-semibold text-foreground">
                          {item.generalWeight} kg
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">
                        {new Date(item.createdAt).toLocaleDateString()} ·{' '}
                        <strong className="text-foreground">
                          {item.totalWeight} kg
                        </strong>
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[var(--fy-text)]">
                          +{item.totalCoins} Coins
                        </span>
                        {item.imageUrl ? (
                          <PhotoViewButton imageUrl={item.imageUrl} />
                        ) : null}
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function LoadingSkeleton({ label = 'Loading...' }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-[150px] animate-pulse rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]"
          >
            <div className="h-4 w-28 rounded bg-muted" />
            <div className="mt-8 h-9 w-20 rounded bg-muted" />
          </div>
        ))}
      </div>
      <div className="rounded-[20px] bg-card p-6 text-center text-sm text-muted-foreground shadow-[var(--fy-shadow)]">
        {label}
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-[20px] bg-card p-8 text-center shadow-[var(--fy-shadow)]">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description ? (
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-3 text-sm font-medium text-[var(--fy-rose)] ring-1 ring-current/20">
      {message}
    </div>
  );
}
