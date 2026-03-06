import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend,
} from "recharts";
import { CityEnvironmentData } from "@/lib/environmentApi";
import { useMemo } from "react";
import { format } from "date-fns";

const CITY_COLORS = [
  "hsl(200, 70%, 50%)", "hsl(152, 60%, 45%)", "hsl(45, 90%, 55%)",
  "hsl(280, 60%, 55%)", "hsl(0, 72%, 55%)", "hsl(30, 80%, 55%)",
  "hsl(170, 60%, 45%)", "hsl(320, 60%, 55%)",
];

interface PM25ChartProps {
  data: CityEnvironmentData[];
  timelineIndex: number;
}

export default function PM25Chart({ data, timelineIndex }: PM25ChartProps) {
  const chartData = useMemo(() => {
    if (data.length === 0) return [];
    const maxLen = Math.max(...data.map((d) => d.airQuality.length));
    const rows: Record<string, unknown>[] = [];
    for (let i = 0; i < maxLen; i++) {
      const row: Record<string, unknown> = {};
      const refCity = data.find((d) => d.airQuality[i]);
      if (!refCity?.airQuality[i]) continue;
      const pt = refCity.airQuality[i];
      row.time = pt.time;
      row.label = format(new Date(pt.time), "MMM d HH:mm");
      row.predicted = pt.predicted;
      data.forEach((d) => {
        if (d.airQuality[i]) row[d.city.id] = d.airQuality[i].pm25;
      });
      rows.push(row);
    }
    return rows;
  }, [data]);

  const visibleData = chartData.slice(0, timelineIndex + 1);
  const predIdx = chartData.findIndex((d) => d.predicted);

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={visibleData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            {data.map((d, i) => (
              <linearGradient key={d.city.id} id={`grad-${d.city.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CITY_COLORS[i % CITY_COLORS.length]} stopOpacity={0.2} />
                <stop offset="95%" stopColor={CITY_COLORS[i % CITY_COLORS.length]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 12%, 18%)" />
          <XAxis dataKey="label" stroke="hsl(210, 12%, 40%)" tick={{ fontSize: 10, fill: "hsl(210, 12%, 55%)" }} interval="preserveStartEnd" />
          <YAxis stroke="hsl(210, 12%, 40%)" tick={{ fontSize: 10, fill: "hsl(210, 12%, 55%)" }}
            label={{ value: "PM2.5 (µg/m³)", angle: -90, position: "insideLeft", style: { fill: "hsl(210, 12%, 55%)", fontSize: 11 } }} />
          <Tooltip contentStyle={{ background: "hsl(210, 18%, 10%)", border: "1px solid hsl(210, 12%, 18%)", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "hsl(210, 20%, 85%)" }} />
          {predIdx > 0 && predIdx <= visibleData.length && (
            <ReferenceLine x={chartData[predIdx]?.label as string} stroke="hsl(152, 60%, 45%)"
              strokeDasharray="4 4" label={{ value: "Forecast →", position: "top", fill: "hsl(152, 60%, 45%)", fontSize: 10 }} />
          )}
          {data.map((d, i) => (
            <Area key={d.city.id} type="monotone" dataKey={d.city.id} name={d.city.name}
              stroke={CITY_COLORS[i % CITY_COLORS.length]} strokeWidth={2}
              fill={`url(#grad-${d.city.id})`} dot={false} activeDot={{ r: 3, strokeWidth: 0 }} />
          ))}
          <Legend wrapperStyle={{ fontSize: 11, color: "hsl(210, 12%, 55%)" }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
