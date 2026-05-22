"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CATEGORIES } from "@/lib/categories";
import { formatCurrency } from "@/lib/format";
import type { Expense } from "@/lib/types";

type CategoryChartProps = {
  expenses: Expense[];
};

type ChartDatum = {
  name: string;
  value: number;
  color: string;
  percentage: number;
};

function buildChartData(expenses: Expense[]): ChartDatum[] {
  const totals = new Map<string, number>();
  for (const expense of expenses) {
    totals.set(
      expense.categoryId,
      (totals.get(expense.categoryId) ?? 0) + expense.amount
    );
  }

  const grandTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  return CATEGORIES.map((cat) => {
    const value = totals.get(cat.id) ?? 0;
    return {
      name: cat.name,
      value,
      color: cat.color,
      percentage: grandTotal > 0 ? (value / grandTotal) * 100 : 0,
    };
  }).filter((d) => d.value > 0);
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
}) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-sm dark:border-zinc-700 dark:bg-zinc-800">
      <p className="text-xs font-medium text-zinc-900 dark:text-zinc-50">
        {data.name}
      </p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        {formatCurrency(data.value)} ({data.percentage.toFixed(1)}%)
      </p>
    </div>
  );
}

export function CategoryChart({ expenses }: CategoryChartProps) {
  const data = buildChartData(expenses);

  if (data.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
          <svg
            className="h-6 w-6 text-zinc-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          No spending data yet
        </p>
        <p className="mt-1 text-sm text-zinc-400 dark:text-zinc-500">
          Add your first expense to see the chart.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
      <div className="h-52 w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="flex flex-1 flex-wrap gap-x-4 gap-y-2 sm:flex-col sm:gap-y-2.5">
        {data.map((entry) => (
          <li key={entry.name} className="flex items-center gap-2 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-zinc-600 dark:text-zinc-400">{entry.name}</span>
            <span className="font-medium tabular-nums text-zinc-900 dark:text-zinc-50">
              {formatCurrency(entry.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
