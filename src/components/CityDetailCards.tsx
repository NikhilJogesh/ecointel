import { CityEnvironmentData, getAQICategory } from "@/lib/environmentApi";
import { motion } from "framer-motion";
import MiniSparkline from "./MiniSparkline";
import { MapPin, Thermometer, Droplets, Wind, TreePine } from "lucide-react";

interface Props {
  data: CityEnvironmentData[];
}

export default function CityDetailCards({ data }: Props) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <MapPin className="h-4 w-4 text-accent" />
        City Detail Overview
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {data.map((d, i) => {
          const aqi = getAQICategory(d.currentPM25);
          const now = new Date();
          const recentAQ = d.airQuality.filter((p) => new Date(p.time) <= now);
          const pm25Vals = recentAQ.slice(-12).map((p) => p.pm25);
          const recentW = d.weather.filter((p) => new Date(p.time) <= now);
          const latestW = recentW[recentW.length - 1];
          const tempVals = recentW.slice(-12).map((p) => p.temperature);

          return (
            <motion.div key={d.city.id}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-lg border border-border/50 bg-secondary/10 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-foreground">{d.city.name}</span>
                  <span className="text-[10px] text-muted-foreground ml-1">{d.city.country}</span>
                </div>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{
                    color: `hsl(var(${aqi.colorVar}))`,
                    background: `hsl(var(${aqi.colorVar}) / 0.15)`,
                  }}>
                  {aqi.label}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-lg font-bold font-mono text-foreground">{d.currentPM25.toFixed(0)}</span>
                <MiniSparkline values={pm25Vals} color={`hsl(var(${aqi.colorVar}))`} />
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Thermometer className="h-2.5 w-2.5" />
                  <span className="font-mono text-foreground">{d.currentTemp.toFixed(1)}°</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Droplets className="h-2.5 w-2.5" />
                  <span className="font-mono text-foreground">{latestW?.humidity?.toFixed(0) ?? "–"}%</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Wind className="h-2.5 w-2.5" />
                  <span className="font-mono text-foreground">{latestW?.windSpeed?.toFixed(1) ?? "–"} km/h</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <TreePine className="h-2.5 w-2.5" />
                  <span className="font-mono text-foreground">{d.forestCover}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[9px] text-muted-foreground">Temp 12h</span>
                <MiniSparkline values={tempVals} color="hsl(0, 72%, 55%)" width={50} height={14} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
