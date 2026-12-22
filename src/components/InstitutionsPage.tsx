import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Bus,
  CheckCircle2,
  Clock,
  GraduationCap,
  Headphones,
  Info,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  ThumbsUp,
  Users,
} from 'lucide-react';
import {
  type AppPage,
  type ContactSettings,
  GENERATED_IMAGES,
  type Institution,
  type TransportRoute,
} from '../types';
import { buildWhatsAppUrl } from '../services/firestoreService';

interface InstitutionsPageProps {
  institutions: Institution[];
  routes: TransportRoute[];
  contactSettings: ContactSettings;
  selectedInstitutionId?: string | null;
  onSelectInstitution?: (id: string | null) => void;
  onNavigate: (page: AppPage) => void;
  onRequestPreRegistration: (prefill?: {
    city?: string;
    institutionId?: string;
    institutionName?: string;
    routeId?: string;
    routeLabel?: string;
  }) => void;
}

const InstitutionCardImage: React.FC<{
  src?: string;
  alt: string;
  shortName: string;
}> = ({ src, alt, shortName }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#0B2239] via-[#133558] to-[#1D4E7B] flex items-center justify-center p-4">
        <span className="font-display font-extrabold text-xl text-white/90 tracking-tight text-center">
          {shortName}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
    />
  );
};

const InstitutionCardLogo: React.FC<{
  src?: string;
  alt: string;
  shortName: string;
}> = ({ src, alt, shortName }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0B2239]/5 text-[#0B2239]">
        <GraduationCap className="w-5 h-5 text-[#4CC417]" />
        <span className="font-display font-extrabold text-lg tracking-tight">{shortName}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="max-h-14 max-w-[210px] w-auto object-contain select-none"
    />
  );
};

