import { useId, useState } from "react";
import { Building, MapPin } from "lucide-react";
import { content } from "../content";
import { playSound } from "../sound";

type ZoomLevel = "city" | "neighborhood";

const STUDIO_POSITION = {
  left: "61.111%",
  top: "57.143%",
} as const;

const WEST_BLOCKS = [24, 60, 96, 132, 168, 204].flatMap((x, column) =>
  [29, 57, 85, 113, 141, 169, 197, 225].map((y, row) => ({
    x,
    y,
    width: (column + row) % 4 === 0 ? 25 : 28,
    height: (column * 2 + row) % 5 === 0 ? 15 : 19,
  })),
);

const EAST_BLOCKS = [285, 319, 353].flatMap((x, column) =>
  [25, 59, 93, 161, 195, 229].map((y, row) => ({
    x,
    y,
    width: column === 1 && row % 2 === 0 ? 25 : 27,
    height: (column + row) % 3 === 0 ? 22 : 25,
  })),
);

export default function CityMap() {
  const mapContent = content.map;
  const id = useId().replace(/:/g, "");
  const titleId = `${id}-map-title`;
  const descriptionId = `${id}-map-description`;
  const studioId = `${id}-studio-label`;
  const [zoom, setZoom] = useState<ZoomLevel>("city");
  const [studioOpen, setStudioOpen] = useState(false);

  const selectZoom = (level: ZoomLevel) => {
    setZoom(level);
    if (level === "city") setStudioOpen(false);
    playSound("tick");
  };

  return (
    <div className="relative h-full min-h-[240px] w-full select-none overflow-hidden bg-[#151411] text-[#efe2cc]">
      <svg
        className="absolute inset-0 h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          transform: `scale(${zoom === "neighborhood" ? 1.6 : 1})`,
          transformOrigin: `${STUDIO_POSITION.left} ${STUDIO_POSITION.top}`,
        }}
        viewBox="0 0 360 280"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-labelledby={`${titleId} ${descriptionId}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <title id={titleId}>{mapContent.illustrationTitle}</title>
        <desc id={descriptionId}>{mapContent.illustrationDescription}</desc>

        <rect width="360" height="280" fill="#151411" />

        {/* Small parks and waterfront parcels soften the architectural grid. */}
        <path
          d="m19 13 55-5 4 24-55 5Zm160 210 48-4 4 42-49 4Z"
          fill="#3e493b"
          opacity="0.48"
        />
        <path
          d="m26 18 44-4m-41 10 32-3m124 210 37-4m-34 10 25-3"
          fill="none"
          stroke="#b7b797"
          strokeWidth="1"
          strokeOpacity="0.22"
        />

        {/* West-side blocks: fine-grained, slightly skewed Portland streets. */}
        <g transform="rotate(-6 138 140)">
          <g
            fill="#e6d5b7"
            fillOpacity="0.075"
            stroke="#e6d5b7"
            strokeOpacity="0.19"
            strokeWidth="0.7"
          >
            {WEST_BLOCKS.map((block) => (
              <rect
                key={`${block.x}-${block.y}`}
                x={block.x}
                y={block.y}
                width={block.width}
                height={block.height}
                rx="1.2"
              />
            ))}
          </g>
          <path
            d="M20 25h220M20 53h220M20 81h220M20 109h220M20 165h220M20 193h220M20 221h220M20 249h220M20 21v234M56 21v234M92 21v234M128 21v234M164 21v234M200 21v234M236 21v234"
            fill="none"
            stroke="#eadbc1"
            strokeWidth="1.2"
            strokeOpacity="0.38"
          />
          <path
            d="M16 137h229M42 15v247"
            fill="none"
            stroke="#f0dfc0"
            strokeWidth="3.2"
            strokeOpacity="0.64"
          />
          <path
            d="M16 137h229M42 15v247"
            fill="none"
            stroke="#665c4d"
            strokeWidth="0.65"
            strokeOpacity="0.65"
          />
        </g>

        {/* East-side superblocks have a different grain and rotation. */}
        <g transform="rotate(9 325 145)">
          <g
            fill="#e6d5b7"
            fillOpacity="0.065"
            stroke="#e6d5b7"
            strokeOpacity="0.17"
            strokeWidth="0.7"
          >
            {EAST_BLOCKS.map((block) => (
              <rect
                key={`${block.x}-${block.y}`}
                x={block.x}
                y={block.y}
                width={block.width}
                height={block.height}
                rx="1.4"
              />
            ))}
          </g>
          <path
            d="M278 20h105M278 54h105M278 88h105M278 156h105M278 190h105M278 224h105M278 258h105M280 12v254M315 12v254M350 12v254"
            fill="none"
            stroke="#eadbc1"
            strokeWidth="1.1"
            strokeOpacity="0.32"
          />
          <path
            d="M275 124h115M333 5v267"
            fill="none"
            stroke="#f0dfc0"
            strokeWidth="2.8"
            strokeOpacity="0.52"
          />
        </g>

        {/* The river masks the land grids; three bridges reconnect them. */}
        <path
          d="M265-20c-35 54 24 85-5 137-25 45 17 82-10 183h57c30-93-19-128 4-178 27-58-30-84 6-142Z"
          fill="#1a2a30"
          stroke="#79837a"
          strokeWidth="1"
          strokeOpacity="0.3"
        />
        <path
          d="M280-8c-23 49 20 81-4 129-22 45 16 82-7 164"
          fill="none"
          stroke="#afbbb0"
          strokeWidth="1"
          strokeOpacity="0.13"
        />
        <path
          d="M270-6c-18 47 19 81-4 127-22 47 14 84-7 164"
          fill="none"
          stroke="#afbbb0"
          strokeWidth="0.7"
          strokeOpacity="0.09"
        />
        <g fill="none" strokeLinecap="square">
          <path
            d="m229 65 70 10m-76 58 75 2m-69 73 67-11"
            stroke="#e9d8b9"
            strokeWidth="4.4"
            strokeOpacity="0.76"
          />
          <path
            d="m229 65 70 10m-76 58 75 2m-69 73 67-11"
            stroke="#4f493f"
            strokeWidth="1"
            strokeOpacity="0.9"
          />
          <path
            d="m239 61-2 9m14-7-2 9m14-7-2 9m14-7-2 9m14-7-2 9M235 130v10m16-10v10m16-10v10m16-10v10M239 201l2 10m14-12 2 10m14-12 2 10m14-12 2 10"
            stroke="#e9d8b9"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />
        </g>

        {/* Restrained cartographic labels stay legible at card scale. */}
        <g
          fill="#efe2cc"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize="7"
          fontWeight="600"
          letterSpacing="1.2"
        >
          <text x="75" y="58" opacity="0.72">
            {mapContent.labels.pearl}
          </text>
          <text x="177" y="103" opacity="0.65">
            {mapContent.labels.oldTown}
          </text>
          <text x="89" y="184" opacity="0.66">
            {mapContent.labels.downtown}
          </text>
          <text x="306" y="157" opacity="0.65">
            {mapContent.labels.eastside}
          </text>
          <text
            x="284"
            y="173"
            opacity="0.65"
            fontSize="6.5"
            letterSpacing="1.5"
            transform="rotate(80 284 173)"
          >
            {mapContent.labels.river}
          </text>
          <text
            x="102"
            y="130"
            opacity="0.65"
            fontSize="5.8"
            letterSpacing="1"
            transform="rotate(-6 102 130)"
          >
            {mapContent.labels.burnside}
          </text>
          <text
            x="36"
            y="175"
            opacity="0.65"
            fontSize="5.8"
            letterSpacing="0.9"
            transform="rotate(-96 36 175)"
          >
            {mapContent.labels.avenue}
          </text>
        </g>

        {/* Tiny landmark marks reward the closer map view. */}
        <g
          fill="none"
          stroke="#e9d8b9"
          strokeWidth="1"
          strokeOpacity="0.45"
        >
          <path d="M187 48h18v12h-18Zm4-5h10v5m-5-9v9" />
          <path d="M310 103h14v14h-14Zm3 4h8m-8 4h8m-8 4h5" />
          <circle cx="197" cy="219" r="5" />
          <path d="M197 211v16m-8-8h16" />
        </g>
      </svg>

      {/* Zoom control stays compact and outside the scaling artwork. */}
      <div
        className="absolute left-3 top-3 z-20 flex rounded-full border border-[#efe2cc]/15 bg-[#191714]/90 p-1 shadow-lg shadow-black/20 backdrop-blur-sm"
        role="group"
        aria-label={mapContent.zoomLabel}
      >
        <button
          type="button"
          aria-pressed={zoom === "city"}
          onClick={() => selectZoom("city")}
          className={`rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f28a52] focus-visible:ring-offset-2 focus-visible:ring-offset-[#151411] ${
            zoom === "city"
              ? "bg-[#efe2cc] text-[#1a1713] shadow-sm"
              : "text-[#d7c8b1]/65 hover:bg-white/5 hover:text-[#efe2cc]"
          }`}
        >
          {mapContent.cityView}
        </button>
        <button
          type="button"
          aria-pressed={zoom === "neighborhood"}
          onClick={() => selectZoom("neighborhood")}
          className={`rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-[0.04em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f28a52] focus-visible:ring-offset-2 focus-visible:ring-offset-[#151411] ${
            zoom === "neighborhood"
              ? "bg-[#efe2cc] text-[#1a1713] shadow-sm"
              : "text-[#d7c8b1]/65 hover:bg-white/5 hover:text-[#efe2cc]"
          }`}
        >
          {mapContent.neighborhoodView}
        </button>
      </div>

      <div
        className="pointer-events-none absolute right-4 top-4 z-20 flex flex-col items-center text-[#efe2cc]/65"
        aria-hidden="true"
      >
        <span className="text-[8px] font-bold tracking-[0.18em]">{mapContent.compass}</span>
        <svg width="14" height="25" viewBox="0 0 14 25" fill="none">
          <path d="m7 2 4 14-4-2-4 2Z" fill="currentColor" />
          <path d="M7 14v9" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        </svg>
      </div>

      {/* The pin sits at the SVG transform origin, so zoom keeps it registered. */}
      <div
        className="absolute z-30 -translate-x-1/2 -translate-y-1/2"
        style={STUDIO_POSITION}
      >
        <div
          id={studioId}
          aria-hidden={!studioOpen}
          className={`pointer-events-none absolute bottom-11 left-1/2 w-44 -translate-x-1/2 rounded-xl border border-[#efe2cc]/15 bg-[#211e1a]/95 p-3 shadow-xl shadow-black/30 backdrop-blur-md transition-all duration-200 motion-reduce:transition-none ${
            studioOpen
              ? "visible translate-y-0 opacity-100"
              : "invisible translate-y-1 opacity-0"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#ed7547]/15 text-[#f28a52]">
              <Building size={13} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="text-[9px] font-bold tracking-[0.13em] text-[#f4e7d2]">
              {mapContent.studioName}
            </span>
          </div>
          <p className="mt-2 text-[9px] leading-relaxed text-[#d7c8b1]/75">
            {mapContent.studioAddress[0]}
            <br />
            {mapContent.studioAddress[1]}
          </p>
          <span
            className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b border-r border-[#efe2cc]/15 bg-[#211e1a]"
            aria-hidden="true"
          />
        </div>

        <button
          type="button"
          aria-label={
            studioOpen ? mapContent.hideStudio : mapContent.showStudio
          }
          aria-expanded={studioOpen}
          aria-controls={studioId}
          onClick={() => {
            setStudioOpen((open) => !open);
            playSound("pop");
          }}
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#ffc19f]/50 bg-[#ed7547] text-[#211711] shadow-[0_0_22px_rgba(237,117,71,0.35)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f8e7d0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#151411] motion-reduce:transition-none motion-reduce:hover:transform-none"
        >
          <span
            className="pointer-events-none absolute -inset-2 rounded-full bg-[#ed7547]/20 blur-md motion-safe:animate-pulse"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute inset-0 rounded-full border border-[#f59a70] motion-safe:animate-ping"
            aria-hidden="true"
          />
          <MapPin
            className="relative z-10"
            size={19}
            strokeWidth={2.2}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-[#151411] via-[#151411]/75 to-transparent" />
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex items-end justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold tracking-[0.17em] text-[#efe2cc]/90">
            {mapContent.cityLabel}
          </p>
          <p className="mt-1 text-[7px] tracking-[0.13em] text-[#d7c8b1]/65">
            {mapContent.coordinates}
          </p>
        </div>
        <span className="rounded-full border border-[#efe2cc]/10 px-2 py-1 text-[7px] font-semibold tracking-[0.13em] text-[#d7c8b1]/65">
          {zoom === "city" ? mapContent.cityGrid : mapContent.pearlDistrict}
        </span>
      </div>

      <span className="sr-only" aria-live="polite">
        {studioOpen ? mapContent.studioAnnouncement : ""}
      </span>
    </div>
  );
}
