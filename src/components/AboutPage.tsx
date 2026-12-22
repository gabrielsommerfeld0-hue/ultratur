import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { type AppPage, type ContactSettings, GENERATED_IMAGES } from '../types';
import { buildWhatsAppUrl } from '../services/firestoreService';

interface AboutPageProps {
  contactSettings: ContactSettings;
  onNavigate: (page: AppPage) => void;
}

const ONBOARDING_STEPS = [
  {
    step: '01',
    icon: ClipboardList,
    title: 'Pré-cadastro no Aplicativo',
    description:
      'O estudante preenche seus dados, região de embarque e instituição de interesse. A solicitação é registrada como PENDENTE.',
  },
  {
    step: '02',
    icon: MessageCircle,
    title: 'Atendimento via WhatsApp',
    description: `O sistema gera uma mensagem organizada para conversar diretamente com ${'Idenilton'} sobre vagas, trajetos e condições.`,
  },
  {
    step: '03',
    icon: UserCheck,
    title: 'Aprovação Administrativa',
    description:
      'Após confirmação da disponibilidade pela equipe ULTRATUR, o cadastro passa para ATIVO com ponto e horário de embarque.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ contactSettings, onNavigate }) => {
  const whatsappHref = buildWhatsAppUrl(
    contactSettings,
    `Olá ${contactSettings.contactName}! Gostaria de conhecer melhor os serviços de transporte universitário da ULTRATUR.`,
  );

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-[#07192C] via-[#0B2239] to-[#123354] text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 animate-fade-slide">
            <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#4CC417]">
              Sobre a ULTRATUR
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold leading-tight text-balance">
              Mobilidade universitária feita com <span className="italic text-[#4CC417]">seriedade e pontualidade</span>
            </h1>
            <p className="mt-4 text-base text-slate-200 leading-relaxed">
              A ULTRATUR é uma empresa privada e independente especializada em transporte universitário na região do ABC Paulista, dedicada a oferecer deslocamentos seguros e confortáveis para estudantes.
            </p>
            <div className="mt-6 rounded-xl bg-white/10 border border-white/15 p-4 text-sm text-slate-100">
              <strong className="text-[#4CC417]">Transparência institucional:</strong> Não possuímos vínculo institucional com as universidades ou escolas atendidas. Nosso serviço é contratado diretamente entre o estudante e a ULTRATUR.
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-white/15 shadow-2xl aspect-[16/10] bg-[#0B2239]">
              <img
                src={GENERATED_IMAGES.heroFleetVan}
                alt="Veículo executivo da ULTRATUR"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How the process works */}
      <section className="py-14 sm:py-18 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2239]">
              Como funciona o ingresso na ULTRATUR
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Nosso processo garante que cada vaga seja confirmada com segurança antes da ativação do acesso operacional.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {ONBOARDING_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-2xl font-extrabold text-[#4CC417] tabular-nums">
                        {item.step}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-[#0B2239]/5 text-[#0B2239] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="mt-4 font-display font-bold text-lg text-[#0B2239]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.step === '02'
                        ? `O sistema gera uma mensagem organizada para conversar diretamente com ${contactSettings.contactName} sobre vagas, trajetos e condições.`
                        : item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#4CC417]/10 text-[#4CC417] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-[#0B2239]">
                  Pronto para solicitar sua vaga?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Acesse o Aplicativo do Aluno para enviar seu pré-cadastro ou fale diretamente com {contactSettings.contactName}.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('aluno')}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B2239] px-5 py-3 text-sm font-semibold text-white hover:bg-[#133353] transition-colors"
              >
                <Smartphone className="w-4 h-4 text-[#4CC417]" />
                <span>App do Aluno</span>
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#4CC417] px-5 py-3 text-sm font-bold text-white hover:bg-[#3EB010] transition-colors"
              >
                <span>Falar no WhatsApp</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              'Atuação focada no ABC Paulista',
              'Frota executiva para conforto diário',
              'Comunicação direta e transparente',
            ].map((point) => (
              <div key={point} className="flex items-center gap-2.5 text-sm font-medium text-[#0B2239]">
                <CheckCircle2 className="w-4 h-4 text-[#4CC417] shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
