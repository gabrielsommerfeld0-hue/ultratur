import React from 'react';
import {
  Armchair,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Headphones,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  ABC_CITIES,
  type AppPage,
  type ContactSettings,
  GENERATED_IMAGES,
  type Institution,
  type TransportRoute,
} from '../types';
import { buildWhatsAppUrl } from '../services/firestoreService';
import { AbcPaulistaMap } from './AbcPaulistaMap';

interface HomePageProps {
  institutions: Institution[];
  routes: TransportRoute[];
  contactSettings: ContactSettings;
  onNavigate: (page: AppPage) => void;
  onOpenInstitution?: (id: string) => void;
  onSelectCityFromMap: (city: string) => void;
  onRequestPreRegistration: (prefill?: { city?: string; institutionName?: string }) => void;
}

const VALUE_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Segurança em primeiro lugar',
    description: 'Veículos revisados e operação dedicada exclusivamente ao trajeto universitário.',
  },
  {
    icon: Armchair,
    title: 'Conforto em todas as rotas',
    description: 'Frota executiva climatizada para uma viagem tranquila na ida e na volta.',
  },
  {
    icon: Clock,
    title: 'Pontualidade comprovada',
    description: 'Planejamento de embarques focado no cumprimento rigoroso dos horários acadêmicos.',
  },
  {
    icon: Headphones,
    title: 'Atendimento personalizado',
    description: 'Contato direto com nossa equipe pelo WhatsApp para alinhar sua rota e região.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  institutions,
  routes,
  contactSettings,
  onNavigate,
  onOpenInstitution,
  onSelectCityFromMap,
  onRequestPreRegistration,
}) => {
  const whatsappHeroHref = buildWhatsAppUrl(
    contactSettings,
    `Olá ${contactSettings.contactName}! Gostaria de solicitar informações sobre rotas universitárias da ULTRATUR no ABC Paulista.`,
  );

  const activeInstitutions = institutions.slice(0, 6);

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION (Reference 1 Layout) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F4F8FC] via-[#E9F1F9] to-[#DCE8F5]">
        {/* Atmospheric campus + executive van background on right */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center py-10 sm:py-14 lg:py-16">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 relative z-10 animate-fade-slide">
              <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#0B2239]/70 mb-3">
                Transporte Universitário · ABC Paulista
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#0B2239] leading-[1.06] text-balance">
                Sua rota para o <span className="italic text-[#4CC417]">futuro!</span>
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#0B2239]/80 max-w-xl leading-relaxed">
                Transporte universitário seguro, confortável e pontual no ABC. Conectando você ao seu campus com tranquilidade.
              </p>

              <ul className="mt-6 space-y-2.5">
                {[
                  'Veículos executivos',
                  'Motoristas experientes',
                  'Pontualidade garantida',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm sm:text-base font-medium text-[#0B2239]">
                    <CheckCircle2 className="w-5 h-5 text-[#4CC417] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={whatsappHeroHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#4CC417] px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-md shadow-[#4CC417]/25 hover:bg-[#3EB010] active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Solicite sua rota</span>
                </a>

                <button
                  type="button"
                  onClick={() => onRequestPreRegistration()}
                  className="inline-flex items-center gap-2 rounded-full border border-[#0B2239]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#0B2239] hover:border-[#0B2239] hover:bg-slate-50 transition-all whitespace-nowrap"
                >
                  <Smartphone className="w-4 h-4 text-[#4CC417]" />
                  <span>App do Aluno · Pré-cadastro</span>
                </button>
              </div>
            </div>

            {/* Right Visual Column */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-white/70 bg-[#0B2239] aspect-[16/10]">
                <img
                  src={GENERATED_IMAGES.heroStudentsVan}
                  alt="Estudantes universitários ao lado de veículo executivo da ULTRATUR em frente ao campus"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0B2239]/55 via-transparent to-transparent pointer-events-none"
                  aria-hidden="true"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 text-white">
                  <div>
                    <p className="font-display font-bold text-base sm:text-lg leading-tight">
                      Frota executiva no ABC Paulista
                    </p>
                    <p className="text-xs text-slate-200">
                      Atendimento personalizado com {contactSettings.contactName}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. NOSSAS ROTAS / INSTITUIÇÕES STRIP */}
      <section className="py-12 sm:py-14 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-4">
              <span className="h-px w-12 bg-[#4CC417]" aria-hidden="true" />
              <span className="text-sm font-bold text-[#4CC417] tracking-wide">
                Nossas Rotas
              </span>
              <span className="h-px w-12 bg-[#4CC417]" aria-hidden="true" />
            </div>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#0B2239] text-balance">
              {activeInstitutions.length > 0
                ? 'Instituições atendidas na região'
                : 'Atendemos estudantes das principais cidades do ABC'}
            </h2>
          </div>

          {activeInstitutions.length > 0 ? (
            <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white shadow-xs grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 overflow-hidden">
              {activeInstitutions.map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() =>
                    onOpenInstitution ? onOpenInstitution(inst.id) : onNavigate('instituicoes')
                  }
                  className="group p-4 sm:p-5 text-center hover:bg-[#F8FAFC] transition-colors flex flex-col items-center justify-center min-h-[104px] cursor-pointer"
                  title={`${inst.shortName} — ${inst.subtitle || inst.name}`}
                >
                  {inst.logoUrl ? (
                    <img
                      src={inst.logoUrl}
                      alt={inst.shortName}
                      referrerPolicy="no-referrer"
                      className="max-h-11 max-w-[130px] w-auto object-contain group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <>
                      <GraduationCap className="w-6 h-6 text-[#4CC417] mb-1.5 group-hover:scale-110 transition-transform" />
                      <span className="font-display font-bold text-sm text-[#0B2239] leading-tight">
                        {inst.shortName}
                      </span>
                    </>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {ABC_CITIES.slice(0, 5).map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    onSelectCityFromMap(city);
                    onNavigate('rotas');
                  }}
                  className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-center hover:border-[#4CC417] hover:bg-white hover:shadow-sm transition-all flex flex-col items-center justify-center min-h-[108px]"
                >
                  <MapPin className="w-5 h-5 text-[#4CC417] mb-2 group-hover:scale-110 transition-transform" />
                  <span className="font-display font-bold text-sm text-[#0B2239] leading-snug">
                    {city}
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    Consultar rotas
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => onNavigate('rotas')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2239] hover:text-[#4CC417] transition-colors"
            >
              <span>
                {routes.length > 0
                  ? `Consultar ${routes.length} rota(s) cadastrada(s) e horários`
                  : 'Ver página de rotas e consultar disponibilidade para sua faculdade'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. POR QUE ESCOLHER A ULTRATUR? + MAPA DO ABC PAULISTA */}
      <section className="py-14 sm:py-18 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: 2x2 capability grid */}
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B2239] leading-tight text-balance">
                Por que escolher a <span className="italic text-[#4CC417]">Ultratur</span>?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
                Mais que transporte, oferecemos tranquilidade para você focar no que realmente importa: seus estudos.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {VALUE_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs hover:border-[#4CC417]/60 transition-colors"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#4CC417]/10 text-[#4CC417] flex items-center justify-center shrink-0">
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-[#0B2239] leading-snug">
                            {pillar.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                            {pillar.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onNavigate('sobre')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B2239] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133353] transition-colors"
                >
                  <span>Saiba mais sobre nós</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right: ABC Paulista Interactive Map */}
            <div className="lg:col-span-6">
              <AbcPaulistaMap
                variant="navy"
                onSelectCity={(city) => {
                  if (city) {
                    onSelectCityFromMap(city);
                    onNavigate('rotas');
                  }
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. DARK HIGHWAY CTA BANNER (Reference 1 Bottom Hero) */}
      <section className="relative overflow-hidden bg-[#071B30] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-12 sm:py-16">
            <div className="lg:col-span-6 relative z-10">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.1] text-balance">
                Viaje tranquilo.
                <br />
                Chegue <span className="italic text-[#4CC417]">mais longe!</span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-md leading-relaxed">
                Ultratur, sempre com você na sua jornada acadêmica. Fale com {contactSettings.contactName} para consultar rotas e disponibilidade.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href={whatsappHeroHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#4CC417] px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#4CC417]/20 hover:bg-[#3EB010] active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Fale agora pelo WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('aluno')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-[#4CC417] transition-colors whitespace-nowrap"
                >
                  <span>Entrar no App do Aluno</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-[#0B2239] aspect-[16/9]">
                <img
                  src={GENERATED_IMAGES.bannerVanHighway}
                  alt="Van executiva branca da ULTRATUR em rodovia arborizada"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-[#071B30]/40 via-transparent to-transparent pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
