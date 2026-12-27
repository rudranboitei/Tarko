/** A district earns its title from battles won. */
export const TITLES = [
  { wins: 0, name: "Rookies" },
  { wins: 1, name: "Fighters" },
  { wins: 3, name: "Warriors" },
  { wins: 5, name: "Champions" },
  { wins: 10, name: "Legends" },
] as const;

export const titleFor = (wins: number) => [...TITLES].reverse().find((t) => wins >= t.wins)!;

/** Tile map of the 30 districts, placed roughly where they sit: [column, row]. */
export const TILES: Record<string, [number, number]> = {
  Sundargarh: [1, 0], Keonjhar: [3, 0], Mayurbhanj: [4, 0],
  Jharsuguda: [0, 1], Sambalpur: [1, 1], Deogarh: [2, 1], Balasore: [4, 1],
  Bargarh: [0, 2], Subarnapur: [1, 2], Angul: [2, 2], Dhenkanal: [3, 2], Bhadrak: [4, 2],
  Nuapada: [0, 3], Balangir: [1, 3], Boudh: [2, 3], Cuttack: [3, 3], Jajpur: [4, 3], Kendrapara: [5, 3],
  Nabarangpur: [0, 4], Kalahandi: [1, 4], Kandhamal: [2, 4], Nayagarh: [3, 4], Khordha: [4, 4], Jagatsinghpur: [5, 4],
  Koraput: [0, 5], Rayagada: [1, 5], Gajapati: [2, 5], Ganjam: [3, 5], Puri: [4, 5],
  Malkangiri: [0, 6],
};
