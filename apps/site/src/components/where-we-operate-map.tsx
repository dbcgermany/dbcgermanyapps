import { geoEqualEarth, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { FeatureCollection, MultiPoint } from "geojson";
import type { Topology } from "topojson-specification";
import { LOCATIONS } from "@/lib/locations";
import worldData from "@/lib/world-110m.json";

// Server-side geometry build. d3-geo's geoEqualEarth projects lon/lat
// to viewport coordinates; geoPath turns each country geometry into an
// SVG `d` string. Both run once at module load — no JS hydration cost.
const VIEW_W = 480;
const VIEW_H = 480;

// Corners of the part of the world the map shows: Europe and Africa.
const VIEW_AREA: MultiPoint = {
  type: "MultiPoint",
  coordinates: [
    [-20, 62],
    [55, 62],
    [-20, -36],
    [55, -36],
  ],
};

const topology = worldData as unknown as Topology;
const countries = feature(
  topology,
  topology.objects.countries,
) as unknown as FeatureCollection;

const projection = geoEqualEarth().fitSize([VIEW_W, VIEW_H], VIEW_AREA);
// One decimal is a tenth of a pixel, and keeps the page small.
const pathBuilder = geoPath(projection).digits(1);

const LAND = pathBuilder(countries) ?? "";

const MARKERS = LOCATIONS.flatMap(({ city, coordinates, isPartner, labelSide }) => {
  const xy = projection(coordinates);
  const color = isPartner ? "var(--color-accent)" : "var(--color-primary)";
  return xy ? [{ city, color, labelSide, x: xy[0], y: xy[1] }] : [];
});

// Equal Earth projection — preserves country sizes (no Mercator distortion);
// the same projection the NYT switched to in 2018. Pure server-rendered
// SVG: no client JS, no third-party requests, no API key.
export function WhereWeOperateMap({ ariaLabel }: { ariaLabel: string }) {
  return (
    <div className="relative mx-auto w-full max-w-md overflow-hidden">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        style={{ width: "100%", height: "auto" }}
        role="img"
        aria-label={ariaLabel}
      >
        <path d={LAND} fill="var(--color-muted)" stroke="none" />
        {MARKERS.map(({ city, color, labelSide, x, y }) => (
          <g key={city} transform={`translate(${x}, ${y})`}>
            <g className="dbc-map-marker">
              <circle r={11} fill={color} opacity={0.25} />
              <circle r={5} fill={color} />
              <text
                textAnchor={labelSide === "left" ? "end" : "start"}
                x={labelSide === "left" ? -16 : 16}
                dominantBaseline="middle"
                style={{
                  fontFamily: "var(--font-heading)",
                  fontSize: 14,
                  fontWeight: 700,
                  fill: "var(--color-foreground)",
                  paintOrder: "stroke",
                  stroke: "var(--color-bg)",
                  strokeWidth: 3,
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                }}
              >
                {city}
              </text>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
