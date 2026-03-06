import { useQuery } from "@tanstack/react-query";
import { CITIES, CityConfig, fetchCityData, CityEnvironmentData } from "@/lib/environmentApi";

export function useEnvironmentData(selectedCityIds: string[]) {
  const cities = CITIES.filter((c) => selectedCityIds.includes(c.id));

  return useQuery<CityEnvironmentData[]>({
    queryKey: ["environment-data", selectedCityIds.sort().join(",")],
    queryFn: async () => {
      const results = await Promise.allSettled(cities.map(fetchCityData));
      return results
        .filter((r): r is PromiseFulfilledResult<CityEnvironmentData> => r.status === "fulfilled")
        .map((r) => r.value);
    },
    refetchInterval: 5 * 60 * 1000, // refresh every 5 min
    staleTime: 2 * 60 * 1000,
    enabled: selectedCityIds.length > 0,
  });
}
