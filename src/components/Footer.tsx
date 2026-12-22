import React from 'react';
import { Instagram, Lock, MessageCircle, Smartphone } from 'lucide-react';
import { type AppPage, type ContactSettings } from '../types';
import { buildWhatsAppUrl } from '../services/firestoreService';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  contactSettings: ContactSettings;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, contactSettings }) => {
  const whatsappHref = buildWhatsAppUrl(
    contactSettings,
    `Olá ${contactSettings.contactName}! Gostaria de falar com a ULTRATUR.`,
  );

  return (
    <footer className="bg-[#07192C] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-8 border-b border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('inicio')}
              className="text-left"
              aria-label="Voltar ao início"
            >
              <BrandLogo variant="dark" showSubtitle size="md" />
            </button>
            <div className="hidden sm:block h-10 w-px bg-white/15" aria-hidden="true" />
            <p className="text-sm text-slate-300 max-w-xs leading-relaxed">
              Transporte com qualidade, pensando em você. Atendimento no {contactSettings.serviceRegion}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('aluno')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <Smartphone className="w-4 h-4 text-[#4CC417]" />
              <span>Aplicativo do Aluno</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-slate-300" />
              <span>Painel Administrativo</span>
            </button>
            {contactSettings.instagramUrl && (
              <a
                href={contactSettings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram ULTRATUR"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/20 text-white hover:border-[#4CC417] hover:text-[#4CC417] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#4CC417] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3EB010] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp · {contactSettings.whatsappDisplay}</span>
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} ULTRATUR Transporte Universitário. Empresa privada e independente, sem vínculo institucional com universidades ou escolas atendidas.
          </p>
          <p className="whitespace-nowrap text-slate-300">
            Segurança · Conforto · Pontualidade
          </p>
        </div>
      </div>
    </footer>
  );
};
