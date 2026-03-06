import { useMemo } from "react";

interface Props {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}

export default function MiniSparkline({ values, color = "hsl(var(--primary))", width = 60, height = 20 }: Props) {
  const path = useMemo(() => {
    if (values.length < 2) return "";
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const points = values.map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    });
    return `M${points.join("L")}`;
  }, [values, width, height]);

  return (
    <svg width={width} height={height} className="inline-block">
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
