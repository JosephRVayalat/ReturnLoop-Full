// Map of Kochi locations and the road distance (km) between neighbours.
// Carried over from the original Flask app. Used to show the distance and
// route for rides and pools.
export const graph: Record<string, Record<string, number>> = {
  Aluva: { Edappally: 10, Kakkanad: 14 },
  Edappally: { Aluva: 10, Kaloor: 6, Kakkanad: 8 },
  Kaloor: { Edappally: 6, "MG Road": 4 },
  "MG Road": { Kaloor: 4, "Fort Kochi": 11 },
  "Fort Kochi": { "MG Road": 11, "Willingdon Island": 5 },
  "Willingdon Island": { "Fort Kochi": 5, Thevara: 6 },
  Thevara: { "Willingdon Island": 6, Vyttila: 7 },
  Vyttila: { Thevara: 7, Kakkanad: 9, Tripunithura: 6 },
  Kakkanad: { Edappally: 8, Aluva: 14, Vyttila: 9 },
  Tripunithura: { Vyttila: 6 },
};

export const locations = Object.keys(graph).sort();

export function isLocation(value: string): boolean {
  return Object.prototype.hasOwnProperty.call(graph, value);
}

// Dijkstra's algorithm: shortest distance and the path between two locations.
// Returns null if there is no route.
export function shortestRoute(start: string, end: string): { distance: number; path: string[] } | null {
  if (!isLocation(start) || !isLocation(end)) return null;

  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const unvisited = new Set(locations);
  for (const node of locations) {
    distances[node] = Infinity;
    previous[node] = null;
  }
  distances[start] = 0;

  while (unvisited.size > 0) {
    // Pick the unvisited location with the smallest known distance.
    let current: string | null = null;
    for (const node of unvisited) {
      if (current === null || distances[node] < distances[current]) current = node;
    }
    if (current === null || distances[current] === Infinity) break;
    if (current === end) break;
    unvisited.delete(current);

    for (const [neighbour, km] of Object.entries(graph[current])) {
      const candidate = distances[current] + km;
      if (candidate < distances[neighbour]) {
        distances[neighbour] = candidate;
        previous[neighbour] = current;
      }
    }
  }

  if (distances[end] === Infinity) return null;

  const path: string[] = [];
  for (let node: string | null = end; node; node = previous[node]) path.unshift(node);
  return { distance: distances[end], path };
}
