import { CityEnvironmentData, getAQICategory } from "@/lib/environmentApi";
import { motion } from "framer-motion";

interface Props {
  data: CityEnvironmentData[];
}

export default function AQIGauges({ data }: Props) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Air Quality Index — Live</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {data.map((d, i) => {
          const aqi = getAQICategory(d.currentPM25);
          const angle = Math.min((d.currentPM25 / 150) * 180, 180);
          return (
            <motion.div key={d.city.id}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="flex flex-col items-center rounded-lg border border-border/50 bg-secondary/20 p-3">
              {/* Semi-circle gauge */}
              <div className="relative w-16 h-8 mb-1">
                <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
                  {/* Background arc */}
                  <path d="M 5 50 A 45 45 0 0 1 95 50" fill="none" stroke="hsl(210, 12%, 18%)" strokeWidth="8" strokeLinecap="round" />
                  {/* Value arc */}
                  <path d="M 5 50 A 45 45 0 0 1 95 50" fill="none"
                    stroke={`hsl(var(${aqi.colorVar}))`} strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${(angle / 180) * 141.37} 141.37`} />
                  {/* Needle */}
                  <line x1="50" y1="50" x2={50 + 35 * Math.cos(Math.PI - (angle * Math.PI) / 180)}
                    y2={50 - 35 * Math.sin((angle * Math.PI) / 180)}
                    stroke="hsl(var(--foreground))" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="50" cy="50" r="3" fill="hsl(var(--foreground))" />
                </svg>
              </div>
              <span className="text-lg font-bold font-mono text-foreground">{d.currentPM25.toFixed(0)}</span>
              <span className="text-[10px] font-semibold mt-0.5" style={{ color: `hsl(var(${aqi.colorVar}))` }}>
                {aqi.label}
              </span>
              <span className="text-[10px] text-muted-foreground mt-0.5">{d.city.name}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
