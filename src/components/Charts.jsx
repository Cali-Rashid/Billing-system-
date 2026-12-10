import React from "react";
import { formatMoney } from "../shared/utils.js";

export function TrendChart({ buckets }) {
  const w = 520;
  const h = 210;
  const padL = 54;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxVal = Math.max(10000, ...buckets.map(b => Math.max(b.billedCents, b.paidCents)));
  const stepX = buckets.length > 1 ? plotW / (buckets.length - 1) : plotW;

  const pt = (val, idx) => {
    const x = padL + idx * stepX;
    const y = padT + plotH - (val / maxVal) * plotH;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  };

  const billedPts = buckets.map((b, i) => pt(b.billedCents, i).join(",")).join(" ");
  const paidPts = buckets.map((b, i) => pt(b.paidCents, i).join(",")).join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Monthly billing and collection trend">
      {[0, 0.5, 1].map((frac, idx) => {
        const y = Number((padT + plotH - frac * plotH).toFixed(1));
        const label = formatMoney(Math.round(maxVal * frac)).replace(/\.00$/, "");
        return (
          <g key={idx}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="var(--border)" strokeDasharray="3 3" />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--muted-foreground)">
              {label}
            </text>
          </g>
        );
      })}
      <polyline fill="none" stroke="var(--chart-1)" strokeWidth="2.5" points={billedPts} />
      <polyline fill="none" stroke="var(--chart-2)" strokeWidth="2.5" points={paidPts} />
      {buckets.map((b, i) => {
        const [x1, y1] = pt(b.billedCents, i);
        const [x2, y2] = pt(b.paidCents, i);
        return (
          <g key={b.key}>
            <circle cx={x1} cy={y1} r="3.5" fill="var(--chart-1)">
              <title>{`${b.label} Billed: ${formatMoney(b.billedCents)}`}</title>
            </circle>
            <circle cx={x2} cy={y2} r="4" fill="var(--chart-2)">
              <title>{`${b.label} Paid: ${formatMoney(b.paidCents)}`}</title>
            </circle>
            <text x={x1} y={h - 10} textAnchor="middle" fontSize="11" fill="var(--muted-foreground)">
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function StatusBreakdownChart({ breakdown }) {
  const w = 360;
  const padL = 118;
  const padR = 72;
  const padT = 16;
  const rowH = 50;
  const h = Math.max(180, padT + breakdown.length * rowH + 8);
  const plotW = w - padL - padR;
  const maxVal = Math.max(1000, ...breakdown.map(g => g.amountCents));

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Payment status breakdown">
      {breakdown.map((g, i) => {
        const y = padT + i * rowH;
        const barW = Math.max(4, Math.round((g.amountCents / maxVal) * plotW));
        return (
          <g key={g.key}>
            <text x={padL - 10} y={y + 18} textAnchor="end" fontSize="12" fontWeight="600" fill="var(--foreground)">
              {g.label}
            </text>
            <rect x={padL} y={y + 4} width={plotW} height="20" rx="6" fill="var(--muted)" />
            <rect x={padL} y={y + 4} width={barW} height="20" rx="6" fill={g.color}>
              <title>{`${g.label}: ${formatMoney(g.amountCents)} (${g.count} bills)`}</title>
            </rect>
            <text x={padL + plotW + 8} y={y + 18} fontSize="12" fontWeight="600" fill="var(--foreground)">
              {formatMoney(g.amountCents).replace(/\.00$/, "")}
            </text>
            <text x={padL} y={y + 37} fontSize="11" fill="var(--muted-foreground)">
              {`${g.count} ${g.count === 1 ? "bill" : "bills"}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
