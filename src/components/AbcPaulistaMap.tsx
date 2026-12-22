import React, { useState } from 'react';
import { CheckCircle2, MapPin } from 'lucide-react';
import { type Institution, type RouteStop, type TransportRoute } from '../types';
import { hasConfirmedCoordinates } from '../services/geoService';

interface AbcPaulistaMapProps {
  selectedCity?: string;
  onSelectCity?: (city: string) => void;
  variant?: 'navy' | 'green';
  title?: string;
  subtitle?: string;
  activeRoute?: TransportRoute | null;
  institutions?: Institution[];
}

const CITY_POLYGONS = [
  {
    name: 'São Caetano do Sul',
    short: 'São Caetano do Sul',
    path: 'M218,86 L252,72 L286,92 L282,126 L246,142 L214,126 Z',
    labelX: 250,
    labelY: 106,
  },
  {
    name: 'Santo André',
    short: 'Santo André',
    path: 'M252,72 L308,48 L352,66 L362,122 L322,166 L282,146 L282,126 L286,92 Z',
    labelX: 314,
    labelY: 96,
  },
  {
    name: 'São Bernardo do Campo',
    short: 'São Bernardo do Campo',
    path: 'M122,138 L178,108 L214,126 L246,142 L274,174 L242,248 L156,262 L92,216 L96,172 Z',
    labelX: 184,
    labelY: 182,
  },
  {
    name: 'Diadema',
    short: 'Diadema',
    path: 'M246,142 L282,126 L296,154 L322,166 L318,224 L268,242 L242,248 L274,174 Z',
    labelX: 286,
    labelY: 204,
  },
  {
    name: 'Mauá',
    short: 'Mauá',
    path: 'M352,66 L418,74 L468,128 L452,188 L394,208 L338,186 L322,166 L362,122 Z',
    labelX: 406,
    labelY: 144,
  },
];

// Calibrated projection anchored on São Caetano do Sul (-23.6229, -46.5511) -> SVG (250, 106)
function projectGeoToSvg(lat: number, lng: number): { x: number; y: number } {
  const anchorLat = -23.6229;
  const anchorLng = -46.5511;
  const rawX = 250 + (lng - anchorLng) * 1150;
  const rawY = 106 - (lat - anchorLat) * 980;
  return {
    x: Math.max(82, Math.min(478, Number(rawX.toFixed(1)))),
    y: Math.max(46, Math.min(258, Number(rawY.toFixed(1)))),
  };
}

function getCityAnchorSvg(cityName: string): { x: number; y: number } | null {
  const found = CITY_POLYGONS.find(
    (c) => c.name.toLowerCase() === cityName.trim().toLowerCase(),
  );
  return found ? { x: found.labelX, y: found.labelY } : null;
}

function getStopSvgCoords(stop: RouteStop): { x: number; y: number; projected: boolean } | null {
  if (hasConfirmedCoordinates(stop)) {
    const pt = projectGeoToSvg(stop.latitude as number, stop.longitude as number);
    return { ...pt, projected: true };
  }
  const cityAnchor = getCityAnchorSvg(stop.city);
  if (cityAnchor) {
    return { ...cityAnchor, projected: false };
  }
  return null;
}

