import { CityEnvironmentData, getAQICategory } from "@/lib/environmentApi";
import { motion } from "framer-motion";
import { ArrowUpDown } from "lucide-react";
import { useState } from "react";

interface RegionalComparisonProps {
  data: CityEnvironmentData[];
}

type SortKey = "pm25" | "temp" | "rainfall" | "forest";

export default function RegionalComparison({ data }: RegionalComparisonProps) {
  const [sortBy, setSortBy] = useState<SortKey>("pm25");

  const sorted = [...data].sort((a, b) => {
    switch (sortBy) {
      case "pm25": return b.currentPM25 - a.currentPM25;
      case "temp": return b.currentTemp - a.currentTemp;
      case "rainfall": return b.totalRainfall24h - a.totalRainfall24h;
      case "forest": return a.forestCover - b.forestCover;
    }
  });

  const maxPM25 = Math.max(...data.map((d) => d.currentPM25), 1);

  const headers: { key: SortKey; label: string }[] = [
    { key: "pm25", label: "PM2.5" },
    { key: "temp", label: "Temp" },
    { key: "rainfall", label: "Rain 24h" },
    { key: "forest", label: "Forest" },
  ];

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Regional Comparison</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-muted-foreground border-b border-border">
              <th className="text-left py-2 font-medium">City</th>
              {headers.map((h) => (
                <th key={h.key} className="text-right py-2 font-medium">
                  <button onClick={() => setSortBy(h.key)}
                    className={`inline-flex items-center gap-1 hover:text-foreground transition-colors ${sortBy === h.key ? "text-primary" : ""}`}>
                    {h.label} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((d, i) => {
              const aqi = getAQICategory(d.currentPM25);
              return (
                <motion.tr key={d.city.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b border-border/50 last:border-0">
                  <td className="py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ background: `hsl(var(${aqi.colorVar}))` }} />
                      <span className="font-medium text-foreground">{d.city.name}</span>
                      <span className="text-muted-foreground">{d.city.country}</span>
                    </div>
                  </td>
                  <td className="text-right py-2.5">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full" style={{
                          width: `${(d.currentPM25 / maxPM25) * 100}%`,
                          background: `hsl(var(${aqi.colorVar}))`,
                        }} />
                      </div>
                      <span className="font-mono w-8 text-right">{d.currentPM25.toFixed(0)}</span>
                    </div>
                  </td>
                  <td className="text-right py-2.5 font-mono">{d.currentTemp.toFixed(1)}°</td>
                  <td className="text-right py-2.5 font-mono">{d.totalRainfall24h.toFixed(1)}mm</td>
                  <td className="text-right py-2.5 font-mono">{d.forestCover}%</td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
