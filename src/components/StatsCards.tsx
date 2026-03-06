import { CityEnvironmentData, getAQICategory } from "@/lib/environmentApi";
import { motion } from "framer-motion";
import { Wind, Thermometer, CloudRain, AlertTriangle } from "lucide-react";

interface StatsCardsProps {
  data: CityEnvironmentData[];
  alertCount: number;
}

export default function StatsCards({ data, alertCount }: StatsCardsProps) {
  if (data.length === 0) return null;
  const avgPM25 = data.reduce((s, d) => s + d.currentPM25, 0) / data.length;
  const avgTemp = data.reduce((s, d) => s + d.currentTemp, 0) / data.length;
  const totalRain = data.reduce((s, d) => s + d.totalRainfall24h, 0) / data.length;
  const aqi = getAQICategory(avgPM25);

  const cards = [
    { label: "Avg PM2.5", value: avgPM25.toFixed(1), unit: "µg/m³", icon: Wind, color: aqi.colorVar },
    { label: "Avg Temperature", value: avgTemp.toFixed(1), unit: "°C", icon: Thermometer, color: "--env-chart-line" },
    { label: "Avg Rainfall 24h", value: totalRain.toFixed(1), unit: "mm", icon: CloudRain, color: "--env-chart-line" },
    { label: "Active Alerts", value: String(alertCount), unit: alertCount === 1 ? "alert" : "alerts", icon: AlertTriangle, color: alertCount > 0 ? "--env-unhealthy" : "--env-good" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card, i) => (
        <motion.div key={card.label}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.07 }}
          className="rounded-xl border border-border bg-card p-4">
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