export const AbcPaulistaMap: React.FC<AbcPaulistaMapProps> = ({
  selectedCity,
  onSelectCity,
  variant = 'navy',
  title = 'Nossa área de atuação',
  subtitle = 'ABC Paulista e região',
  activeRoute = null,
}) => {
  const isGreen = variant === 'green';
  const [hoveredStop, setHoveredStop] = useState<RouteStop | null>(null);

  const orderedStops = activeRoute?.stops
    ? [...activeRoute.stops].sort((a, b) => a.order - b.order)
    : [];

  const plottedStops = orderedStops
    .map((stop) => {
      const coords = getStopSvgCoords(stop);
      return coords ? { stop, ...coords } : null;
    })
    .filter((item): item is { stop: RouteStop; x: number; y: number; projected: boolean } => item !== null);

  const effectiveSelectedCity = selectedCity || activeRoute?.originCity || '';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${
        isGreen
          ? 'bg-gradient-to-br from-[#EAF2F8] via-[#E3EEF7] to-[#D8E8F4] border-slate-200'
          : 'bg-gradient-to-br from-[#1C3854] via-[#274B6E] to-[#132940] border-[#1F4060]'
      } shadow-sm`}
    >
      {/* Subtle architectural road grid */}
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        viewBox="0 0 560 310"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M0,45 L560,115 M0,160 L560,90 M0,265 L560,210 M110,0 L165,310 M290,0 L250,310 M445,0 L410,310"
          stroke={isGreen ? '#94A3B8' : '#7DD3FC'}
          strokeWidth="1"
          strokeDasharray="4 4"
        />
      </svg>

      {/* Top overlay header matching reference */}
      <div className="relative z-10 flex items-start justify-between gap-3 px-5 pt-5">
        <div className="flex items-start gap-2.5">
          <span
            className={`mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-xl shrink-0 ${
              isGreen ? 'bg-[#0B2239] text-[#4CC417]' : 'bg-[#4CC417] text-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
          </span>
          <div>
            <h3
              className={`font-display text-base sm:text-lg font-bold leading-tight ${
                isGreen ? 'text-[#0B2239]' : 'text-white'
              }`}
            >
              {title}
            </h3>
            <p
              className={`text-xs sm:text-sm ${
                isGreen ? 'text-slate-600' : 'text-slate-200'
              }`}
            >
              {activeRoute ? activeRoute.title : subtitle}
            </p>
          </div>
        </div>

        {isGreen && (
          <div className="hidden sm:flex items-center gap-1.5 rounded-xl bg-white/95 border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0B2239] shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4CC417]" />
            <span>{activeRoute ? activeRoute.originCity : 'ABC Paulista e região'}</span>
          </div>
        )}
      </div>

      {/* Interactive SVG Map */}
      <div className="relative z-10 px-3 pb-4 pt-1">
        <svg
          viewBox="60 35 445 245"
          className="w-full h-auto max-h-[270px] select-none"
          role="img"
          aria-label="Mapa interativo das cidades atendidas no ABC Paulista"
        >
          {CITY_POLYGONS.map((city) => {
            const isSelected = effectiveSelectedCity === city.name;
            const fill = isSelected
              ? '#4CC417'
              : isGreen
              ? '#2BB634'
              : '#0A223B';
            const hoverFill = isSelected
              ? '#43B113'
              : isGreen
              ? '#259F2D'
              : '#143960';

            return (
              <g
                key={city.name}
                onClick={() => onSelectCity?.(selectedCity === city.name ? '' : city.name)}
                className={onSelectCity ? 'cursor-pointer group' : ''}
              >
                <path
                  d={city.path}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth={isSelected ? '2.5' : '1.6'}
                  strokeLinejoin="round"
                  className="transition-colors duration-200"
                  style={{
                    filter: isSelected
                      ? 'drop-shadow(0 4px 10px rgba(76,196,23,0.4))'
                      : 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
                  }}
                >
                  <title>{city.name}</title>
                </path>
                {onSelectCity && (
                  <path
                    d={city.path}
                    fill={hoverFill}
                    opacity="0"
                    className="group-hover:opacity-90 transition-opacity duration-150 pointer-events-none"
                  />
                )}
                {city.name === 'São Bernardo do Campo' ? (
                  <text
                    x={city.labelX}
                    y={city.labelY - 8}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11.5"
                    fontWeight="600"
                    className="pointer-events-none font-sans"
                  >
                    <tspan x={city.labelX} dy="0">São</tspan>
                    <tspan x={city.labelX} dy="13">Bernardo</tspan>
                    <tspan x={city.labelX} dy="13">do Campo</tspan>
                  </text>
                ) : city.name === 'São Caetano do Sul' ? (
                  <text
                    x={city.labelX}
                    y={city.labelY - 4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="600"
                    className="pointer-events-none font-sans"
                  >
                    <tspan x={city.labelX} dy="0">São</tspan>
                    <tspan x={city.labelX} dy="11">Caetano</tspan>
                    <tspan x={city.labelX} dy="11">do Sul</tspan>
                  </text>
                ) : city.name === 'Santo André' ? (
                  <text
                    x={city.labelX}
                    y={city.labelY - 2}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="600"
                    className="pointer-events-none font-sans"
                  >
                    <tspan x={city.labelX} dy="0">Santo</tspan>
                    <tspan x={city.labelX} dy="12">André</tspan>
                  </text>
                ) : (
                  <text
                    x={city.labelX}
                    y={city.labelY}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11.5"
                    fontWeight="600"
                    className="pointer-events-none font-sans"
                  >
                    {city.short}
                  </text>
                )}
              </g>
            );
          })}

          {/* Default Mauá marker when no active route overlay */}
          {!activeRoute && (
            <g transform="translate(362, 126)" className="pointer-events-none">
              <circle cx="0" cy="0" r="11" fill="#0B2239" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="0" cy="0" r="4" fill="#4CC417" />
            </g>
          )}

          {/* Corridor segment lines + verified stop pins when viewing a route */}
          {activeRoute && plottedStops.length > 0 && (
            <g>
              {plottedStops.slice(0, -1).map((item, idx) => {
                const next = plottedStops[idx + 1];
                const bothProjected = item.projected && next.projected;
                return (
                  <line
                    key={`${item.stop.id}->${next.stop.id}`}
                    x1={item.x}
                    y1={item.y}
                    x2={next.x}
                    y2={next.y}
                    stroke="#0B2239"
                    strokeWidth={bothProjected ? '2.4' : '1.8'}
                    strokeDasharray={bothProjected ? undefined : '4 3'}
                    strokeLinecap="round"
                    opacity={bothProjected ? 0.9 : 0.65}
                  />
                );
              })}

              {plottedStops.map(({ stop, x, y }) => {
                const isConfirmedStop = stop.stopStatus === 'PARADA_CONFIRMADA';
                const isPending = stop.stopStatus === 'PENDENTE';
                const pinFill = isConfirmedStop
                  ? '#4CC417'
                  : isPending
                  ? '#F59E0B'
                  : '#0B2239';

                return (
                  <g
                    key={stop.id}
                    transform={`translate(${x}, ${y})`}
                    onMouseEnter={() => setHoveredStop(stop)}
                    onMouseLeave={() => setHoveredStop(null)}
                    onClick={() => setHoveredStop(stop)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx="0"
                      cy="0"
                      r={isConfirmedStop || isPending ? '9.5' : '8'}
                      fill={pinFill}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="8.5"
                      fontWeight="700"
                      className="pointer-events-none font-sans"
                    >
                      {stop.order}
                    </text>
                    <title>
                      {`${stop.order}. ${stop.label} (${stop.neighborhood} — ${stop.city})`}
                    </title>
                  </g>
                );
              })}
            </g>
          )}
        </svg>

        {activeRoute && (
          <div className="mt-1.5 mx-2 rounded-xl bg-white/90 border border-slate-200/90 px-3 py-2 text-[11px] text-[#0B2239] space-y-1">
            {hoveredStop ? (
              <p className="font-semibold leading-snug">
                Parada {hoveredStop.order}: {hoveredStop.label} — {hoveredStop.address}
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">
                  Toque nos pontos numerados para ver detalhes geográficos
                </span>
                <div className="flex items-center gap-3 text-[10px] text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4CC417]" /> Confirmada
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0B2239]" /> Sugerida
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pendente
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {onSelectCity && (
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-2">
            <span
              className={`text-xs ${
                isGreen ? 'text-slate-600' : 'text-slate-300'
              }`}
            >
              {selectedCity
                ? `Filtrando por: ${selectedCity}`
                : 'Toque em uma cidade no mapa para filtrar'}
            </span>
            {selectedCity && (
              <button
                type="button"
                onClick={() => onSelectCity('')}
                className={`text-xs font-semibold underline underline-offset-2 ${
                  isGreen ? 'text-[#0B2239]' : 'text-[#4CC417]'
                }`}
              >
                Limpar filtro
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
