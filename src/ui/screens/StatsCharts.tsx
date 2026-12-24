// The charts of the Stats page (D-68): hand-drawn SVG, no chart library. Each chart is one `svg role="img"` whose
// aria-label says the finding in one sentence; the numbers are also in a "Show as a table" table next to it
// (StatsTable). Meaning never rests on colour alone: line, band and squares differ by shape and fill.
import type { ReactNode } from 'react';
import type { StatsCalibrationBin, StatsPoint } from '../../app/statsView';
import { useT } from '../../i18n/t';
import styles from './Stats.module.css';

const W = 600;
const PASS = 3;

/** A chart: its title, the picture (its one-sentence label is on the svg), a text legend, then the table disclosure. */
export function ChartFrame({ title, legend, children, table }: { title: string; legend?: ReactNode; children: ReactNode; table: ReactNode }) {
  return (
    <figure className={styles.chart}>
      <p className={styles.chartTitle}>{title}</p>
      {children}
      {legend && <figcaption className={styles.legend}>{legend}</figcaption>}
      {table}
    </figure>
  );
}

/** "Show as a table": a real table (caption, th scope) in a focusable, labelled scroll region. */
export function StatsTable({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  const { t } = useT();
  return (
    <details className={styles.details}>
      <summary className={styles.summary}>{t('stats.table')}</summary>
      <div className={styles.scroll} role="region" aria-label={caption} tabIndex={0}>
        <table className={styles.table}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, k) =>
                  k === 0 ? (
                    <th key={k} scope="row">
                      {c}
                    </th>
                  ) : (
                    <td key={k}>{c}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/** x positions of n slots across the plot. */
function slots(n: number, left: number, right: number): (i: number) => number {
  const w = W - left - right;
  return (i) => left + (n <= 1 ? w / 2 : (w * i) / (n - 1));
}

/** S2: expected errors day by day, the range band where a snapshot exists, the pass mark at 3, and the mocks. */
export function ErrorsChart({ series, label }: { series: StatsPoint[]; label: string }) {
  const { fmtDate } = useT();
  const H = 200;
  const pad = { top: 12, right: 16, bottom: 28, left: 32 };
  const peak = Math.max(10, ...series.map((p) => Math.max(p.hi ?? 0, p.mid, ...p.mockErrors)));
  const top = Math.min(30, Math.ceil(peak / 5) * 5);
  const y = (v: number) => pad.top + (H - pad.top - pad.bottom) * (1 - Math.min(v, top) / top);
  const x = slots(series.length, pad.left + 8, pad.right + 8);
  // the band, one polygon per run of days that have a range
  const runs: StatsPoint[][] = [];
  let run: StatsPoint[] = [];
  series.forEach((p) => {
    if (p.lo !== null && p.hi !== null) run.push(p);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  });
  if (run.length) runs.push(run);
  const at = (p: StatsPoint) => series.indexOf(p);
  const band = (r: StatsPoint[]) => {
    if (r.length === 1) {
      const p = r[0]!;
      const cx = x(at(p));
      return `${cx - 4},${y(p.hi!)} ${cx + 4},${y(p.hi!)} ${cx + 4},${y(p.lo!)} ${cx - 4},${y(p.lo!)}`;
    }
    return [...r.map((p) => `${x(at(p))},${y(p.hi!)}`), ...r.reverse().map((p) => `${x(at(p))},${y(p.lo!)}`)].join(' ');
  };
  const first = series[0];
  const last = series[series.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} role="img" aria-label={label} data-testid="chart-errors">
      {[0, PASS, top].map((v) => (
        <text key={v} className={styles.tick} x={pad.left - 6} y={y(v) + 4} textAnchor="end">
          {v}
        </text>
      ))}
      <line className={styles.axis} x1={pad.left} x2={W - pad.right} y1={y(0)} y2={y(0)} />
      {runs.map((r, i) => (
        <polygon key={i} className={styles.band} points={band(r.slice())} />
      ))}
      <line className={styles.passLine} x1={pad.left} x2={W - pad.right} y1={y(PASS)} y2={y(PASS)} />
      {series.length > 1 ? (
        <polyline className={styles.line} points={series.map((p, i) => `${x(i)},${y(p.mid)}`).join(' ')} />
      ) : (
        first && <circle className={styles.point} cx={x(0)} cy={y(first.mid)} r={4} />
      )}
      {series.flatMap((p, i) =>
        p.mockErrors.map((e, k) => <rect key={`${i}-${k}`} className={styles.mock} x={x(i) - 5 + k * 3} y={y(e) - 5} width={10} height={10} />),
      )}
      {first && (
        <text className={styles.tick} x={x(0)} y={H - 8} textAnchor={series.length > 1 ? 'start' : 'middle'}>
          {fmtDate(first.day)}
        </text>
      )}
      {last && series.length > 1 && (
        <text className={styles.tick} x={x(series.length - 1)} y={H - 8} textAnchor="end">
          {fmtDate(last.day)}
        </text>
      )}
    </svg>
  );
}

/** Bars over day (or week) slots; an empty slot stays empty, so a day off is not a gap in the axis. */
export function Bars({ values, labels, label, counts = false, testId }: { values: number[]; labels: [string, string] | string[]; label: string; counts?: boolean; testId?: string }) {
  const H = counts ? 150 : 130;
  const pad = { top: counts ? 22 : 10, right: 8, bottom: 26, left: 8 };
  const top = Math.max(1, ...values);
  const slot = (W - pad.left - pad.right) / values.length;
  const bw = Math.min(40, slot * 0.7);
  const plot = H - pad.top - pad.bottom;
  const edge = labels.length === 2 && values.length > 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} role="img" aria-label={label} data-testid={testId}>
      <line className={styles.axis} x1={pad.left} x2={W - pad.right} y1={H - pad.bottom} y2={H - pad.bottom} />
      {values.map((v, i) => {
        const h = v > 0 ? Math.max(2, (plot * v) / top) : 0;
        const cx = pad.left + slot * i + slot / 2;
        return (
          <g key={i}>
            {h > 0 && <rect className={styles.bar} x={cx - bw / 2} y={H - pad.bottom - h} width={bw} height={h} rx={3} />}
            {counts && (
              <text className={styles.tick} x={cx} y={H - pad.bottom - h - 6} textAnchor="middle">
                {v}
              </text>
            )}
            {!edge && labels[i] && (
              <text className={styles.tick} x={cx} y={H - 8} textAnchor="middle">
                {labels[i]}
              </text>
            )}
          </g>
        );
      })}
      {edge && (
        <>
          <text className={styles.tick} x={pad.left} y={H - 8} textAnchor="start">
            {labels[0]}
          </text>
          <text className={styles.tick} x={W - pad.right} y={H - 8} textAnchor="end">
            {labels[1]}
          </text>
        </>
      )}
    </svg>
  );
}

