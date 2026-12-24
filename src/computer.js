// The made-up computer the system runs on, in one place for all that speak of it: its
// firmware, the start log, /proc and /sys, the System Monitor and hornfetch. It is built by
// Tsubamex; the processor in it comes from another company, Corevane.
export const COMPUTER = {
  maker: "Tsubamex",
  model: "Hirundo 13",
  processor: { maker: "Corevane", name: "Halyard H8", cores: [4, 4], speed: "4.60 GHz" }, // fast and frugal cores
  graphics: "Corevane Halyard Graphics",
  display: { name: "TBX-1302", rate: 60 },
  battery: { name: "TBX-57", charge: 86 }, // percent
  memory: 16384, // MB
  swap: 8192,
};
export const CORES = COMPUTER.processor.cores.reduce((sum, count) => sum + count, 0);
export const PROCESSOR = `${COMPUTER.processor.maker} ${COMPUTER.processor.name}`;
export const HOST = `${COMPUTER.maker} ${COMPUTER.model}`;
