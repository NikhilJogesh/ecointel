import { useQuery } from "@tanstack/react-query";
import { fetchPredictions, SensorData, BACKEND_URL } from "@/lib/api";
import { CityEnvironmentData } from "@/lib/environmentApi";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  Legend,
} from "recharts";
import { format } from "date-fns";
import { Loader2, AlertTriangle, TrendingDown, TrendingUp, Activity, Brain } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Props {
  data: CityEnvironmentData[];
}

export default function AQIPredictionDashboard({ data }: Props) {
  const [selectedCityId, setSelectedCityId] = useState<string>("");

  useEffect(() => {
    if (data.length > 0 && !data.find(d => d.city.id === selectedCityId)) {
       setSelectedCityId(data[0].city.id);
    }
  }, [data, selectedCityId]);

  const activeData = useMemo(() => data.find(d => d.city.id === selectedCityId) || data[0], [data, selectedCityId]);

  // Extract the historical segment of the data up to "now"
  const historical = useMemo(() => {
    if (!activeData) return [];
    const now = new Date();
    return activeData.airQuality
      .filter((p) => new Date(p.time) <= now)
      .slice(-24); // grab the last 24 hours matching the current logic
  }, [activeData]);

  // Build the request payload from the last 4 hours
  const currentData = useMemo(() => {
    if (historical.length < 4) return null;
    const len = historical.length;
    return {
      timestamp: historical[len - 1].time,
      pm25_t: historical[len - 1].pm25,
      pm25_t_minus_1: historical[len - 2].pm25,
      pm25_t_minus_2: historical[len - 3].pm25,
      pm25_t_minus_3: historical[len - 4].pm25,
    } as SensorData;
  }, [historical]);

  // React Query hook to fetch the predictions
  const { data: predictions, isLoading, isError } = useQuery({
    queryKey: ["pm25-predictions", activeData?.city.id, currentData?.timestamp],
    queryFn: () => currentData ? fetchPredictions(currentData) : Promise.reject("Not enough historical data"),
    enabled: !!currentData,
    refetchInterval: 5 * 60 * 1000,
    retry: 1, // Only retry once since this is typically a missing server
  });

  // Prepare chart data format
  const chartData = useMemo(() => {
    type ChartPoint = {
      time: string;
      label: string;
      historical: number | null;
      predicted: number | null;
    };
    const combined: ChartPoint[] = [];
    
    // Push historical values
    historical.forEach((h) => {
      combined.push({
        time: h.time,
        label: format(new Date(h.time), "HH:mm"),
        historical: h.pm25,
        predicted: null,
      });
    });

    if (predictions && predictions.length > 0) {
      // Create a seamless connection point from current historical point
      const lastHist = historical[historical.length - 1];
      if (lastHist) {
        combined.push({
          time: lastHist.time,
          label: format(new Date(lastHist.time), "HH:mm"),
          historical: null,
          predicted: lastHist.pm25,
        });
      }

      // Append predictions
      predictions.forEach((p) => {
        combined.push({
          time: p.timestamp,
          label: format(new Date(p.timestamp), "HH:mm"),
          historical: null,
          predicted: p.value,
        });
      });
    }

    return combined;
  }, [historical, predictions]);

  // Stat computations
  const currentPM25 = currentData?.pm25_t || 0;
  const peakPredicted = predictions && predictions.length > 0 ? Math.max(...predictions.map((p) => p.value)) : null;
  const finalPrediction = predictions && predictions.length > 0 ? predictions[predictions.length - 1].value : null;

  let trendStatus = "Awaiting";
  if (finalPrediction !== null) {
    trendStatus = finalPrediction > currentPM25 ? "Worsening" : "Improving";
  }

  // Define prediction target window: +6 to +12 hours
  const windowStartLabel = predictions && predictions.length >= 6 ? format(new Date(predictions[5].timestamp), "HH:mm") : null;
  const windowEndLabel = predictions && predictions.length >= 12 ? format(new Date(predictions[11].timestamp), "HH:mm") : null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="col-span-1 border border-border bg-card rounded-xl overflow-hidden flex flex-col backdrop-blur-md"
    >
      <div className="p-5 border-b border-border bg-secondary/20 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Brain className="h-4 w-4 text-purple-400" />
            AI Predictive Modeling
          </h2>
          <p className="text-[11px] text-muted-foreground mt-1">
            Machine Learning forecasting (Next 12 Hours)
          </p>
        </div>
        
        {data.length > 0 && (
          <select
            value={activeData?.city.id || ""}
            onChange={(e) => setSelectedCityId(e.target.value)}
            className="bg-card border border-border text-xs rounded-md px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-sm hover:bg-secondary/50 transition-colors cursor-pointer outline-none"
          >
            {data.map((d) => (
              <option key={d.city.id} value={d.city.id}>
                {d.city.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="p-5 flex-1 relative flex flex-col space-y-5">
        
        {/* Statistics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-secondary/30 rounded-lg p-3 border border-border/50">
            <p className="text-[10px] font-medium text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider mb-2">
              <Activity className="h-3.5 w-3.5" />
              Current PM2.5
            </p>
            <p className="text-2xl font-bold tracking-tight text-foreground">
              {currentPM25.toFixed(1)} <span className="text-sm font-medium text-muted-foreground">µg/m³</span>
            </p>
          </div>

          <div className="bg-secondary/30 rounded-lg p-3 border border-border/50">
            <p className="text-[10px] font-medium text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider mb-2">
              <AlertTriangle className="h-3.5 w-3.5" />
              Peak Predicted
            </p>
            <p className="text-2xl font-bold tracking-tight text-foreground">
              {peakPredicted !== null ? peakPredicted.toFixed(1) : "--"}{" "}
              <span className="text-sm font-medium text-muted-foreground">µg/m³</span>
            </p>
          </div>

          <div className="bg-secondary/30 rounded-lg p-3 border border-border/50">
            <p className="text-[10px] font-medium text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider mb-2">
              {trendStatus === "Improving" ? (
                <TrendingDown className="h-3.5 w-3.5 text-env-good" />
              ) : trendStatus === "Worsening" ? (
                <TrendingUp className="h-3.5 w-3.5 text-env-unhealthy" />
              ) : (
                <Activity className="h-3.5 w-3.5" />
              )}
              Trend Status
            </p>
            <p
              className={`text-2xl font-bold tracking-tight ${
                trendStatus === "Improving"
                  ? "text-env-good"
                  : trendStatus === "Worsening"
                  ? "text-env-unhealthy"
                  : "text-foreground"
              }`}
            >
              {trendStatus}
            </p>
          </div>
        </div>

        {/* Chart View */}
        <div className="w-full h-64 min-h-[250px] relative rounded-lg border border-border/40 overflow-hidden bg-background/50 p-2">
          {isLoading && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/60 backdrop-blur-sm rounded-lg border border-border">
              <Loader2 className="h-6 w-6 animate-spin text-purple-400 mb-2" />
              <p className="text-[11px] font-semibold tracking-wide text-foreground">Running AI Inference...</p>
            </div>
          )}

          {isError && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-destructive/10 backdrop-blur-[2px] rounded-lg border border-destructive/20 p-5 text-center">
              <AlertTriangle className="h-8 w-8 text-destructive mb-2" />
              <p className="text-sm font-bold text-destructive">API Unreachable</p>
              <p className="text-[11px] font-medium text-destructive/80 mt-1 max-w-[250px]">
                Could not connect to the Python backend at {BACKEND_URL}. Ensure the server is running.
              </p>
            </div>
          )}

          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 12%, 18%)" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="hsl(210, 12%, 40%)"
                tick={{ fontSize: 10, fill: "hsl(210, 12%, 55%)" }}
                interval="preserveStartEnd"
                tickMargin={6}
              />
              <YAxis
                stroke="hsl(210, 12%, 40%)"
                tick={{ fontSize: 10, fill: "hsl(210, 12%, 55%)" }}
                tickMargin={6}
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(210, 18%, 10%)",
                  border: "1px solid hsl(210, 12%, 18%)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: "hsl(210, 20%, 85%)", marginBottom: 4 }}
              />

              {/* 6 to 12 hr window Highlight */}
              {windowStartLabel && windowEndLabel && (
                <ReferenceArea
                  x1={windowStartLabel}
                  x2={windowEndLabel}
                  fill="#c084fc" /* purple-400 equivalent */
                  fillOpacity={0.1}
                />
              )}

              {/* Legend Configuration */}
              <Legend
                wrapperStyle={{ fontSize: 11, color: "hsl(210, 12%, 55%)", paddingTop: 10 }}
                iconType="circle"
              />

              {/* Lines */}
              <Line
                type="monotone"
                dataKey="historical"
                name="Historical PM2.5"
                stroke="hsl(200, 70%, 50%)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />

              <Line
                type="monotone"
                dataKey="predicted"
                name="Predicted PM2.5"
                stroke="#c084fc" // purple-400 
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 2, fill: "#c084fc" }}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        {/* Footer info text */}
        <p className="text-[9px] text-muted-foreground mt-2 flex items-center gap-1.5 opacity-60">
          <Brain className="h-3 w-3" />
          Powered by scikit-learn Linear Regression trained on lagged PM2.5 series (t-1 to t-3)
        </p>

      </div>
    </motion.div>
  );
}
