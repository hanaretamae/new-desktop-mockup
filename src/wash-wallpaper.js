// The Wash wallpaper, made for the design Aquarelle (docs/design/aquarelle/LOOK.md): three
// strokes of a broad wet brush on paper. As paint does when it dries, each is darkest along
// its edge, uneven inside and lets the one below shine through. It does not move.
const TONES = {
  light: { paper: ["#fbfaf5", "#e9eef8"], strokes: [["#2f6fd0", 0.66], ["#8278dc", 0.5], ["#f58f3a", 0.6]], edge: 0.5, light: "#ffffff" },
  dark: { paper: ["#121a30", "#0a1020"], strokes: [["#2f6ad0", 0.6], ["#6456c4", 0.5], ["#d0702e", 0.5]], edge: 0.42, light: "#1d2948" },
};

// How paint runs: the outline is torn by large noise, the inside clouded by a finer one
// that stays within it, and the pigment gathers at the edge.
const wet = (id, seed, tear, edge) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".0026 .0042" numOctaves="4" seed="${seed}" result="large"/>
<feDisplacementMap in="SourceGraphic" in2="large" scale="${tear}" xChannelSelector="R" yChannelSelector="G" result="run"/>
<feGaussianBlur in="run" stdDeviation="1.6" result="shape"/>
<feTurbulence type="fractalNoise" baseFrequency=".0065 .011" numOctaves="4" seed="${seed + 9}" result="cloud"/>
<feColorMatrix in="cloud" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 0 0 0 -.72" result="thin"/>
<feComposite in="shape" in2="thin" operator="in" result="pools"/>
<feComponentTransfer in="shape" result="body"><feFuncA type="linear" slope=".55"/></feComponentTransfer>
<feGaussianBlur in="shape" stdDeviation="9" result="soft"/>
<feComposite in="shape" in2="soft" operator="out" result="rim"/>
<feComponentTransfer in="rim" result="gathered"><feFuncA type="linear" slope="${edge * 2}"/></feComponentTransfer>
<feMerge><feMergeNode in="body"/><feMergeNode in="pools"/><feMergeNode in="gathered"/></feMerge></filter>`;

const STROKES = [
  // From the left edge across the lower half, thinning out to the right
  "M-200 470C120 330 420 420 700 540S1240 640 1820 380L1820 860C1420 1010 1050 930 760 890S180 850-200 1120Z",
  // Above it, going up to the right
  "M-200 90C180-20 520 110 820 230S1350 300 1820-40L1820 420C1500 610 1130 590 830 560S200 440-200 640Z",
  // The warm one comes down from the upper right
  "M1010-260C1080 0 1200 130 1330 250S1560 560 1640 860L2000 900 2000-260Z",
];

export function washScene(tone) {
  const { paper, strokes, edge, light } = TONES[tone];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice"><defs>
<linearGradient id="paper" x2=".7" y2="1"><stop stop-color="${paper[0]}"/><stop offset="1" stop-color="${paper[1]}"/></linearGradient>
<radialGradient id="drop"><stop stop-color="${light}" stop-opacity=".85"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
${strokes.map(([color], index) => `<linearGradient id="ink-${index}" x1="${index === 2 ? 1 : 0}" x2="${index === 2 ? 0.2 : 1}" y2=".3"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".3"/></linearGradient>${wet(`wet-${index}`, 4 + index * 7, 190, edge)}`).join("\n")}
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 -.2"/></filter></defs>
<path fill="url(#paper)" d="M0 0h1600v1000H0z"/>
${STROKES.map((path, index) => `<g opacity="${strokes[index][1]}"><path d="${path}" fill="url(#ink-${index})" filter="url(#wet-${index})"/></g>`).join("\n")}
<ellipse cx="520" cy="560" rx="420" ry="230" fill="url(#drop)" opacity=".4"/>
<path filter="url(#grain)" opacity=".16" d="M0 0h1600v1000H0z"/></svg>`;
}
