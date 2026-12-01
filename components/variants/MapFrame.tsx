'use client';

import type { CSSProperties } from 'react';
import { type Property } from '@/lib/site';
import { coastline, mapView, pins } from './ph-map';
import { PlacePhoto, byNorthToSouth } from './shared';

const css = (v: Record<string, string | number>) => v as CSSProperties;

/** where the island group names sit on the map */
const groupLabels = [
  { name: 'Luzon', x: 150, y: 250 },
  { name: 'Visayas', x: 400, y: 560 },
  { name: 'Mindanao', x: 380, y: 860 },
];

/** the Philippines, drawn once; the camera flies so the place in hand sits under the fixed marker */
export function MapFrame({ active }: { active: Property }) {
  const [px, py] = pins[active.slug] ?? [mapView.width / 2, mapView.height / 2];
  const scale = 1.3;
  return (
    <div className="v2-map">
      <svg className="v2-map__svg" viewBox={`0 0 ${mapView.width} ${mapView.height}`} preserveAspectRatio="xMidYMid slice">
        <g className="v2-map__camera"
          style={css({ transform: `translate(${mapView.width / 2}px, ${mapView.height / 2}px) scale(${scale}) translate(${-px}px, ${-py}px)` })}>
          <path className="v2-map__land" d={coastline} />
          {groupLabels.map((g) => <text key={g.name} className="v2-map__group" x={g.x} y={g.y}>{g.name}</text>)}
          {byNorthToSouth.map((p) => {
            const [x, y] = pins[p.slug];
            return <circle key={p.slug} className="v2-map__pin" data-on={p.slug === active.slug ? '' : undefined} cx={x} cy={y} r={3.2} />;
          })}
        </g>
      </svg>
      <span className="v2-map__marker" />
      <div className="v2-map__callout" key={active.slug}>
        <PlacePhoto photo={active.photo} subject={active.name} sizes="200px" />
      </div>
    </div>
  );
}
