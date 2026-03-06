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
import PollutantBreakdown from "@/components/PollutantBreakdown";
import TemperatureChart from "@/components/TemperatureChart";
import HumidityWindPanel from "@/components/HumidityWindPanel";
import AQIGauges from "@/components/AQIGauges";
import AQIPredictionDashboard from "@/components/AQIPredictionDashboard";
import EnvironmentalScorecard from "@/components/EnvironmentalScorecard";
import DataExportButton from "@/components/DataExportButton";
import LiveClock from "@/components/LiveClock";
import CityDetailCards from "@/components/CityDetailCards";
import CorrelationMatrix from "@/components/CorrelationMatrix";
import { Leaf, Loader2, Activity, Database, Globe, Radio } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Index = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>(["delhi", "beijing", "london"]);
  const { data: envData, isLoading, error, dataUpdatedAt } = useEnvironmentData(selectedIds);

  const maxDataLen = useMemo(() => {
    if (!envData || envData.length === 0) return 0;
    return Math.max(...envData.map((d) => d.airQuality.length));
  }, [envData]);

  const [timelineIndex, setTimelineIndex] = useState<number | null>(null);
  const effectiveIndex = timelineIndex ?? (maxDataLen > 0 ? maxDataLen - 1 : 0);

  const referenceAQ = envData?.[0]?.airQuality ?? [];
  const alerts = useMemo(() => (envData ? generateAlerts(envData) : []), [envData]);

  const toggleCity = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
    setTimelineIndex(null);
  }, []);

  const lastUpdate = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : "—";

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-20">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Leaf className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground tracking-tight leading-tight">
                Environmental Intelligence
              </h1>
              <p className="text-[10px] text-muted-foreground leading-tight">Real-time monitoring · 8 cities · Open-Meteo API</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <LiveClock />
            <div className="hidden sm:flex items-center gap-2 text-[10px] text-muted-foreground border-l border-border pl-4">
              <Database className="h-3 w-3" />
              <span>Last: {lastUpdate}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Radio className="h-3 w-3 text-env-good animate-pulse" />
              <span className="text-[10px] font-semibold text-env-good">LIVE</span>
            </div>
            {envData && <DataExportButton data={envData} />}
          </div>
        </div>
      </header>

      {/* Status bar */}
      <div className="border-b border-border/50 bg-secondary/30">
        <div className="container mx-auto px-4 py-2 flex items-center gap-4 text-[10px] text-muted-foreground overflow-x-auto">
          <span className="flex items-center gap-1"><Globe className="h-3 w-3" /> {selectedIds.length} cities monitored</span>
          <span className="flex items-center gap-1"><Activity className="h-3 w-3" /> {alerts.length} active alerts</span>
          <span className="flex items-center gap-1"><Database className="h-3 w-3" /> {envData ? envData.reduce((s, d) => s + d.airQuality.length + d.weather.length, 0) : 0} data points</span>
          <span className="ml-auto text-[9px]">Auto-refresh: 5 min</span>
        </div>
      </div>

      <main className="container mx-auto px-4 py-5 space-y-5 max-w-7xl">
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
            {/* Stats row */}
            <StatsCards data={envData} alertCount={alerts.length} />

            {/* AQI Gauges */}
            <AQIGauges data={envData} />

            {/* Main tabs */}
            <Tabs defaultValue="air" className="space-y-4">
              <TabsList className="bg-secondary/50 border border-border">
                <TabsTrigger value="air" className="text-xs">Air Quality</TabsTrigger>
                <TabsTrigger value="weather" className="text-xs">Weather</TabsTrigger>
                <TabsTrigger value="analysis" className="text-xs">Analysis</TabsTrigger>
                <TabsTrigger value="alerts" className="text-xs">
                  Alerts {alerts.length > 0 && <span className="ml-1 rounded-full bg-destructive/20 text-destructive text-[10px] px-1.5">{alerts.length}</span>}
                </TabsTrigger>
              </TabsList>

              {/* Tab: Air Quality */}
              <TabsContent value="air" className="space-y-5">
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="rounded-xl border border-border bg-card p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-foreground">PM2.5 Concentration</h2>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        24h historical + forecast · Data from Open-Meteo
                      </p>
                    </div>
                  </div>
                  <PM25Chart data={envData} timelineIndex={effectiveIndex} />
                  <TimelineScrubber
                    data={referenceAQ}
                    value={Math.min(effectiveIndex, referenceAQ.length - 1)}
                    onChange={setTimelineIndex}
                  />
                </motion.div>

                <AQIPredictionDashboard data={envData} />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <PollutantBreakdown data={envData} />
                  <CityDetailCards data={envData} />
                </div>
              </TabsContent>

              {/* Tab: Weather */}
              <TabsContent value="weather" className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <TemperatureChart data={envData} />
                  <RainfallChart data={envData} />
                </div>
                <HumidityWindPanel data={envData} />
              </TabsContent>

              {/* Tab: Analysis */}
              <TabsContent value="analysis" className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <EnvironmentalScorecard data={envData} />
                  <CorrelationMatrix data={envData} />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <RegionalComparison data={envData} />
                  <ForestCover data={envData} />
                </div>
              </TabsContent>

              {/* Tab: Alerts */}
              <TabsContent value="alerts" className="space-y-5">
                <AlertsPanel alerts={alerts} />
              </TabsContent>
            </Tabs>

            {/* AQI Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pb-8 border-t border-border pt-4">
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
              <span className="ml-auto text-[10px]">
                Data: Open-Meteo Air Quality & Weather API · Coordinates: WGS84
              </span>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Index;
