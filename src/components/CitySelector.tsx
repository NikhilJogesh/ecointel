import { CityData, getAQICategory } from "@/lib/pm25Data";

interface CitySelectorProps {
  cities: CityData[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export default function CitySelector({ cities, selectedIds, onToggle }: CitySelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {cities.map((city) => {
        const active = selectedIds.includes(city.id);
        const aqi = getAQICategory(city.currentPM25);
        return (
          <button
            key={city.id}
            onClick={() => onToggle(city.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all border ${
              active
                ? "bg-secondary border-primary/40 text-foreground shadow-md shadow-primary/10"
                : "bg-card border-border text-muted-foreground hover:border-muted-foreground/30"
            }`}
          >
            <span>{city.name}</span>
            <span
              className="ml-2 inline-block h-2 w-2 rounded-full"
              style={{ background: `hsl(var(${aqi.colorVar}))` }}
            />
          </button>
        );
      })}
    </div>
  );
}
