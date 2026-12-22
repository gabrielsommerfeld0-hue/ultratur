import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bus,
  ChevronRight,
  Clock,
  Compass,
  GraduationCap,
  Headphones,
  Info,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import {
  ABC_CITIES,
  type AppPage,
  type ContactSettings,
  GENERATED_IMAGES,
  type Institution,
  type StopStatus,
  STUDY_PERIODS,
  type TransportRoute,
} from '../types';
import { buildWhatsAppUrl } from '../services/firestoreService';
import {
  calculateRouteGeoSummary,
  CORRIDOR_ANCHORS,
  findNearbyInstitutionsForCorridor,
  hasConfirmedCoordinates,
} from '../services/geoService';
import { AbcPaulistaMap } from './AbcPaulistaMap';

interface RoutesPageProps {
  routes: TransportRoute[];
  institutions: Institution[];
  contactSettings: ContactSettings;
  initialCityFilter?: string;
  onNavigate: (page: AppPage) => void;
  onRequestPreRegistration: (prefill?: {
    city?: string;
    institutionId?: string;
    institutionName?: string;
    routeId?: string;
    routeLabel?: string;
  }) => void;
}

function getStopStatusLabel(status: StopStatus): { text: string; className: string } {
  if (status === 'PARADA_CONFIRMADA') {
    return { text: 'Parada confirmada', className: 'text-[#2C8E08]' };
  }
  if (status === 'PARADA_SUGERIDA') {
    return { text: 'Parada sugerida', className: 'text-[#0B2239]' };
  }
  return { text: 'Informação pendente', className: 'text-amber-700' };
}

