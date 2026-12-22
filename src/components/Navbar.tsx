import React, { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { type AppPage, type ContactSettings } from '../types';
import { buildWhatsAppUrl } from '../services/firestoreService';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  contactSettings: ContactSettings;
}

const NAV_ITEMS: { id: AppPage; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'rotas', label: 'Rotas' },
  { id: 'instituicoes', label: 'Instituições' },
  { id: 'sobre', label: 'Sobre' },
  { id: 'contato', label: 'Contato' },
  { id: 'aluno', label: 'App do Aluno' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  contactSettings,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const whatsappHref = buildWhatsAppUrl(
    contactSettings,
    `Olá ${contactSettings.contactName}! Gostaria de informações sobre o transporte universitário da ULTRATUR.`,
  );

  const handleNav = (page: AppPage) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('inicio')}
          className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CC417] rounded-lg shrink-0"
          aria-label="ULTRATUR — Página inicial"
        >
          <BrandLogo variant="light" size="md" />
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CC417] ${
                  active
                    ? 'text-[#0B2239]'
                    : 'text-slate-600 hover:text-[#0B2239]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#4CC417] rounded-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary WhatsApp CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#4CC417] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#3EB010] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Fale Conosco</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 text-[#0B2239] hover:bg-slate-50 transition-colors"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1 shadow-lg">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#0B2239] text-white'
                    : 'text-[#0B2239] hover:bg-slate-100'
                }`}
              >
                <span>{item.label}</span>
                {active && <span className="w-2 h-2 rounded-full bg-[#4CC417]" />}
              </button>
            );
          })}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#4CC417] px-4 py-3 text-sm font-semibold text-white hover:bg-[#3EB010] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Falar com {contactSettings.contactName} no WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
