import { CITIES } from "@/lib/environmentApi";
import { getAQICategory } from "@/lib/environmentApi";
import { CityEnvironmentData } from "@/lib/environmentApi";

interface CitySelectorProps {
  allCities: typeof CITIES;
  selectedIds: string[];
  onToggle: (id: string) => void;
  liveData?: CityEnvironmentData[];
}

export default function CitySelector({ allCities, selectedIds, onToggle, liveData }: CitySelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {allCities.map((city) => {
        const active = selectedIds.includes(city.id);
        const live = liveData?.find((d) => d.city.id === city.id);
        const aqi = live ? getAQICategory(live.currentPM25) : null;
        return (
          <button key={city.id} onClick={() => onToggle(city.id)}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition-all border ${
              active ? "bg-secondary border-primary/40 text-foreground shadow-md shadow-primary/10"
                : "bg-card border-border text-muted-foreground hover:border-muted-foreground/30"
            }`}>
            <span>{city.name}</span>
            {aqi && <span className="ml-1.5 inline-block h-2 w-2 rounded-full" style={{ background: `hsl(var(${aqi.colorVar}))` }} />}
            {live && <span className="ml-1 text-[10px] opacity-60">{live.currentPM25.toFixed(0)}</span>}
          </button>
        );
      })}
    </div>
  );
}
