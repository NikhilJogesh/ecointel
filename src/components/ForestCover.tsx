import { CityEnvironmentData } from "@/lib/environmentApi";
import { motion } from "framer-motion";
import { TreePine } from "lucide-react";

interface ForestCoverProps {
  data: CityEnvironmentData[];
}

export default function ForestCover({ data }: ForestCoverProps) {
  const sorted = [...data].sort((a, b) => b.forestCover - a.forestCover);

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <TreePine className="h-4 w-4 text-primary" />
        Forest Cover (%)
      </h3>
      <div className="space-y-3">
        {sorted.map((d, i) => {
          const color = d.forestCover > 30 ? "hsl(var(--env-good))" :
            d.forestCover > 15 ? "hsl(var(--env-moderate))" : "hsl(var(--env-hazardous))";
          return (
            <motion.div key={d.city.id}
              initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-foreground font-medium">{d.city.name}</span>
                <span className="font-mono text-muted-foreground">{d.forestCover}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }} animate={{ width: `${d.forestCover}%` }}
                  transition={{ duration: 0.8, delay: i * 0.05 }}
                  className="h-full rounded-full" style={{ background: color }} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
