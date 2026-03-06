import { Slider } from "@/components/ui/slider";
import { format } from "date-fns";
import { AirQualityPoint } from "@/lib/environmentApi";

interface TimelineScrubberProps {
  data: AirQualityPoint[];
  value: number;
  onChange: (val: number) => void;
}

export default function TimelineScrubber({ data, value, onChange }: TimelineScrubberProps) {
  if (data.length === 0) return null;
  const predStart = data.findIndex((d) => d.predicted);
  const currentPoint = data[value];
  const isPredicted = currentPoint?.predicted;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{format(new Date(data[0].time), "MMM d, HH:mm")}</span>
        <span className={`font-mono text-sm ${isPredicted ? "text-env-chart-prediction font-semibold" : "text-foreground"}`}>
          {currentPoint ? format(new Date(currentPoint.time), "MMM d, HH:mm") : ""}
          {isPredicted && <span className="ml-2 text-xs opacity-70">(forecast)</span>}
        </span>
        <span>{format(new Date(data[data.length - 1].time), "MMM d, HH:mm")}</span>
      </div>
      <div className="relative">
        <Slider min={0} max={data.length - 1} step={1} value={[value]} onValueChange={([v]) => onChange(v)} className="w-full" />
        {predStart > 0 && (
          <div className="absolute top-0 h-full border-l border-dashed border-primary/50 pointer-events-none"
            style={{ left: `${(predStart / (data.length - 1)) * 100}%` }} />
        )}
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-sm bg-env-chart-line" /> Historical
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-sm bg-env-chart-prediction border border-dashed border-primary/50" /> Forecast
        </span>
      </div>
    </div>
  );
}
