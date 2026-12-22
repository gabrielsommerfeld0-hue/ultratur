import React, { useState } from 'react';
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Smartphone,
  User,
} from 'lucide-react';
import {
  ABC_CITIES,
  type AppPage,
  type ContactSettings,
  STUDY_PERIODS,
  type StudyPeriod,
} from '../types';
import { buildWhatsAppUrl } from '../services/firestoreService';

interface ContactPageProps {
  contactSettings: ContactSettings;
  onNavigate: (page: AppPage) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ contactSettings, onNavigate }) => {
  const [name, setName] = useState('');
  const [city, setCity] = useState<string>(ABC_CITIES[0]);
  const [institution, setInstitution] = useState('');
  const [period, setPeriod] = useState<StudyPeriod>('Noite');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Informe seu nome para iniciarmos o atendimento.');
      return;
    }
    setError('');
    const text = [
      `Olá ${contactSettings.contactName}! Gostaria de atendimento da *ULTRATUR*:`,
      '',
      `*Nome:* ${name.trim()}`,
      `*Cidade de embarque:* ${city}`,
      institution.trim() ? `*Instituição:* ${institution.trim()}` : '',
      `*Período:* ${period}`,
      message.trim() ? `*Mensagem:* ${message.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const url = buildWhatsAppUrl(contactSettings, text);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const directHref = buildWhatsAppUrl(
    contactSettings,
    `Olá ${contactSettings.contactName}! Gostaria de informações sobre o transporte universitário da ULTRATUR.`,
  );

  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#4CC417]">
            Atendimento Comercial
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#0B2239]">
            Fale diretamente com a ULTRATUR
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Nosso atendimento centralizado via WhatsApp agiliza a consulta de disponibilidade para sua instituição e região de embarque.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Central Contact Info Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-[#0B2239] text-white p-6 sm:p-8 shadow-md">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#4CC417] text-white flex items-center justify-center shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#4CC417] uppercase tracking-wider">
                    Responsável pelo Atendimento
                  </p>
                  <h2 className="font-display text-2xl font-bold">
                    {contactSettings.contactName}
                  </h2>
                </div>
              </div>

              <div className="mt-6 space-y-4 text-sm text-slate-200">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#4CC417] shrink-0" />
                  <span className="font-semibold text-white tabular-nums">
                    WhatsApp: {contactSettings.whatsappDisplay}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[#4CC417] shrink-0" />
                  <span>{contactSettings.serviceRegion}</span>
                </div>
                {contactSettings.serviceHours && (
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-[#4CC417] shrink-0" />
                    <span>{contactSettings.serviceHours}</span>
                  </div>
                )}
                {contactSettings.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#4CC417] shrink-0" />
                    <span>{contactSettings.email}</span>
                  </div>
                )}
              </div>

              <a
                href={directHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#4CC417] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#3EB010] transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Chamar {contactSettings.contactName} no WhatsApp</span>
              </a>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6">
              <h3 className="font-display font-bold text-base text-[#0B2239]">
                Já quer adiantar seu pré-cadastro?
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                No Aplicativo do Aluno você registra seus dados no sistema com status PENDENTE e acompanha a aprovação administrativa.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('aluno')}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-[#0B2239] text-[#0B2239] hover:text-white px-4 py-2.5 text-sm font-semibold transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                <span>Abrir Aplicativo do Aluno</span>
              </button>
            </div>
          </div>

          {/* Right: Structured WhatsApp Message Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B2239]">
                  Envie uma mensagem organizada
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Preencha os campos abaixo para abrir o WhatsApp com os dados prontos para agilizar seu atendimento.
                </p>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
                    Seu nome completo *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex.: Lucas Andrade"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] focus:border-[#4CC417] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-city" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
                    Cidade de embarque
                  </label>
                  <select
                    id="contact-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] bg-white focus:border-[#4CC417] focus:outline-none"
                  >
                    {ABC_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-inst" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
                    Instituição de interesse
                  </label>
                  <input
                    id="contact-inst"
                    type="text"
                    maxLength={120}
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="Nome da universidade ou escola"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] focus:border-[#4CC417] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-period" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
                    Período de estudo
                  </label>
                  <select
                    id="contact-period"
                    value={period}
                    onChange={(e) => setPeriod(e.target.value as StudyPeriod)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] bg-white focus:border-[#4CC417] focus:outline-none"
                  >
                    {STUDY_PERIODS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-msg" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
                  Dúvida ou bairro de referência
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  maxLength={400}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Informe seu bairro aproximado e o que você gostaria de consultar..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] focus:border-[#4CC417] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#4CC417] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#3EB010] transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Enviar pelo WhatsApp para {contactSettings.contactName}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