export const InstitutionsPage: React.FC<InstitutionsPageProps> = ({
  institutions,
  routes,
  contactSettings,
  selectedInstitutionId = null,
  onSelectInstitution,
  onNavigate,
  onRequestPreRegistration,
}) => {
  const [localSelectedId, setLocalSelectedId] = useState<string | null>(selectedInstitutionId);

  useEffect(() => {
    setLocalSelectedId(selectedInstitutionId);
  }, [selectedInstitutionId]);

  const activeId = onSelectInstitution ? selectedInstitutionId : localSelectedId;
  const setActiveId = (id: string | null) => {
    if (onSelectInstitution) {
      onSelectInstitution(id);
    } else {
      setLocalSelectedId(id);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedInstitution = institutions.find((i) => i.id === activeId) ?? null;

  const whatsappHref = buildWhatsAppUrl(
    contactSettings,
    `Olá ${contactSettings.contactName}! Gostaria de saber mais sobre as rotas da ULTRATUR para as universidades a partir do ABC Paulista.`,
  );

  // Individual Institution Detail View
  if (selectedInstitution) {
    const relatedRoutes = routes.filter(
      (r) =>
        r.institutionId === selectedInstitution.id ||
        r.institutionName.toLowerCase().includes(selectedInstitution.shortName.toLowerCase()),
    );

    const instWhatsappHref = buildWhatsAppUrl(
      contactSettings,
      `Olá ${contactSettings.contactName}! Gostaria de consultar disponibilidade de transporte universitário da ULTRATUR para a instituição ${selectedInstitution.shortName} (${selectedInstitution.name}) saindo do ABC Paulista.`,
    );

    return (
      <div className="bg-[#F6F9FC] min-h-[75vh]">
        {/* Top back bar */}
        <div className="bg-[#0B2239] text-white border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setActiveId(null)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-[#4CC417] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar para Instituições Atendidas</span>
            </button>
            <span className="text-xs font-medium text-slate-300 hidden sm:inline">
              Operação privada · ABC Paulista
            </span>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
          {/* Detail Header Card */}
          <div className="rounded-[24px] bg-white border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 relative min-h-[220px] sm:min-h-[270px] bg-[#0B2239]">
                <InstitutionCardImage
                  src={selectedInstitution.imageUrl}
                  alt={`Fachada da instituição ${selectedInstitution.shortName}`}
                  shortName={selectedInstitution.shortName}
                />
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
                    <div className="h-14 flex items-center">
                      <InstitutionCardLogo
                        src={selectedInstitution.logoUrl}
                        alt={`Logotipo ${selectedInstitution.shortName}`}
                        shortName={selectedInstitution.shortName}
                      />
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <MapPin className="w-4 h-4 text-[#4CC417]" />
                      <span>{selectedInstitution.city}</span>
                    </div>
                  </div>

                  <h1 className="mt-5 font-display text-2xl sm:text-3xl font-extrabold text-[#0B2239] leading-tight">
                    {selectedInstitution.name}
                  </h1>
                  {selectedInstitution.subtitle &&
                    selectedInstitution.subtitle !== selectedInstitution.name && (
                      <p className="mt-1 text-sm font-semibold text-slate-500">
                        {selectedInstitution.subtitle}
                      </p>
                    )}

                  <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {selectedInstitution.description ||
                      `Transporte universitário privado saindo do ABC Paulista com destino a ${selectedInstitution.shortName}.`}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs sm:text-sm text-slate-600">
                    {selectedInstitution.address ? (
                      <div className="flex items-start gap-2">
                        <Building2 className="w-4 h-4 text-[#0B2239] shrink-0 mt-0.5" />
                        <span>{selectedInstitution.address}</span>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2 text-amber-800">
                        <Building2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>Endereço específico pendente de confirmação operacional ({selectedInstitution.city}).</span>
                      </div>
                    )}
                    {selectedInstitution.locationStatus === 'CONFIRMADA' &&
                      typeof selectedInstitution.latitude === 'number' &&
                      typeof selectedInstitution.longitude === 'number' && (
                        <p className="text-xs text-slate-500 pl-6 tabular-nums">
                          Localização confirmada · Bairro: {selectedInstitution.neighborhood || 'Não informado'} · Coordenadas: {selectedInstitution.latitude.toFixed(5)}, {selectedInstitution.longitude.toFixed(5)}
                        </p>
                      )}
                  </div>

                  <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex items-start gap-3">
                    <Info className="w-4 h-4 text-[#0B2239] shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-600 leading-relaxed">
                      A <strong>ULTRATUR</strong> presta serviço privado e independente de transporte universitário para estudantes do ABC Paulista que frequentam esta instituição, sem vínculo institucional com a escola ou universidade.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onRequestPreRegistration({
                        institutionId: selectedInstitution.id,
                        institutionName: selectedInstitution.name,
                      })
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0B2239] px-6 py-3 text-sm font-bold text-white hover:bg-[#14375A] transition-colors cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4 text-[#4CC417]" />
                    <span>Solicitar vaga no App do Aluno</span>
                  </button>

                  <a
                    href={instWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4CC417] px-6 py-3 text-sm font-bold text-white hover:bg-[#3EB010] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Consultar com {contactSettings.contactName}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Related Routes Section */}
          <div className="rounded-[24px] bg-white border border-slate-200/90 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#0B2239]">
                  Rotas cadastradas para {selectedInstitution.shortName}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Horários e pontos de embarque atualizados pela equipe operacional da ULTRATUR.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('rotas')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B2239] hover:text-[#4CC417] cursor-pointer"
              >
                <span>Ver todas as rotas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {relatedRoutes.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {relatedRoutes.map((route) => (
                  <div
                    key={route.id}
                    className="rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#4CC417] transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-[#0B2239] text-[#4CC417] flex items-center justify-center shrink-0">
                            <Bus className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="font-display font-bold text-base text-[#0B2239]">
                              {route.title}
                            </h3>
                            <p className="text-xs text-slate-500">
                              Saída: {route.originCity} · Período {route.period}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#2C8E08]">
                          {route.seatStatus}
                        </span>
                      </div>

                      {route.neighborhoods && (
                        <p className="mt-3 text-xs text-slate-600">
                          <strong>Bairros:</strong> {route.neighborhoods}
                        </p>
                      )}
                      <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
                        <strong>Horários:</strong>{' '}
                        {route.departureTime || route.returnTime
                          ? `${route.departureTime || 'A confirmar'} / ${route.returnTime || 'A confirmar'}`
                          : 'Confirmados diretamente com o atendimento'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onRequestPreRegistration({
                          city: route.originCity,
                          institutionId: selectedInstitution.id,
                          institutionName: selectedInstitution.name,
                          routeId: route.id,
                          routeLabel: route.title,
                        })
                      }
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0B2239] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#133658] transition-colors cursor-pointer"
                    >
                      <span>Solicitar vaga nesta rota</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <p className="text-sm font-bold text-[#0B2239]">
                    Consulte horários e embarques para o seu bairro
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Os pontos e horários específicos dependem da cidade de saída no ABC Paulista e do período de aula. Realize seu pré-cadastro ou fale com {contactSettings.contactName} para verificar a disponibilidade atual.
                  </p>
                </div>
                <a
                  href={instWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4CC417] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#3EB010] whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Consultar no WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F9FC]">
      {/* 1. HERO BANNER — Faithful reproduction of full-page reference */}
      <section className="relative overflow-hidden bg-[#081D36] text-white">
        <img
          src={GENERATED_IMAGES.heroInstitutionsStudents}
          alt="Estudantes universitários em frente ao campus"
          referrerPolicy="no-referrer"
          className="absolute inset-y-0 right-0 w-full lg:w-[68%] h-full object-cover object-center opacity-75"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071A30] via-[#09213D]/95 via-45% to-[#09213D]/15"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-24">
          <div className="max-w-xl animate-fade-slide">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.03] tracking-tight">
              Instituições
              <br />
              <span className="italic text-[#4CC417]">Atendidas</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed max-w-md">
              Transporte seguro e pontual para as principais universidades do ABC.
            </p>
            <div className="mt-4 h-1 w-14 bg-[#4CC417] rounded-full" />

            <div className="mt-7 grid grid-cols-3 divide-x divide-white/20 max-w-md">
              {[
                { icon: ShieldCheck, label: 'Segurança em primeiro lugar' },
                { icon: Clock, label: 'Pontualidade comprovada' },
                { icon: Users, label: 'Conforto em todas as rotas' },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex flex-col items-center text-center gap-1.5 ${
                      idx === 0 ? 'pr-3' : 'px-3'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-medium text-slate-100 leading-tight">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom curved green + white wave transition matching full-page reference */}
        <div className="relative z-10 w-full overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 72"
            preserveAspectRatio="none"
            className="w-full h-9 sm:h-12 md:h-14 block"
            aria-hidden="true"
          >
            <path
              d="M0,62 C480,62 960,18 1440,0 L1440,72 L0,72 Z"
              fill="#4CC417"
            />
            <path
              d="M0,68 C480,68 960,28 1440,8 L1440,72 L0,72 Z"
              fill="#F6F9FC"
            />
          </svg>
        </div>
      </section>

      {/* 2. 6-INSTITUTION CARD GRID — Faithful reproduction of cropped reference */}
      <section className="py-10 sm:py-14 bg-[#F6F9FC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {institutions.map((inst) => (
              <article
                key={inst.id}
                className="group rounded-[22px] bg-white border border-slate-200/80 shadow-[0_10px_28px_-14px_rgba(11,34,57,0.18)] hover:shadow-[0_18px_36px_-14px_rgba(11,34,57,0.26)] hover:border-slate-300 transition-all duration-200 overflow-hidden flex flex-col"
              >
                {/* Top ~40% Facade Photograph + Convex White Wave */}
                <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-slate-100 shrink-0">
                  <InstitutionCardImage
                    src={inst.imageUrl}
                    alt={`Fachada da ${inst.shortName}`}
                    shortName={inst.shortName}
                  />

                  {/* Smooth convex upward white arch separating facade photo and card body */}
                  <div
                    className="absolute -bottom-px left-0 right-0 w-full pointer-events-none leading-none"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 400 54"
                      preserveAspectRatio="none"
                      className="w-full h-10 sm:h-11 block"
                    >
                      <path d="M0,50 Q200,2 400,50 L400,54 L0,54 Z" fill="#ffffff" />
                    </svg>
                  </div>
                </div>

                {/* Lower White Card Content */}
                <div className="px-6 pt-1 pb-7 flex-1 flex flex-col items-center text-center justify-between bg-white">
                  <div className="w-full flex flex-col items-center">
                    {/* Centered Institution Logo */}
                    <div className="h-16 w-full flex items-center justify-center mb-2">
                      <InstitutionCardLogo
                        src={inst.logoUrl}
                        alt={`Logotipo ${inst.shortName}`}
                        shortName={inst.shortName}
                      />
                    </div>

                    {/* Institutional Name / Subtitle */}
                    <h2 className="font-display font-bold text-[15px] sm:text-base text-[#0B2239] leading-snug max-w-[260px]">
                      {inst.subtitle || inst.name}
                    </h2>

                    {/* Short Tagline */}
                    <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed max-w-[260px]">
                      {inst.description ||
                        `Transporte universitário saindo do ABC Paulista para ${inst.shortName}.`}
                    </p>
                  </div>

                  {/* Navy Pill Action Button */}
                  <div className="mt-5 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveId(inst.id)}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0B2239] hover:bg-[#14375A] active:scale-[0.98] text-white px-7 py-2.5 text-sm font-semibold shadow-xs transition-all cursor-pointer whitespace-nowrap"
                    >
                      <span>Ver detalhes</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Discreet legal & custom-institution footer bar */}
          <div className="mt-10 rounded-2xl bg-white border border-slate-200/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong className="text-[#0B2239]">Serviço privado e independente:</strong> a ULTRATUR não possui vínculo institucional com as universidades ou colégios atendidos. Estuda em outra instituição?
            </p>
            <button
              type="button"
              onClick={() => onRequestPreRegistration()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4CC417] hover:bg-[#3EB010] px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              <span>Solicitar no Pré-cadastro</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. 4-PILLAR NAVY STRIP — Matching full-page reference */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-12">
        <div className="rounded-2xl bg-[#081F38] text-white grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/15 shadow-md">
          {[
            { icon: GraduationCap, label: 'Transporte Especializado' },
            { icon: ShieldCheck, label: 'Veículos Modernos e Seguros' },
            { icon: Headphones, label: 'Atendimento Personalizado' },
            { icon: ThumbsUp, label: 'Compromisso com o Aluno' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="px-5 py-6 flex flex-col items-center text-center justify-center gap-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-100 leading-snug max-w-[160px]">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. BOTTOM DARK HIGHWAY CTA — Matching full-page reference */}
      <section className="relative overflow-hidden bg-[#071B31] text-white">
        <img
          src={GENERATED_IMAGES.bannerVanHighway}
          alt="Van executiva da ULTRATUR em rodovia arborizada"
          referrerPolicy="no-referrer"
          className="absolute inset-y-0 right-0 w-full lg:w-[60%] h-full object-cover object-center opacity-50 lg:opacity-80"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071B31] via-[#071B31]/95 via-45% to-[#071B31]/20"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-lg">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.08]">
              Estude tranquilo.
              <br />
              <span className="italic text-[#4CC417]">Conte com a ULTRATUR!</span>
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-200">
              Sua rota, nossa prioridade. Atendimento direto com {contactSettings.contactName}.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#4CC417] px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#4CC417]/20 hover:bg-[#3EB010] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Fale agora pelo WhatsApp</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('aluno')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-[#4CC417] transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-[#4CC417]" />
                <span>Fazer pré-cadastro</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
