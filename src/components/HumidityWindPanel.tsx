import { CityEnvironmentData } from "@/lib/environmentApi";
import { motion } from "framer-motion";
import { Droplets, Wind } from "lucide-react";

interface Props {
  data: CityEnvironmentData[];
}

export default function HumidityWindPanel({ data }: Props) {
  const now = new Date();
  const cities = data.map((d) => {
    const recent = d.weather.filter((p) => new Date(p.time) <= now);
    const latest = recent[recent.length - 1];
    return { city: d.city, humidity: latest?.humidity ?? 0, windSpeed: latest?.windSpeed ?? 0 };
  });

  const maxWind = Math.max(...cities.map((c) => c.windSpeed), 1);
  const maxHumidity = 100;

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {/* Humidity */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Droplets className="h-4 w-4 text-accent" />
            Humidity
          </h3>
          <div className="space-y-2">
            {cities.map((c, i) => (
              <motion.div key={c.city.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className="space-y-0.5">
                <div className="flex justify-between text-[10px]">
                  <span className="text-muted-foreground">{c.city.name}</span>
                  <span className="font-mono text-foreground">{c.humidity.toFixed(0)}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${c.humidity}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full rounded-full bg-accent" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Wind */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Wind className="h-4 w-4 text-primary" />
            Wind Speed
          </h3>
          <div className="space-y-2">
            {cities.map((c, i) => (
              <motion.div key={c.city.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className="space-y-0.5">
                <div className="flex justify-between text-[10px]">
                  <span className="text-muted-foreground">{c.city.name}</span>
                  <span className="font-mono text-foreground">{c.windSpeed.toFixed(1)} km/h</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(c.windSpeed / maxWind) * 100}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full rounded-full bg-primary" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
