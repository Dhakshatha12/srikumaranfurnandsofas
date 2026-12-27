const steps = [
  { name: 'The wall', detail: 'Its full length, and where any window, switch or door begins.' },
  { name: 'Into the room', detail: 'How far the sofa can come forward and still leave space to walk past.' },
  { name: 'The way in', detail: 'The width of your door, stairs or lift.' },
];

const Marker = ({ x, y, children }: { x: number; y: number; children: number }) => (
  <g className="mark" style={{ '--turn': `${0.9 + children * 0.35}s` } as React.CSSProperties}>
    <circle cx={x} cy={y} r="13" className="fill-ivory" />
    <text x={x} y={y + 6} textAnchor="middle" className="fill-current stroke-none text-[1.05rem] font-medium">
      {children}
    </text>
  </g>
);

/** A floor plan with the three measurements that matter. */
export function MeasuringGuide() {
  return (
    <section aria-labelledby="measure" className="bg-linen section-space">
      <div className="shell grid items-center gap-12 md:grid-cols-2">
        <svg viewBox="0 0 480 380" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" data-reveal="drawing" className="w-full">
          <path d="M290 350H450V30H30V350H200" strokeWidth="6" pathLength={1} className="trace" />
          <path d="M200 350V262A88 88 0 0 1 288 350" strokeDasharray="4 5" className="mark [--turn:0.8s]" />
          <path d="M90 78H390V230H314V150H90zM90 94H374V230M314 150H374M166 94V150M240 94V150M314 94V150" strokeLinejoin="round" pathLength={1} className="trace [--turn:0.5s]" />
          <g className="text-gold">
            <path d="M36 54H444M36 47V61M444 47V61" pathLength={1} className="trace [--turn:1s]" />
            <path d="M420 36V230M413 230H427" pathLength={1} className="trace [--turn:1.35s]" />
            <path d="M203 334H287M203 327V341M287 327V341" pathLength={1} className="trace [--turn:1.7s]" />
            <Marker x={240} y={54}>
              {1}
            </Marker>
            <Marker x={420} y={164}>
              {2}
            </Marker>
            <Marker x={245} y={334}>
              {3}
            </Marker>
          </g>
        </svg>
        <div>
          <h2 id="measure" data-reveal="heading" className="type-heading">
            What to measure
          </h2>
          <ol className="mt-8">
            {steps.map(({ name, detail }, index) => (
              <li key={name} data-reveal className="grid grid-cols-[2.5rem_1fr] border-t border-teal/25 py-5">
                <span className="font-medium text-gold" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-medium">{name}</h3>
                  <p className="text-stone">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <p data-reveal className="mt-4 max-w-[30rem] text-stone">A photo of the room helps too, and so does a picture of a sofa you like.</p>
        </div>
      </div>
    </section>
  );
}
