import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { getCityDataWithPredictions } from "@/lib/pm25Data";
import PM25Chart from "@/components/PM25Chart";
import CitySelector from "@/components/CitySelector";
import TimelineScrubber from "@/components/TimelineScrubber";
import StatsCards from "@/components/StatsCards";
import { Leaf } from "lucide-react";

const Index = () => {
  const [predictionHours, setPredictionHours] = useState<6 | 12>(6);
  const allCities = useMemo(() => getCityDataWithPredictions(predictionHours), [predictionHours]);
  const [selectedIds, setSelectedIds] = useState<string[]>(["delhi", "beijing", "london"]);

  const selectedCities = useMemo(
    () => allCities.filter((c) => selectedIds.includes(c.id)),
    [allCities, selectedIds]
  );

  const maxDataLen = Math.max(...allCities.map((c) => c.data.length), 1);
  const [timelineIndex, setTimelineIndex] = useState(maxDataLen - 1);

  const toggleCity = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const referenceData = allCities[0]?.data ?? [];

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between py-4 px-4">
          <div className="flex items-center gap-2.5">
            <Leaf className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold text-foreground tracking-tight">
              Environmental Intelligence
            </h1>
          </div>
          <span className="text-xs text-muted-foreground font-mono">PM2.5 Monitor</span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6 max-w-6xl">
        {/* Stats */}
        <StatsCards cities={selectedCities} />

        {/* Chart Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-xl border border-border bg-card p-5 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-foreground">PM2.5 Concentration</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                24h historical + {predictionHours}h prediction
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-border bg-muted p-0.5">
              {([6, 12] as const).map((h) => (
                <button
                  key={h}
                  onClick={() => {
                    setPredictionHours(h);
                    setTimelineIndex(24 + h); // reset to end
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                    predictionHours === h
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {h}h Forecast
                </button>
              ))}
            </div>
          </div>

          {/* City selector */}
          <CitySelector cities={allCities} selectedIds={selectedIds} onToggle={toggleCity} />

          {/* Chart */}
          <PM25Chart cities={selectedCities} timelineIndex={timelineIndex} />

          {/* Timeline scrubber */}
          <TimelineScrubber
            data={referenceData}
            value={Math.min(timelineIndex, referenceData.length - 1)}
            onChange={setTimelineIndex}
          />
        </motion.div>

        {/* AQI Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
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
      </main>
    </div>
  );
};

export default Index;
