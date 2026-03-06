import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { CITIES, generateAlerts } from "@/lib/environmentApi";
import { useEnvironmentData } from "@/hooks/useEnvironmentData";
import PM25Chart from "@/components/PM25Chart";
import CitySelector from "@/components/CitySelector";
import TimelineScrubber from "@/components/TimelineScrubber";
import StatsCards from "@/components/StatsCards";
import AlertsPanel from "@/components/AlertsPanel";
import RegionalComparison from "@/components/RegionalComparison";
import RainfallChart from "@/components/RainfallChart";
import ForestCover from "@/components/ForestCover";
import { Leaf, Loader2 } from "lucide-react";

const Index = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>(["delhi", "beijing", "london"]);
  const { data: envData, isLoading, error } = useEnvironmentData(selectedIds);

  const maxDataLen = useMemo(() => {
    if (!envData || envData.length === 0) return 0;
    return Math.max(...envData.map((d) => d.airQuality.length));
  }, [envData]);

  const [timelineIndex, setTimelineIndex] = useState<number | null>(null);
  const effectiveIndex = timelineIndex ?? (maxDataLen > 0 ? maxDataLen - 1 : 0);

  // Reset timeline when data loads
  const referenceAQ = envData?.[0]?.airQuality ?? [];

  const alerts = useMemo(() => (envData ? generateAlerts(envData) : []), [envData]);

  const toggleCity = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
    setTimelineIndex(null);
  }, []);

  return (
    <div className="min-h-screen bg-background font-sans">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between py-4 px-4">
          <div className="flex items-center gap-2.5">
            <Leaf className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold text-foreground tracking-tight">
              Environmental Intelligence
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-env-good animate-pulse" />
            <span className="text-xs text-muted-foreground font-mono">Live Data</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6 max-w-6xl">
        {/* City selector */}
        <CitySelector allCities={CITIES} selectedIds={selectedIds} onToggle={toggleCity} liveData={envData} />

        {isLoading && (
          <div className="flex items-center justify-center py-20 text-muted-foreground gap-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm">Fetching live environmental data...</span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
            Failed to fetch data. Using cached results if available.
          </div>
        )}

        {envData && envData.length > 0 && (
          <>
            {/* Stats */}
            <StatsCards data={envData} alertCount={alerts.length} />

            {/* PM2.5 Chart */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-xl border border-border bg-card p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">PM2.5 Concentration</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  24h historical + forecast · Data from Open-Meteo
                </p>
              </div>
              <PM25Chart data={envData} timelineIndex={effectiveIndex} />
              <TimelineScrubber
                data={referenceAQ}
                value={Math.min(effectiveIndex, referenceAQ.length - 1)}
                onChange={setTimelineIndex}
              />
            </motion.div>

            {/* Alerts */}
            <AlertsPanel alerts={alerts} />

            {/* Grid: Regional + Forest */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RegionalComparison data={envData} />
              <ForestCover data={envData} />
            </div>

            {/* Rainfall */}
            <RainfallChart data={envData} />

            {/* AQI Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pb-8">
              <span className="font-medium text-foreground">AQI Scale:</span>
              {[
                { label: "Good (0–12)", color: "bg-env-good" },
                { label: "Moderate (12–35)", color: "bg-env-moderate" },
                { label: "Unhealthy (35–55)", color: "bg-env-unhealthy" },
                { label: "Hazardous (55+)", color: "bg-env-hazardous" },
              ].map((item) => (
                <span key={item.label} className="flex items-center gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                  {item.label}
                </span>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Index;
