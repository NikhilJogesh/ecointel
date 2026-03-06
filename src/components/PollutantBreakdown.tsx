import { CityEnvironmentData } from "@/lib/environmentApi";
import { motion } from "framer-motion";
import { Beaker } from "lucide-react";

interface Props {
  data: CityEnvironmentData[];
}

const POLLUTANTS = [
  { key: "pm25", label: "PM2.5", unit: "µg/m³", safe: 12 },
  { key: "pm10", label: "PM10", unit: "µg/m³", safe: 45 },
  { key: "no2", label: "NO₂", unit: "µg/m³", safe: 25 },
  { key: "o3", label: "O₃", unit: "µg/m³", safe: 60 },
] as const;

export default function PollutantBreakdown({ data }: Props) {
  if (data.length === 0) return null;

  // Use latest non-predicted data point from each city
  const cityPollutants = data.map((d) => {
    const now = new Date();
    const recent = d.airQuality.filter((p) => new Date(p.time) <= now);
    const latest = recent[recent.length - 1];
    return { city: d.city, latest };
  }).filter((c) => c.latest);

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Beaker className="h-4 w-4 text-accent" />
        Pollutant Breakdown
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {POLLUTANTS.map((pol) => {
          const values = cityPollutants.map((c) => ({
            name: c.city.name,
            value: c.latest![pol.key as keyof typeof c.latest] as number,
          }));
          const max = Math.max(...values.map((v) => v.value), pol.safe * 2);
          return (
            <div key={pol.key} className="rounded-lg border border-border/50 bg-secondary/30 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">{pol.label}</span>
                <span className="text-muted-foreground">{pol.unit}</span>
              </div>
              <div className="space-y-1.5">
                {values.map((v) => {
                  const pct = Math.min((v.value / max) * 100, 100);
                  const overSafe = v.value > pol.safe;
                  return (
                    <div key={v.name} className="space-y-0.5">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-muted-foreground truncate">{v.name}</span>
                        <span className={`font-mono ${overSafe ? "text-env-unhealthy" : "text-env-good"}`}>
                          {v.value.toFixed(1)}
                        </span>
                      </div>
                      <div className="h-1 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6 }}
                          className="h-full rounded-full"
                          style={{
                            background: overSafe
                              ? "hsl(var(--env-unhealthy))"
                              : "hsl(var(--env-good))",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-1 text-[9px] text-muted-foreground">
                <span className="h-px w-3 bg-primary/60" />
                Safe: {pol.safe} {pol.unit}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
