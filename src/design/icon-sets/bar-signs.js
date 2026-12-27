// Small things in colour for the status bar, on a grid of 16, for sets that draw them with smooth
// lines (`signs`, icons.js). The things are shared; each set has its own colours, line and light.
const DISC = "M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z";
const SPEAKER = [["M.5 5.500h3.500v5H.5z", "box"], ["M4 5.5 8.5 1.500v13L4 10.500z", "cone"], ["M5 6 7.5 3.700v3L5 8z", "light", "bare"]];
const RAILS = [["M3 1v14M8 1v14M13 1v14", "steel", "line"]];

// A thing is a list of [shape, colour, how]: with a line around it, "bare", or itself a "line".
const THINGS = {
  columns: [["M.5 2.500h6v11h-6z", "paper"], ["M1 3h5v2.500H1z", "blue", "bare"], ["M9.5 2.500h6v11h-6z", "paper"], ["M10 3h5v2.500h-5z", "steel", "bare"]],
  wifi: [["M1.2 6.600a9.6 9.6 0 0 1 13.6 0", "wave", "line"], ["M4.3 9.700a5.3 5.3 0 0 1 7.4 0", "wave", "line"], ["M8 10.900a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.800z", "blue"]],
  battery: [["M.5 4.500h13v7H.5z", "paper"], ["M13.5 6.500h2v3h-2z", "steel"], ["M2 6h8v4H2z", "green", "bare"], ["M2 6h8v1.300H2z", "light", "bare"]],
  volume: [...SPEAKER, ["M10.8 5.500a3.6 3.6 0 0 1 0 5M12.9 3.300a6.6 6.6 0 0 1 0 9.4", "wave", "line"]],
  volumeX: [...SPEAKER, ["M11 6l4 4M15 6l-4 4", "red", "line"]],
  moon: [["M9.5 1.500a6.5 6.5 0 1 0 5 9.5 5.5 5.5 0 0 1-5-9.500z", "yellow"]],
  sunset: [["M3.5 10.500a4.5 4.5 0 0 1 9 0z", "orange"], ["M8 1.500v2M2.6 4l1.3 1.300M13.4 4l-1.3 1.3", "yellow", "line"], ["M1 13.200h14", "blue", "line"]],
  theme: [[DISC, "paper"], ["M8 2a6 6 0 0 0 0 12z", "blue", "bare"]],
  globe: [[DISC, "blue"], ["M3 6 5.5 3l3 .5-1 2.5-2 2zM9 8l3.5-1.5 1 2.5L11 12.5 9.5 11z", "green", "bare"]],
  stack: [["M4 1.500h8v4H4z", "steel"], ["M2.5 3.800h11v4h-11z", "blue"], ["M.5 6.500h15v8H.5z", "paper"], ["M1 7h14v2H1z", "blue", "bare"]],
  clipboard: [["M2.5 2.500h11v13h-11z", "wood"], ["M4 4.500h8V14H4z", "sheet", "bare"], ["M5.3 6.500h5.400v1H5.300zM5.3 8.700h5.400v1H5.300zM5.3 10.900h3.400v1H5.300z", "print", "bare"], ["M5.5.5h5v3h-5z", "steel"]],
  folder: [["M.5 13.500v-11h5L7 4.500h8.500v9z", "yellow"], ["M1 6.300h14v1.500H1z", "light", "bare"]],
  bell: [["M6.3 12.500h3.400a1.7 1.7 0 0 1-3.4 0z", "orange"], ["M8 1.500c3 0 4 2.2 4 4.5 0 3.5 1 4.5 2.5 6.500h-13C3 10.5 4 9.5 4 6c0-2.3 1-4.5 4-4.500z", "yellow"], ["M7 2.800C5.6 3.2 5.2 4.5 5.2 6c0 1.7-.2 3-.7 4.200h1.600z", "light", "bare"]],
  slidersVertical: [...RAILS, ["M1 3.500h4v3H1z", "blue"], ["M6 9.500h4v3H6z", "green"], ["M11 5.500h4v3h-4z", "orange"]],
  desktop: [["M4.5 12.500h7v2.500h-7z", "steel"], ["M.5 1.500h15v10H.5z", "steel"], ["M2 3h12v7H2z", "blue", "bare"], ["M2 3h12L2 8z", "light", "bare"]],
};

// colours: one for each name above. edge: the line around a thing
export function barSigns({ colours, edge, edgeOpacity = 1, width = 1 }) {
  const around = `stroke="${edge}" stroke-opacity="${edgeOpacity}"`;
  const draw = ([d, colour, how]) => {
    const ink = colours[colour];
    if (how === "bare") return `<path d="${d}" fill="${ink}"/>`;
    if (how === "line") return `<path d="${d}" ${around} stroke-width="${1.6 + width}"/><path d="${d}" stroke="${ink}" stroke-width="1.6"/>`;
    return `<path d="${d}" fill="${ink}" ${around} stroke-width="${width}"/>`;
  };
  return Object.fromEntries(Object.entries(THINGS).map(([name, parts]) => [name, `<g fill="none" shape-rendering="geometricPrecision" stroke-linejoin="round">${parts.map(draw).join("")}</g>`]));
}
