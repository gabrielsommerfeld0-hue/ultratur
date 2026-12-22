import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Erro inesperado ao carregar a plataforma.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary capturou erro:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMsg = 'Ocorreu uma instabilidade temporária ao carregar esta seção.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error && String(parsed.error).includes('permission-denied')) {
          friendlyMsg = 'Acesso negado ou sessão expirada. Verifique suas permissões de acesso.';
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-[#0B2239]/10 text-[#0B2239] flex items-center justify-center mx-auto mb-4 font-display font-bold text-xl">
              !
            </div>
            <h2 className="font-display text-xl font-bold text-[#0B2239]">
              Não foi possível concluir a ação
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {friendlyMsg}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#0B2239] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#123354] transition-colors"
            >
              Recarregar plataforma
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
