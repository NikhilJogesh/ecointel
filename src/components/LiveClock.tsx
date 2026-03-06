import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Clock } from "lucide-react";

export default function LiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
      <Clock className="h-3 w-3" />
      <span>{format(now, "yyyy-MM-dd")}</span>
      <span className="text-foreground">{format(now, "HH:mm:ss")}</span>
      <span>UTC{format(now, "xxx")}</span>
    </div>
  );
}
