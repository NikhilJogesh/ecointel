import { CityData, getAQICategory } from "@/lib/pm25Data";
import { motion } from "framer-motion";
import { Wind, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";

interface StatsCardsProps {
  cities: CityData[];
}

export default function StatsCards({ cities }: StatsCardsProps) {
  if (cities.length === 0) return null;
  const avg = cities.reduce((s, c) => s + c.currentPM25, 0) / cities.length;
  const worst = cities.reduce((a, b) => (a.currentPM25 > b.currentPM25 ? a : b));
  const best = cities.reduce((a, b) => (a.currentPM25 < b.currentPM25 ? a : b));
  const alerts = cities.filter((c) => c.currentPM25 > 55.4).length;

  const cards = [
    { label: "Avg PM2.5", value: avg.toFixed(1), unit: "µg/m³", icon: Wind, color: getAQICategory(avg).colorVar },
    { label: "Worst City", value: worst.name, unit: worst.currentPM25.toFixed(1), icon: TrendingUp, color: "--env-hazardous" },
    { label: "Best City", value: best.name, unit: best.currentPM25.toFixed(1), icon: TrendingDown, color: "--env-good" },
    { label: "Alerts", value: String(alerts), unit: "cities unhealthy", icon: AlertTriangle, color: alerts > 0 ? "--env-unhealthy" : "--env-good" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.07 }}
          className="rounded-xl border border-border bg-card p-4"
        >
          <div className="flex items-center gap-2 text-muted-foreground text-xs mb-2">
            <card.icon className="h-3.5 w-3.5" style={{ color: `hsl(var(${card.color}))` }} />
            {card.label}
          </div>
          <div className="text-xl font-semibold text-foreground">{card.value}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{card.unit}</div>
        </motion.div>
      ))}
    </div>
  );
}
