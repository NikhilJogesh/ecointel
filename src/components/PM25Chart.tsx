import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from "recharts";
import { CityData } from "@/lib/pm25Data";
import { useMemo } from "react";
import { format } from "date-fns";

const CITY_COLORS = [
  "hsl(200, 70%, 50%)",
  "hsl(152, 60%, 45%)",
  "hsl(45, 90%, 55%)",
  "hsl(280, 60%, 55%)",
  "hsl(0, 72%, 55%)",
  "hsl(30, 80%, 55%)",
];

interface PM25ChartProps {
  cities: CityData[];
  timelineIndex: number;
}

export default function PM25Chart({ cities, timelineIndex }: PM25ChartProps) {
  const chartData = useMemo(() => {
    if (cities.length === 0) return [];
    const maxLen = Math.max(...cities.map((c) => c.data.length));
    const rows: Record<string, unknown>[] = [];
    for (let i = 0; i < maxLen; i++) {
      const row: Record<string, unknown> = {};
      const refCity = cities.find((c) => c.data[i]);
      if (!refCity || !refCity.data[i]) continue;
      const pt = refCity.data[i];
      row.time = pt.time;
      row.label = format(new Date(pt.time), "HH:mm");
      row.predicted = pt.predicted;
      cities.forEach((city) => {
        if (city.data[i]) {
          row[city.id] = city.data[i].value;
        }
      });
      rows.push(row);
    }
    return rows;
  }, [cities]);

  const visibleData = chartData.slice(0, timelineIndex + 1);
  const predictionStartIndex = chartData.findIndex((d) => d.predicted);

  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={visibleData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            {cities.map((city, i) => (
              <linearGradient key={city.id} id={`grad-${city.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CITY_COLORS[i % CITY_COLORS.length]} stopOpacity={0.25} />
                <stop offset="95%" stopColor={CITY_COLORS[i % CITY_COLORS.length]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 12%, 18%)" />
          <XAxis
            dataKey="label"
            stroke="hsl(210, 12%, 40%)"
            tick={{ fontSize: 11, fill: "hsl(210, 12%, 55%)" }}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="hsl(210, 12%, 40%)"
            tick={{ fontSize: 11, fill: "hsl(210, 12%, 55%)" }}
            label={{ value: "PM2.5 (µg/m³)", angle: -90, position: "insideLeft", style: { fill: "hsl(210, 12%, 55%)", fontSize: 12 } }}
          />
          <Tooltip
            contentStyle={{
              background: "hsl(210, 18%, 10%)",
              border: "1px solid hsl(210, 12%, 18%)",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: "hsl(210, 20%, 85%)" }}
          />
          {predictionStartIndex > 0 && predictionStartIndex <= visibleData.length && (
            <ReferenceLine
              x={chartData[predictionStartIndex]?.label as string}
              stroke="hsl(152, 60%, 45%)"
              strokeDasharray="4 4"
              label={{ value: "Prediction →", position: "top", fill: "hsl(152, 60%, 45%)", fontSize: 11 }}
            />
          )}
          {cities.map((city, i) => (
            <Area
              key={city.id}
              type="monotone"
              dataKey={city.id}
              name={city.name}
              stroke={CITY_COLORS[i % CITY_COLORS.length]}
              strokeWidth={2}
              fill={`url(#grad-${city.id})`}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          ))}
          <Legend
            wrapperStyle={{ fontSize: 12, color: "hsl(210, 12%, 55%)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
