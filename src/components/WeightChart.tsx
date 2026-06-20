import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { WeighEvent } from "@/api/types";
import { EmptyState } from "@/components/States";
import { formatDate, formatWeight, toTime } from "@/lib/format";

interface Point {
  ts: number;
  label: string;
  weight: number;
}

/** Line chart of an animal's weight history (chronological, kg). */
export function WeightChart({ weights }: { weights: WeighEvent[] }) {
  const points: Point[] = weights
    .filter((w) => !w.is_void && w.measured_at != null)
    .map((w) => ({
      ts: toTime(w.measured_at),
      label: formatDate(w.measured_at),
      weight: Number(w.weight_kg),
    }))
    .filter((p) => p.ts > 0 && !Number.isNaN(p.weight))
    .sort((a, b) => a.ts - b.ts);

  if (points.length === 0) {
    return (
      <EmptyState
        title="No weight history"
        hint="Weights captured in the field will appear here."
      />
    );
  }

  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={points} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: "var(--text-muted)" }}
            tickMargin={8}
          />
          <YAxis
            width={56}
            tick={{ fontSize: 12, fill: "var(--text-muted)" }}
            tickFormatter={(v) => `${v}`}
            domain={["dataMin - 10", "dataMax + 10"]}
          />
          <Tooltip
            formatter={(value: number) => [formatWeight(value), "Weight"]}
            contentStyle={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              fontSize: 13,
            }}
          />
          <Line
            type="monotone"
            dataKey="weight"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

