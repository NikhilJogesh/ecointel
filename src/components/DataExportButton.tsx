import { CityEnvironmentData } from "@/lib/environmentApi";
import { Download } from "lucide-react";

interface Props {
  data: CityEnvironmentData[];
}

export default function DataExportButton({ data }: Props) {
  const handleExport = () => {
    const rows: string[] = ["City,Country,PM2.5,PM10,NO2,O3,Temperature,Humidity,WindSpeed,Rainfall24h,ForestCover"];
    const now = new Date();
    data.forEach((d) => {
      const recentAQ = d.airQuality.filter((p) => new Date(p.time) <= now);
      const latestAQ = recentAQ[recentAQ.length - 1];
      const recentW = d.weather.filter((p) => new Date(p.time) <= now);
      const latestW = recentW[recentW.length - 1];
      rows.push([
        d.city.name, d.city.country,
        latestAQ?.pm25?.toFixed(1) ?? "", latestAQ?.pm10?.toFixed(1) ?? "",
        latestAQ?.no2?.toFixed(1) ?? "", latestAQ?.o3?.toFixed(1) ?? "",
        latestW?.temperature?.toFixed(1) ?? "", latestW?.humidity?.toFixed(0) ?? "",
        latestW?.windSpeed?.toFixed(1) ?? "", d.totalRainfall24h.toFixed(1),
        String(d.forestCover),
      ].join(","));
    });
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `env-data-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button onClick={handleExport}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-secondary/80 transition-colors">
      <Download className="h-3.5 w-3.5" />
      Export CSV
    </button>
  );
}
