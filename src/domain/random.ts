/**
 * Gerador pseudoaleatório determinístico (algoritmo mulberry32).
 * A mesma semente gera sempre a mesma sequência: é o que torna a base
 * demonstrativa idêntica em qualquer máquina, na tela e na API.
 */
export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
