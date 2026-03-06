import { EnvironmentalAlert } from "@/lib/environmentApi";
import { AlertTriangle, CloudRain, Thermometer, TreePine, Wind } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ALERT_ICONS = {
  air_quality: Wind,
  rainfall: CloudRain,
  temperature: Thermometer,
  forest: TreePine,
};

interface AlertsPanelProps {
  alerts: EnvironmentalAlert[];
}

export default function AlertsPanel({ alerts }: AlertsPanelProps) {
  if (alerts.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-center text-sm text-muted-foreground">
        <span className="text-env-good">✓</span> No environmental alerts — all monitored cities within safe limits.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-env-unhealthy" />
        Environmental Alerts ({alerts.length})
      </h3>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        <AnimatePresence>
          {alerts.map((alert) => {
            const Icon = ALERT_ICONS[alert.type];
            return (
              <motion.div key={alert.id}
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                className={`flex items-start gap-3 rounded-lg border p-3 text-xs ${
                  alert.severity === "critical"
                    ? "border-destructive/30 bg-destructive/5"
                    : "border-env-moderate/20 bg-env-moderate/5"
                }`}>
                <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${
                  alert.severity === "critical" ? "text-destructive" : "text-env-moderate"
                }`} />
                <div>
                  <span className="font-semibold text-foreground">{alert.city}</span>
                  <p className="text-muted-foreground mt-0.5">{alert.message}</p>
                </div>
                <span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                  alert.severity === "critical"
                    ? "bg-destructive/20 text-destructive"
                    : "bg-env-moderate/20 text-env-moderate"
                }`}>{alert.severity}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
