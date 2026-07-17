import { useQuery } from "@tanstack/react-query";
import { searchService } from "../services/search.service";

export function useGlobalSearch(query: string) {
  const q = query.trim();
  return useQuery({
    queryKey: ["search", q],
    queryFn: () => searchService.search(q),
    enabled: q.length >= 2,
    staleTime: 30_000,
  });
}
