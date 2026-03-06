import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import { CityEnvironmentData } from "@/lib/environmentApi";
import { useMemo } from "react";
import { format } from "date-fns";

const CITY_COLORS = [
  "hsl(200, 70%, 50%)", "hsl(152, 60%, 45%)", "hsl(45, 90%, 55%)",
  "hsl(280, 60%, 55%)", "hsl(0, 72%, 55%)", "hsl(30, 80%, 55%)",
  "hsl(170, 60%, 45%)", "hsl(320, 60%, 55%)",
];

interface RainfallChartProps {
  data: CityEnvironmentData[];
}

export default function RainfallChart({ data }: RainfallChartProps) {
  const chartData = useMemo(() => {
    if (data.length === 0) return [];
    const maxLen = Math.max(...data.map((d) => d.weather.length));
    const rows: Record<string, unknown>[] = [];
    for (let i = 0; i < maxLen; i++) {
      const row: Record<string, unknown> = {};
      const ref = data.find((d) => d.weather[i]);
      if (!ref?.weather[i]) continue;
      row.label = format(new Date(ref.weather[i].time), "HH:mm");
      data.forEach((d) => {
        if (d.weather[i]) row[d.city.id] = d.weather[i].rainfall;
      });
      rows.push(row);
    }
    return rows;
  }, [data]);

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Rainfall Patterns (mm/h)</h3>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 12%, 18%)" />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: "hsl(210, 12%, 55%)" }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: "hsl(210, 12%, 55%)" }} />
            <Tooltip contentStyle={{ background: "hsl(210, 18%, 10%)", border: "1px solid hsl(210, 12%, 18%)", borderRadius: 8, fontSize: 12 }} />
            {data.map((d, i) => (
              <Bar key={d.city.id} dataKey={d.city.id} name={d.city.name}
                fill={CITY_COLORS[i % CITY_COLORS.length]} opacity={0.8} radius={[2, 2, 0, 0]} />
            ))}
            <Legend wrapperStyle={{ fontSize: 11 }} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
