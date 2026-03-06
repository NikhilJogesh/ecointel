import { CityEnvironmentData } from "@/lib/environmentApi";
import { motion } from "framer-motion";
import { GitCompare } from "lucide-react";

interface Props {
  data: CityEnvironmentData[];
}

function pearson(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 3) return 0;
  const mx = x.slice(0, n).reduce((a, b) => a + b, 0) / n;
  const my = y.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    const xi = x[i] - mx, yi = y[i] - my;
    num += xi * yi;
    dx += xi * xi;
    dy += yi * yi;
  }
  const denom = Math.sqrt(dx * dy);
  return denom === 0 ? 0 : num / denom;
}

const METRICS = [
  { key: "pm25", label: "PM2.5" },
  { key: "temp", label: "Temp" },
  { key: "humidity", label: "Humid" },
  { key: "wind", label: "Wind" },
] as const;

function getValues(data: CityEnvironmentData[], key: string): number[] {
  const now = new Date();
  return data.flatMap((d) => {
    if (key === "pm25") return d.airQuality.filter((p) => new Date(p.time) <= now).map((p) => p.pm25);
    if (key === "temp") return d.weather.filter((p) => new Date(p.time) <= now).map((p) => p.temperature);
    if (key === "humidity") return d.weather.filter((p) => new Date(p.time) <= now).map((p) => p.humidity);
    if (key === "wind") return d.weather.filter((p) => new Date(p.time) <= now).map((p) => p.windSpeed);
    return [];
  });
}

function corrColor(r: number): string {
  if (r > 0.5) return "hsl(var(--env-good))";
  if (r > 0) return "hsl(var(--env-moderate))";
  if (r > -0.5) return "hsl(var(--env-unhealthy))";
  return "hsl(var(--env-hazardous))";
}

export default function CorrelationMatrix({ data }: Props) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <GitCompare className="h-4 w-4 text-accent" />
        Correlation Matrix
      </h3>
      <p className="text-[10px] text-muted-foreground">Pearson correlation between environmental variables</p>
      <div className="overflow-x-auto">
        <table className="text-[10px] w-full">
          <thead>
            <tr>
              <th className="p-1.5 text-muted-foreground"></th>
              {METRICS.map((m) => (
                <th key={m.key} className="p-1.5 text-center text-muted-foreground font-medium">{m.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {METRICS.map((row) => (
              <tr key={row.key}>
                <td className="p-1.5 text-muted-foreground font-medium">{row.label}</td>
                {METRICS.map((col) => {
                  const r = row.key === col.key ? 1 : pearson(getValues(data, row.key), getValues(data, col.key));
                  return (
                    <td key={col.key} className="p-1">
                      <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="rounded px-2 py-1.5 text-center font-mono font-bold"
                        style={{
                          background: `${corrColor(r)}20`,
                          color: corrColor(r),
                        }}>
                        {r.toFixed(2)}
                      </motion.div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