export const RoutesPage: React.FC<RoutesPageProps> = ({
  routes,
  institutions,
  contactSettings,
  initialCityFilter = '',
  onRequestPreRegistration,
}) => {
  const [cityFilter, setCityFilter] = useState(initialCityFilter);
  const [institutionFilter, setInstitutionFilter] = useState('');
  const [periodFilter, setPeriodFilter] = useState('');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0]?.id || '');

  const filteredRoutes = useMemo(() => {
    return routes.filter((route) => {
      if (cityFilter && route.originCity !== cityFilter) return false;
      if (institutionFilter) {
        const matchesDirect = route.institutionId === institutionFilter;
        const matchesStop = route.stops?.some((s) => s.institutionId === institutionFilter);
        if (!matchesDirect && !matchesStop) return false;
      }
      if (periodFilter && route.period !== periodFilter) return false;
      return true;
    });
  }, [routes, cityFilter, institutionFilter, periodFilter]);

  useEffect(() => {
    if (filteredRoutes.length === 0) {
      setSelectedRouteId('');
      return;
    }
    if (!filteredRoutes.some((r) => r.id === selectedRouteId)) {
      setSelectedRouteId(filteredRoutes[0].id);
    }
  }, [filteredRoutes, selectedRouteId]);

  const activeRoute = useMemo(
    () => filteredRoutes.find((r) => r.id === selectedRouteId) ?? filteredRoutes[0] ?? null,
    [filteredRoutes, selectedRouteId],
  );

  const activeGeoSummary = useMemo(
    () => (activeRoute ? calculateRouteGeoSummary(activeRoute.stops) : null),
    [activeRoute],
  );

  const isIdeniltonCorridor =
    activeRoute?.routeKey === 'rota-idenilton-sbc-vm' ||
    activeRoute?.id === 'rota-idenilton-sbc-vm' ||
    (activeRoute?.destinationRegion || '').toLowerCase().includes('vila mariana');

  const nearbyCorridorCandidates = useMemo(() => {
    if (!isIdeniltonCorridor) return [];
    return findNearbyInstitutionsForCorridor(
      institutions,
      CORRIDOR_ANCHORS.SBC_CENTRO,
      CORRIDOR_ANCHORS.VILA_MARIANA_HUB,
      5.0,
    ).filter((c) => c.corridorMatch);
  }, [institutions, isIdeniltonCorridor]);

  const generalWhatsapp = buildWhatsAppUrl(
    contactSettings,
    `Olá ${contactSettings.contactName}! Gostaria de consultar a disponibilidade de rotas universitárias da ULTRATUR.`,
  );

  return (
    <div className="bg-white">
      {/* 1. HERO BANNER (Reference 4) */}
      <section className="relative overflow-hidden bg-[#0B2239] text-white">
        <img
          src={GENERATED_IMAGES.heroFleetVan}
          alt="Frota executiva ULTRATUR estacionada próxima a campus universitário"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#07192C]/95 via-[#0B2239]/80 to-[#0B2239]/35"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-xl animate-fade-slide">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-tight">
              Nossas
              <br />
              <span className="italic text-[#4CC417]">Rotas</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
              Chegue à sua universidade com segurança, pontualidade e conforto.
            </p>
            <div className="mt-5 h-1 w-14 bg-[#4CC417] rounded-full" />
          </div>
        </div>
      </section>

      {/* 2. FLOATING FILTER BAR (Reference 4) */}
      <section className="relative z-20 -mt-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto rounded-2xl bg-white border border-slate-200 shadow-lg p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-4 flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80">
              <MapPin className="w-5 h-5 text-[#0B2239] shrink-0" />
              <div className="flex-1 min-w-0">
                <label htmlFor="route-city-filter" className="block text-[11px] font-semibold text-slate-500">
                  Selecione sua região
                </label>
                <select
                  id="route-city-filter"
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="w-full bg-transparent text-sm font-bold text-[#0B2239] focus:outline-none"
                >
                  <option value="">ABC Paulista (Todas)</option>
                  {ABC_CITIES.slice(0, 5).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-4 flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80">
              <GraduationCap className="w-5 h-5 text-[#0B2239] shrink-0" />
              <div className="flex-1 min-w-0">
                <label htmlFor="route-inst-filter" className="block text-[11px] font-semibold text-slate-500">
                  Selecione a instituição
                </label>
                <select
                  id="route-inst-filter"
                  value={institutionFilter}
                  onChange={(e) => setInstitutionFilter(e.target.value)}
                  className="w-full bg-transparent text-sm font-bold text-[#0B2239] focus:outline-none"
                >
                  <option value="">Todas as instituições</option>
                  {institutions.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.shortName} — {inst.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-2 flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80">
              <Clock className="w-4 h-4 text-[#0B2239] shrink-0" />
              <div className="flex-1 min-w-0">
                <label htmlFor="route-period-filter" className="block text-[11px] font-semibold text-slate-500">
                  Período
                </label>
                <select
                  id="route-period-filter"
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value)}
                  className="w-full bg-transparent text-sm font-bold text-[#0B2239] focus:outline-none"
                >
                  <option value="">Todos</option>
                  {STUDY_PERIODS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('rotas-lista');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4CC417] px-4 text-sm font-bold text-white hover:bg-[#3EB010] transition-colors whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                <span>Buscar Rota</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ROTAS LIST + ABC PAULISTA MAP SPLIT */}
      <section id="rotas-lista" className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Routes List */}
            <div className="lg:col-span-6">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2239]">
                Nossas Rotas Cadastradas
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Selecione uma rota independente para visualizar seus pontos, instituições e sequência de deslocamento.
              </p>

              {/* Quick route selector preserving exact design tokens */}
              {filteredRoutes.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {filteredRoutes.map((r) => {
                    const isActive = activeRoute?.id === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedRouteId(r.id)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#0B2239] text-white border-[#0B2239]'
                            : 'bg-white text-[#0B2239] border-slate-200 hover:border-[#4CC417]'
                        }`}
                      >
                        {r.driverName && r.driverName !== 'A confirmar'
                          ? `Rota ${r.driverName} (${r.originCity})`
                          : r.title}
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredRoutes.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {filteredRoutes.map((route) => {
                    const isSelected = activeRoute?.id === route.id;
                    const seatColor =
                      route.seatStatus === 'Disponível'
                        ? 'text-[#2C8E08]'
                        : route.seatStatus === 'Últimas vagas'
                        ? 'text-amber-700'
                        : 'text-slate-600';

                    const orderedStops = route.stops
                      ? [...route.stops].sort((a, b) => a.order - b.order)
                      : [];

                    return (
                      <div
                        key={route.id}
                        onClick={() => setSelectedRouteId(route.id)}
                        className={`rounded-2xl border bg-white p-4 sm:p-5 transition-colors shadow-xs cursor-pointer ${
                          isSelected
                            ? 'border-[#4CC417] ring-1 ring-[#4CC417]/30'
                            : 'border-slate-200 hover:border-[#4CC417]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3.5">
                            <div className="w-11 h-11 rounded-xl bg-[#0B2239] text-white flex items-center justify-center shrink-0">
                              <Bus className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-display font-bold text-base text-[#0B2239]">
                                {route.title}
                              </h3>
                              <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                                Origem: {route.originCity}
                                {route.destinationRegion ? ` · Destino: ${route.destinationRegion}` : ''}
                                {` · Período ${route.period}`}
                              </p>
                              <p className="mt-1 text-xs text-slate-500 flex items-center gap-1.5">
                                <UserCheck className="w-3.5 h-3.5 text-[#4CC417] shrink-0" />
                                <span>
                                  Motorista responsável: <strong>{route.driverName || 'A confirmar'}</strong>
                                </span>
                              </p>
                              {route.neighborhoods && (
                                <p className="mt-1 text-xs text-slate-500">
                                  Corredor: {route.neighborhoods}
                                </p>
                              )}
                              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                <span className="font-medium text-[#0B2239] tabular-nums">
                                  {route.departureTime || route.returnTime
                                    ? `Horários: ${route.departureTime || 'A confirmar'} / ${route.returnTime || 'A confirmar'}`
                                    : 'Horários confirmados no atendimento'}
                                </span>
                                <span aria-hidden="true" className="text-slate-300">·</span>
                                <span className={`font-semibold ${seatColor}`}>
                                  {route.seatStatus}
                                  {route.availableSeats > 0 ? ` (${route.availableSeats} vagas)` : ''}
                                </span>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRequestPreRegistration({
                                city: route.originCity,
                                institutionId: route.institutionId,
                                institutionName: route.institutionName,
                                routeId: route.id,
                                routeLabel: route.title,
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-[#4CC417] text-[#0B2239] hover:text-white px-3 py-2 text-xs font-bold transition-colors shrink-0"
                            title="Solicitar vaga nesta rota"
                          >
                            <span>Solicitar</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Detailed Sequence & Geographic Calculations when selected */}
                        {isSelected && orderedStops.length > 0 && activeGeoSummary && (
                          <div
                            className="mt-4 pt-4 border-t border-slate-100 space-y-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B2239]">
                                <Compass className="w-4 h-4 text-[#4CC417]" />
                                <span>Sequência de pontos e deslocamento</span>
                              </span>
                              <span className="text-xs text-slate-500 tabular-nums">
                                {activeGeoSummary.confirmedDistanceKm !== null
                                  ? `Trechos confirmados: ${activeGeoSummary.confirmedDistanceKm} km (~${activeGeoSummary.estimatedTotalMinutes} min est.)`
                                  : 'Distâncias aguardando confirmação de coordenadas'}
                              </span>
                            </div>

                            <ol className="space-y-2.5">
                              {orderedStops.map((stop, idx) => {
                                const statusMeta = getStopStatusLabel(stop.stopStatus);
                                const locConfirmed = hasConfirmedCoordinates(stop);
                                const legAfter = activeGeoSummary.legs[idx];

                                return (
                                  <li
                                    key={stop.id}
                                    className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3 text-xs space-y-1"
                                  >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                      <div className="font-bold text-[#0B2239]">
                                        {stop.order}. {stop.label}
                                      </div>
                                      <span className={`font-bold ${statusMeta.className}`}>
                                        {statusMeta.text}
                                      </span>
                                    </div>
                                    <p className="text-slate-600">
                                      {stop.address || 'Endereço pendente de confirmação'} · {stop.neighborhood} ({stop.city})
                                    </p>
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                                      <span>
                                        {locConfirmed
                                          ? `Localização confirmada (${stop.latitude?.toFixed(5)}, ${stop.longitude?.toFixed(5)})`
                                          : 'Localização exata pendente de confirmação'}
                                      </span>
                                      {legAfter && (
                                        <span className="font-semibold text-[#0B2239] tabular-nums">
                                          {legAfter.distanceKm !== null
                                            ? `Próxima parada: ${legAfter.distanceKm} km (~${legAfter.estimatedMinutes} min est.)`
                                            : 'Próximo trecho: distância pendente'}
                                        </span>
                                      )}
                                    </div>
                                    {stop.notes && (
                                      <p className="text-[11px] text-slate-500 italic">{stop.notes}</p>
                                    )}
                                  </li>
                                );
                              })}
                            </ol>

                            {isIdeniltonCorridor && nearbyCorridorCandidates.length > 0 && (
                              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3 text-xs space-y-1.5">
                                <div className="flex items-center gap-1.5 font-bold text-[#0B2239]">
                                  <Info className="w-3.5 h-3.5 text-[#4CC417]" />
                                  <span>Instituições com localização confirmada no corredor Vila Mariana / Ipiranga</span>
                                </div>
                                <p className="text-[11px] text-slate-600 leading-relaxed">
                                  Proximidade calculada em relação ao eixo Vila Mariana ({nearbyCorridorCandidates.length} unidades identificadas). Paradas sugeridas dependem de confirmação operacional com o motorista.
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                                  {nearbyCorridorCandidates.map((c) => (
                                    <div
                                      key={c.institution.id}
                                      className="flex items-center justify-between gap-2 rounded-lg bg-white border border-slate-200/70 px-2.5 py-1.5 text-[11px]"
                                    >
                                      <span className="font-semibold text-[#0B2239] truncate">
                                        {c.institution.shortName} ({c.institution.neighborhood})
                                      </span>
                                      <span className="text-slate-500 tabular-nums shrink-0">
                                        {c.distanceToTargetKm} km do polo
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[#0B2239] text-[#4CC417] flex items-center justify-center shrink-0">
                      <Bus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-[#0B2239]">
                        {routes.length === 0
                          ? 'Consulte disponibilidade para o seu trajeto'
                          : 'Nenhuma rota encontrada para esse filtro'}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {routes.length === 0
                          ? `As rotas e horários confirmados são publicados pela equipe administrativa. Você já pode fazer seu pré-cadastro informando sua cidade e instituição, ou conversar diretamente com ${contactSettings.contactName}.`
                          : 'Tente limpar os filtros selecionados ou solicite atendimento personalizado informando sua região de embarque.'}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            onRequestPreRegistration({
                              city: cityFilter || undefined,
                            })
                          }
                          className="inline-flex items-center gap-2 rounded-xl bg-[#0B2239] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#133353] transition-colors"
                        >
                          <Smartphone className="w-4 h-4 text-[#4CC417]" />
                          <span>Fazer Pré-cadastro</span>
                        </button>
                        <a
                          href={generalWhatsapp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-[#4CC417] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#3EB010] transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Consultar com {contactSettings.contactName}</span>
                        </a>
                        {(cityFilter || institutionFilter || periodFilter) && (
                          <button
                            type="button"
                            onClick={() => {
                              setCityFilter('');
                              setInstitutionFilter('');
                              setPeriodFilter('');
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            Limpar filtros
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: ABC Paulista Map */}
            <div className="lg:col-span-6">
              <AbcPaulistaMap
                variant="green"
                title="Nossa Cobertura"
                subtitle="Clique em uma cidade do ABC Paulista para filtrar"
                selectedCity={cityFilter}
                onSelectCity={(city) => setCityFilter(city)}
                activeRoute={activeRoute}
                institutions={institutions}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMMITMENTS BANNER (Reference 4 Navy + Diagonal Green Accent) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="rounded-2xl overflow-hidden bg-[#0B2239] text-white grid grid-cols-1 lg:grid-cols-12 shadow-md">
          <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            {[
              { icon: ShieldCheck, label: 'Segurança em primeiro lugar' },
              { icon: Clock, label: 'Pontualidade comprovada' },
              { icon: Bus, label: 'Conforto em todas as rotas' },
              { icon: Headphones, label: 'Suporte especializado' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="p-5 flex flex-col items-center text-center justify-center gap-2">
                  <Icon className="w-6 h-6 text-[#4CC417]" />
                  <span className="text-xs sm:text-sm font-medium text-slate-100 leading-snug">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="lg:col-span-3 bg-[#4CC417] text-[#0B2239] p-6 flex items-center justify-center text-center">
            <p className="font-display font-extrabold italic text-lg leading-tight">
              Sua rota, nosso compromisso!
            </p>
          </div>
        </div>
      </section>

      {/* 5. BOTTOM DARK CTA */}
      <section className="bg-[#081C33] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
              Estude tranquilo.
              <span className="block italic text-[#4CC417]">Conte com a ULTRATUR!</span>
            </h2>
          </div>
          <a
            href={generalWhatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-full bg-[#4CC417] px-7 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-[#3EB010] transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Fale agora pelo WhatsApp</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  );
};
