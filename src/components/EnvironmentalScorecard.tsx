import { CityEnvironmentData, getAQICategory } from "@/lib/environmentApi";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface Props {
  data: CityEnvironmentData[];
}

function computeScore(d: CityEnvironmentData): number {
  // Composite score 0-100: better air + more forest + moderate temp = higher
  const airScore = Math.max(0, 100 - d.currentPM25 * 1.5);
  const forestScore = d.forestCover;
  const tempPenalty = Math.abs(d.currentTemp - 22) * 1.5; // ideal ~22°C
  return Math.round(Math.max(0, Math.min(100, airScore * 0.5 + forestScore * 0.3 + (30 - tempPenalty) * 0.2)));
}

function getScoreColor(score: number): string {
  if (score >= 70) return "--env-good";
  if (score >= 45) return "--env-moderate";
  if (score >= 25) return "--env-unhealthy";
  return "--env-hazardous";
}

export default function EnvironmentalScorecard({ data }: Props) {
  const scored = data.map((d) => ({ ...d, score: computeScore(d) })).sort((a, b) => b.score - a.score);

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Environmental Health Score</h3>
      <p className="text-[10px] text-muted-foreground">Composite index: Air Quality (50%) · Forest Cover (30%) · Temperature (20%)</p>
      <div className="space-y-2">
        {scored.map((d, i) => {
          const colorVar = getScoreColor(d.score);
          return (
            <motion.div key={d.city.id}
              initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-3 rounded-lg border border-border/30 bg-secondary/10 px-3 py-2">
              <span className="text-xs font-mono text-muted-foreground w-4">#{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">{d.city.name}</span>
                  <span className="text-sm font-bold font-mono" style={{ color: `hsl(var(${colorVar}))` }}>
                    {d.score}
                  </span>
                </div>
                <div className="h-1 w-full rounded-full bg-muted mt-1 overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${d.score}%` }}
                    transition={{ duration: 0.7, delay: i * 0.04 }}
                    className="h-full rounded-full" style={{ background: `hsl(var(${colorVar}))` }} />
                </div>
              </div>
              <div className="shrink-0">
                {d.score >= 60 ? (
                  <TrendingUp className="h-3.5 w-3.5 text-env-good" />
                ) : d.score >= 35 ? (
                  <Minus className="h-3.5 w-3.5 text-env-moderate" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5 text-env-hazardous" />
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