/** A line of whole numbers over slots, with a dot on each point; null values are left out of the line. */
export function LineChart({ values, top, labels, label, testId }: { values: (number | null)[]; top: number; labels: [string, string]; label: string; testId?: string }) {
  const H = 140;
  const pad = { top: 12, right: 16, bottom: 26, left: 32 };
  const x = slots(values.length, pad.left + 8, pad.right + 8);
  const max = Math.max(top, ...values.map((v) => v ?? 0));
  const y = (v: number) => pad.top + (H - pad.top - pad.bottom) * (1 - v / max);
  const pts = values.map((v, i) => (v === null ? null : ([x(i), y(v)] as const))).filter((p): p is readonly [number, number] => p !== null);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} role="img" aria-label={label} data-testid={testId}>
      {[0, max].map((v) => (
        <text key={v} className={styles.tick} x={pad.left - 6} y={y(v) + 4} textAnchor="end">
          {v}
        </text>
      ))}
      <line className={styles.axis} x1={pad.left} x2={W - pad.right} y1={y(0)} y2={y(0)} />
      {pts.length > 1 && <polyline className={styles.line} points={pts.map((p) => p.join(',')).join(' ')} />}
      {pts.map(([cx, cy], i) => (
        <circle key={i} className={styles.point} cx={cx} cy={cy} r={4} />
      ))}
      <text className={styles.tick} x={pad.left} y={H - 8} textAnchor="start">
        {labels[0]}
      </text>
      <text className={styles.tick} x={W - pad.right} y={H - 8} textAnchor="end">
        {labels[1]}
      </text>
    </svg>
  );
}

/** S8: expected against actual right out of 10, a dashed diagonal where a right guess sits, one dot per group. */
export function GuessChart({ bins, label, axisX, axisY }: { bins: StatsCalibrationBin[]; label: string; axisX: string; axisY: string }) {
  const S = 300;
  const pad = 40;
  const p = (v: number) => pad + ((S - 2 * pad) * v) / 10;
  const maxN = Math.max(1, ...bins.map((b) => b.n));
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className={`${styles.svg} ${styles.square}`} role="img" aria-label={label} data-testid="chart-guess">
      <line className={styles.axis} x1={pad} x2={S - pad} y1={S - pad} y2={S - pad} />
      <line className={styles.axis} x1={pad} x2={pad} y1={pad} y2={S - pad} />
      <line className={styles.passLine} x1={p(0)} y1={S - p(0)} x2={p(10)} y2={S - p(10)} />
      {[0, 5, 10].map((v) => (
        <g key={v}>
          <text className={styles.tick} x={p(v)} y={S - pad + 18} textAnchor="middle">
            {v}
          </text>
          <text className={styles.tick} x={pad - 8} y={S - p(v) + 4} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      <text className={styles.tick} x={S / 2} y={S - 4} textAnchor="middle">
        {axisX}
      </text>
      <text className={styles.tick} x={12} y={S / 2} textAnchor="middle" transform={`rotate(-90 12 ${S / 2})`}>
        {axisY}
      </text>
      {bins.map((b) => (
        <g key={b.group}>
          <circle className={styles.point} cx={p(b.expected)} cy={S - p(b.actual)} r={4 + 6 * Math.sqrt(b.n / maxN)} />
          <text className={styles.tick} x={p(b.expected) + 12} y={S - p(b.actual) - 10}>
            {`${b.expected}→${b.actual}`}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** S4: a range out of 10 as a bar with a band and a dot; with too few answers, the dashed empty bar only. */
export function RangeBar({ lo, mid, hi, few }: { lo: number; mid: number; hi: number; few: boolean }) {
  if (few) return <span className={`${styles.range} ${styles.rangeFew}`} aria-hidden="true" />;
  return (
    <span className={styles.range} aria-hidden="true">
      <span className={styles.rangeBand} style={{ left: `${lo * 10}%`, width: `${Math.max(2, (hi - lo) * 10)}%` }} />
      <span className={styles.rangeDot} style={{ left: `${mid * 10}%` }} />
    </span>
  );
}
