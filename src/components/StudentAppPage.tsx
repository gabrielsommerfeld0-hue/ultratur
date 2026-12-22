import React, { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  AlertCircle,
  Bell,
  Bus,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  GraduationCap,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  User as UserIcon,
} from 'lucide-react';
import { signInWithGoogle, signOutUser } from '../firebase';
import {
  buildPreRegistrationWhatsAppMessage,
  buildWhatsAppUrl,
  createStudentPreRegistration,
  subscribeActiveStudentNotices,
  subscribeStudentProfile,
  updateStudentOwnProfile,
} from '../services/firestoreService';
import {
  ABC_CITIES,
  type ContactSettings,
  type Institution,
  type Notice,
  type StudentProfile,
  STUDY_PERIODS,
  type StudyPeriod,
  type TransportRoute,
  VALIDATION_LIMITS,
} from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface StudentAppPageProps {
  user: User | null;
  authReady: boolean;
  institutions: Institution[];
  routes: TransportRoute[];
  contactSettings: ContactSettings;
  prefill?: {
    city?: string;
    institutionId?: string;
    institutionName?: string;
    routeId?: string;
    routeLabel?: string;
  } | null;
  onClearPrefill?: () => void;
}

type StudentTab = 'status' | 'rotas' | 'avisos' | 'perfil';

export const StudentAppPage: React.FC<StudentAppPageProps> = ({
  user,
  authReady,
  institutions,
  routes,
  contactSettings,
  prefill,
  onClearPrefill,
}) => {
  const [profile, setProfile] = useState<StudentProfile | null | undefined>(undefined);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [activeTab, setActiveTab] = useState<StudentTab>('status');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [boardingCity, setBoardingCity] = useState<string>(ABC_CITIES[0]);
  const [boardingNeighborhood, setBoardingNeighborhood] = useState('');
  const [institutionId, setInstitutionId] = useState('');
  const [institutionInterest, setInstitutionInterest] = useState('');
  const [routeInterestId, setRouteInterestId] = useState('');
  const [routeInterestLabel, setRouteInterestLabel] = useState('');
  const [studyPeriod, setStudyPeriod] = useState<StudyPeriod>('Noite');
  const [notes, setNotes] = useState('');

  // Subscribe to student's own profile when signed in
  useEffect(() => {
    if (!authReady || !user) {
      setProfile(undefined);
      return;
    }
    const unsub = subscribeStudentProfile(
      user.uid,
      (data) => {
        setProfile(data);
        if (data) {
          setFullName(data.fullName);
          setPhone(data.phone);
          setBoardingCity(data.boardingCity);
          setBoardingNeighborhood(data.boardingNeighborhood);
          setInstitutionId(data.institutionId);
          setInstitutionInterest(data.institutionInterest);
          setRouteInterestId(data.routeInterestId);
          setRouteInterestLabel(data.routeInterestLabel);
          setStudyPeriod(data.studyPeriod);
          setNotes(data.notes);
        } else {
          setFullName(user.displayName || '');
          if (prefill?.city) setBoardingCity(prefill.city);
          if (prefill?.institutionId) setInstitutionId(prefill.institutionId);
          if (prefill?.institutionName) setInstitutionInterest(prefill.institutionName);
          if (prefill?.routeId) setRouteInterestId(prefill.routeId);
          if (prefill?.routeLabel) setRouteInterestLabel(prefill.routeLabel);
        }
      },
      () => {
        setFormError('Não foi possível carregar seu cadastro no momento.');
      },
    );
    return unsub;
  }, [authReady, user, prefill]);

  // Subscribe to operational notices ONLY when student is ATIVO
  useEffect(() => {
    if (!authReady || !user || profile?.status !== 'ATIVO') {
      setNotices([]);
      return;
    }
    const unsub = subscribeActiveStudentNotices(
      (data) => setNotices(data),
      () => setNotices([]),
    );
    return unsub;
  }, [authReady, user, profile?.status]);

  const handleGoogleSignIn = async () => {
    setFormError('');
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      setFormError('Não foi possível concluir o login com Google. Tente novamente.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleInstitutionSelect = (selectedId: string) => {
    setInstitutionId(selectedId);
    if (selectedId && selectedId !== 'custom') {
      const found = institutions.find((i) => i.id === selectedId);
      if (found) setInstitutionInterest(found.name);
    } else if (selectedId === 'custom') {
      setInstitutionInterest('');
    }
  };

  const handleRouteSelect = (selectedId: string) => {
    setRouteInterestId(selectedId);
    if (selectedId) {
      const found = routes.find((r) => r.id === selectedId);
      if (found) setRouteInterestLabel(found.title);
    } else {
      setRouteInterestLabel('');
    }
  };

  const validateForm = (): string | null => {
    const L = VALIDATION_LIMITS.STUDENT;
    if (fullName.trim().length < L.fullNameMin) {
      return 'Informe seu nome completo (mínimo 2 caracteres).';
    }
    if (phone.replace(/\D/g, '').length < 8) {
      return 'Informe um número de telefone/WhatsApp válido com DDD.';
    }
    if (boardingCity.trim().length < L.boardingCityMin) {
      return 'Selecione a cidade de embarque.';
    }
    if (boardingNeighborhood.trim().length < L.boardingNeighborhoodMin) {
      return 'Informe o bairro ou região de embarque.';
    }
    if (institutionInterest.trim().length < L.institutionInterestMin) {
      return 'Informe a instituição de ensino de interesse.';
    }
    return null;
  };

  const handleSubmitPreRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;

    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError('');
    setSuccessMsg('');
    setSaving(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        boardingCity: boardingCity.trim(),
        boardingNeighborhood: boardingNeighborhood.trim(),
        institutionId: institutionId || 'custom',
        institutionInterest: institutionInterest.trim(),
        routeInterestId: routeInterestId || '',
        routeInterestLabel: routeInterestLabel.trim(),
        studyPeriod,
        notes: notes.trim(),
      };

      if (profile) {
        await updateStudentOwnProfile(user.uid, payload);
        setSuccessMsg('Seus dados cadastrais foram atualizados.');
        setEditing(false);
      } else {
        await createStudentPreRegistration(user.uid, user.email, payload);
        setSuccessMsg('Pré-cadastro registrado com status PENDENTE! Agora converse com Idenilton no WhatsApp.');
        onClearPrefill?.();
      }
    } catch (err) {
      console.error(err);
      setFormError('Erro ao salvar seu pré-cadastro. Verifique os campos e tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const renderForm = (isEditMode: boolean) => (
    <form
      onSubmit={handleSubmitPreRegistration}
      className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2239]">
            {isEditMode ? 'Atualizar Dados do Aluno' : 'Pré-Cadastro de Aluno ULTRATUR'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {isEditMode
              ? 'Mantenha seus dados de contato e endereço atualizados.'
              : 'Preencha suas informações. Sua solicitação iniciará como PENDENTE para análise da equipe.'}
          </p>
        </div>
        {isEditMode && (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-sm font-semibold text-slate-600 hover:text-[#0B2239]"
          >
            Cancelar
          </button>
        )}
      </div>

      {formError && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="st-name" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
            Nome completo *
          </label>
          <input
            id="st-name"
            type="text"
            required
            maxLength={VALIDATION_LIMITS.STUDENT.fullNameMax}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Seu nome completo"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] focus:border-[#4CC417] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="st-phone" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
            WhatsApp / Telefone com DDD *
          </label>
          <input
            id="st-phone"
            type="tel"
            required
            maxLength={VALIDATION_LIMITS.STUDENT.phoneMax}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(11) 99999-9999"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] focus:border-[#4CC417] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="st-city" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
            Cidade de embarque *
          </label>
          <select
            id="st-city"
            value={boardingCity}
            onChange={(e) => setBoardingCity(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] bg-white focus:border-[#4CC417] focus:outline-none"
          >
            {ABC_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="st-neighborhood" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
            Bairro / Região de embarque *
          </label>
          <input
            id="st-neighborhood"
            type="text"
            required
            maxLength={VALIDATION_LIMITS.STUDENT.boardingNeighborhoodMax}
            value={boardingNeighborhood}
            onChange={(e) => setBoardingNeighborhood(e.target.value)}
            placeholder="Ex.: Jardim, Centro, Rudge Ramos"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] focus:border-[#4CC417] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {institutions.length > 0 ? (
          <div>
            <label htmlFor="st-inst-select" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
              Instituição cadastrada
            </label>
            <select
              id="st-inst-select"
              value={institutionId}
              onChange={(e) => handleInstitutionSelect(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] bg-white focus:border-[#4CC417] focus:outline-none"
            >
              <option value="custom">Outra / Informar manualmente</option>
              {institutions.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.shortName} — {inst.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className={institutions.length > 0 ? '' : 'sm:col-span-2'}>
          <label htmlFor="st-inst-name" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
            Nome da instituição de ensino *
          </label>
          <input
            id="st-inst-name"
            type="text"
            required
            maxLength={VALIDATION_LIMITS.STUDENT.institutionInterestMax}
            value={institutionInterest}
            onChange={(e) => setInstitutionInterest(e.target.value)}
            placeholder="Informe a faculdade ou escola de interesse"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] focus:border-[#4CC417] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="st-period" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
            Período de estudo *
          </label>
          <select
            id="st-period"
            value={studyPeriod}
            onChange={(e) => setStudyPeriod(e.target.value as StudyPeriod)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] bg-white focus:border-[#4CC417] focus:outline-none"
          >
            {STUDY_PERIODS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="st-route" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
            Rota de interesse
          </label>
          {routes.length > 0 ? (
            <select
              id="st-route"
              value={routeInterestId}
              onChange={(e) => handleRouteSelect(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] bg-white focus:border-[#4CC417] focus:outline-none"
            >
              <option value="">Consultar melhor rota para minha região</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.originCity} · {r.period})
                </option>
              ))}
            </select>
          ) : (
            <input
              id="st-route"
              type="text"
              maxLength={VALIDATION_LIMITS.STUDENT.routeInterestLabelMax}
              value={routeInterestLabel}
              onChange={(e) => setRouteInterestLabel(e.target.value)}
              placeholder="Ex.: Ida e volta do ABC para o campus"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] focus:border-[#4CC417] focus:outline-none"
            />
          )}
        </div>
      </div>

      <div>
        <label htmlFor="st-notes" className="block text-xs font-semibold text-[#0B2239] mb-1.5">
          Observações adicionais (ponto de referência, dias da semana)
        </label>
        <textarea
          id="st-notes"
          rows={3}
          maxLength={VALIDATION_LIMITS.STUDENT.notesMax}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Opcional: informe rua próxima de referência ou dias que utiliza o transporte..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B2239] focus:border-[#4CC417] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#4CC417] px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-[#3EB010] disabled:opacity-60 transition-colors"
      >
        <span>
          {saving
            ? 'Salvando solicitação...'
            : isEditMode
            ? 'Salvar alterações'
            : 'Enviar Pré-Cadastro (Status Pendente)'}
        </span>
      </button>
    </form>
  );

  // 1. Auth Loading Gate
  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F8FAFC] p-6">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#0B2239]/20 border-t-[#4CC417] rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm font-medium text-slate-600">Carregando aplicativo do aluno...</p>
        </div>
      </div>
    );
  }

  // 2. Login Gate
  if (!user) {
    return (
      <div className="bg-[#F8FAFC] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 bg-[#0B2239] text-white p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4CC417]">
                    <Smartphone className="w-4 h-4" />
                    <span>Aplicativo do Aluno</span>
                  </span>
                  <PWAInstallButton compact />
                </div>
                <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight">
                  Sua conta universitária <span className="italic text-[#4CC417]">ULTRATUR</span>
                </h1>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  Instale o aplicativo no celular, envie seu pré-cadastro de vaga e acompanhe rotas, horários, ponto de embarque e avisos oficiais.
                </p>
              </div>

              <div className="mt-8 space-y-3 text-xs sm:text-sm text-slate-200">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#4CC417] shrink-0" />
                  <span>Pré-cadastro integrado ao atendimento no WhatsApp</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#4CC417] shrink-0" />
                  <span>Acompanhamento de aprovação em tempo real</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#4CC417] shrink-0" />
                  <span>Avisos e informações de embarque após ativação</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
              <h2 className="font-display text-2xl font-bold text-[#0B2239]">
                Entrar ou criar cadastro
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Acesse com sua conta Google para enviar sua solicitação de vaga ou consultar seu perfil de aluno.
              </p>

              {formError && (
                <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <button
                type="button"
                disabled={authLoading}
                onClick={() => void handleGoogleSignIn()}
                className="mt-6 w-full inline-flex items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-[#0B2239] shadow-xs hover:bg-slate-50 active:scale-[0.99] transition-all"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span>{authLoading ? 'Conectando...' : 'Continuar com Google'}</span>
              </button>

              <p className="mt-5 text-xs text-slate-500 leading-relaxed">
                Importante: novos cadastros passam por análise de disponibilidade com {contactSettings.contactName} antes da aprovação administrativa.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Loading student profile doc
  if (profile === undefined) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F8FAFC] p-6">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#0B2239]/20 border-t-[#4CC417] rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm font-medium text-slate-600">Consultando situação do seu cadastro...</p>
        </div>
      </div>
    );
  }

  // 4. Authenticated without profile -> Onboarding Pre-Registration Form
  if (profile === null) {
    return (
      <div className="bg-[#F8FAFC] py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0B2239] text-white px-6 py-4">
            <div className="flex items-center gap-3">
              <UserIcon className="w-5 h-5 text-[#4CC417]" />
              <div className="text-sm">
                <p className="font-semibold">{user.displayName || 'Estudante'}</p>
                <p className="text-xs text-slate-300">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </div>
          </div>

          {renderForm(false)}
        </div>
      </div>
    );
  }

  // 5. Authenticated WITH Profile (PENDENTE / REJEITADO / ATIVO)
  const organizedMessage = buildPreRegistrationWhatsAppMessage(profile, contactSettings.contactName);
  const whatsappPreRegHref = buildWhatsAppUrl(contactSettings, organizedMessage);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(organizedMessage);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const isActive = profile.status === 'ATIVO';
  const isPending = profile.status === 'PENDENTE';
  const isRejected = profile.status === 'REJEITADO';

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh] pb-24 md:pb-12">
      {/* Top Student App Header */}
      <div className="bg-[#0B2239] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#4CC417] uppercase tracking-wider">
              Aplicativo do Aluno · ULTRATUR
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
              Olá, {profile.fullName.split(' ')[0]}
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
              {profile.institutionInterest} · {profile.boardingCity} ({profile.studyPeriod})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton compact />
            <div
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold ${
                isActive
                  ? 'bg-[#4CC417] text-white'
                  : isPending
                  ? 'bg-amber-500 text-[#0B2239]'
                  : 'bg-red-500 text-white'
              }`}
            >
              {isActive ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
              <span>Situação: {profile.status}</span>
            </div>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>

        {/* Desktop Sub-Navigation Tabs */}
        <div className="hidden md:block border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 py-2">
            {[
              { id: 'status' as StudentTab, label: isActive ? 'Meu Embarque' : 'Situação da Vaga', icon: ShieldCheck },
              { id: 'rotas' as StudentTab, label: 'Rotas e Horários', icon: Bus },
              { id: 'avisos' as StudentTab, label: 'Avisos e Comunicados', icon: Bell },
              { id: 'perfil' as StudentTab, label: 'Meu Perfil', icon: UserIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setEditing(false);
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                    selected
                      ? 'bg-white text-[#0B2239]'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${selected ? 'text-[#4CC417]' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Workspace Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {successMsg && (
          <div className="rounded-xl bg-[#4CC417]/15 border border-[#4CC417]/40 px-4 py-3 text-sm font-medium text-[#0B2239] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#2C8E08] shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* TAB 1: STATUS / EMBARQUE */}
        {activeTab === 'status' && (
          <div className="space-y-6">
            {isPending && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl bg-white border border-amber-300 p-6 sm:p-8 shadow-xs space-y-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2239]">
                        Pré-cadastro PENDENTE de aprovação
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        Seu pedido foi registrado no sistema. Para concluir a análise de disponibilidade de vaga e condições da rota, converse agora com <strong>{contactSettings.contactName}</strong> pelo WhatsApp.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#0B2239] uppercase tracking-wider">
                        Resumo pronto para enviar no WhatsApp
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyMessage()}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2239] hover:text-[#4CC417]"
                      >
                        {copiedMsg ? <Check className="w-3.5 h-3.5 text-[#4CC417]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedMsg ? 'Copiado!' : 'Copiar texto'}</span>
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {organizedMessage}
                    </pre>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={whatsappPreRegHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#4CC417] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#3EB010] transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Conversar com {contactSettings.contactName} no WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('perfil');
                        setEditing(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#0B2239] hover:bg-slate-50 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Editar solicitação</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl bg-[#0B2239] text-white p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-white/10 text-[#4CC417] flex items-center justify-center mb-4">
                      <Lock className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold">
                      Recursos liberados após aprovação
                    </h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      Assim que a administração confirmar sua vaga e alterar seu cadastro para <strong>ATIVO</strong>, você terá acesso completo a:
                    </p>
                    <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#4CC417] shrink-0" />
                        <span>Ponto e horário oficial de embarque</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#4CC417] shrink-0" />
                        <span>Quadro de avisos e comunicados da rota</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#4CC417] shrink-0" />
                        <span>Carteirinha digital de aluno ativo</span>
                      </li>
                    </ul>
                  </div>
                  <p className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400">
                    Nenhuma aprovação é automática — todas as vagas passam por conferência operacional.
                  </p>
                </div>
              </div>
            )}

            {isRejected && (
              <div className="rounded-2xl bg-white border border-red-200 p-6 sm:p-8 shadow-xs max-w-2xl">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0B2239]">
                      Solicitação não aprovada no momento
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {profile.adminNotes ||
                        `Entre em contato com ${contactSettings.contactName} pelo WhatsApp para verificar novas turmas, listas de espera ou rotas alternativas.`}
                    </p>
                    <a
                      href={whatsappPreRegHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#4CC417] px-6 py-3 text-sm font-bold text-white hover:bg-[#3EB010] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Falar com {contactSettings.contactName}</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {isActive && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Active Boarding Pass Card */}
                <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#2C8E08]">
                        Cadastro Ativo · Embarque Autorizado
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0B2239]">
                        Informações de Embarque
                      </h2>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[#4CC417]/15 text-[#2C8E08] flex items-center justify-center">
                      <Bus className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/70">
                      <p className="text-xs font-semibold text-slate-500">Rota atribuída</p>
                      <p className="mt-1 font-display font-bold text-base text-[#0B2239]">
                        {profile.assignedRouteTitle || profile.routeInterestLabel || 'Definida no atendimento'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/70">
                      <p className="text-xs font-semibold text-slate-500">Horário de embarque</p>
                      <p className="mt-1 font-display font-bold text-base text-[#0B2239] tabular-nums">
                        {profile.assignedSchedule || 'Confirmado com a equipe'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/70 sm:col-span-2">
                      <p className="text-xs font-semibold text-slate-500">Local / Ponto de embarque</p>
                      <p className="mt-1 font-display font-bold text-base text-[#0B2239]">
                        {profile.boardingPoint || `${profile.boardingNeighborhood} — ${profile.boardingCity}`}
                      </p>
                    </div>
                  </div>

                  {profile.adminNotes && (
                    <div className="mt-5 rounded-xl bg-[#0B2239]/5 p-4 text-sm text-[#0B2239]">
                      <span className="font-bold">Observação da operação: </span>
                      {profile.adminNotes}
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        contactSettings,
                        `Olá ${contactSettings.contactName}! Sou aluno(a) ativo(a) (${profile.fullName}) e gostaria de falar sobre meu embarque.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#4CC417] px-5 py-3 text-sm font-bold text-white hover:bg-[#3EB010] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Suporte WhatsApp ({contactSettings.contactName})</span>
                    </a>
                  </div>
                </div>

                {/* Recent Notices Preview */}
                <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <h3 className="font-display text-lg font-bold text-[#0B2239]">
                      Últimos Avisos
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('avisos')}
                      className="text-xs font-semibold text-[#2C8E08] hover:underline"
                    >
                      Ver todos
                    </button>
                  </div>

                  {notices.length > 0 ? (
                    <div className="mt-4 space-y-3">
                      {notices.slice(0, 3).map((notice) => (
                        <div key={notice.id} className="rounded-xl bg-slate-50 p-4 border border-slate-200/70">
                          <p className="text-xs font-bold text-[#4CC417]">{notice.category}</p>
                          <h4 className="mt-0.5 font-display font-bold text-sm text-[#0B2239]">
                            {notice.title}
                          </h4>
                          <p className="mt-1 text-xs text-slate-600 line-clamp-2">{notice.body}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-6 text-sm text-slate-500">
                      Nenhum aviso operacional publicado no momento.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ROTAS E HORÁRIOS */}
        {activeTab === 'rotas' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6">
              <h2 className="font-display text-xl font-bold text-[#0B2239]">
                Rotas e Horários Cadastrados
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Consulte abaixo as rotas ativas e instituições registradas pela ULTRATUR.
              </p>

              {routes.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {routes.map((route) => (
                    <div key={route.id} className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display font-bold text-base text-[#0B2239]">
                            {route.title}
                          </h3>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {route.originCity} · {route.institutionName} · {route.period}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-[#2C8E08] whitespace-nowrap">
                          {route.seatStatus}
                        </span>
                      </div>
                      {route.neighborhoods && (
                        <p className="mt-2 text-xs text-slate-500">
                          Região: {route.neighborhoods}
                        </p>
                      )}
                      <p className="mt-2 text-xs font-medium text-[#0B2239] tabular-nums">
                        {route.departureTime || route.returnTime
                          ? `Ida: ${route.departureTime || '—'} · Volta: ${route.returnTime || '—'}`
                          : 'Horários confirmados no atendimento'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-500">
                  Ainda não há rotas publicadas no catálogo. Fale com {contactSettings.contactName} pelo WhatsApp para consultar seu trajeto.
                </p>
              )}
            </div>

            {institutions.length > 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <h3 className="font-display text-lg font-bold text-[#0B2239] mb-4">
                  Instituições Atendidas
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {institutions.map((inst) => (
                    <div key={inst.id} className="rounded-xl border border-slate-200 p-4 flex items-start gap-3">
                      <GraduationCap className="w-5 h-5 text-[#4CC417] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-display font-bold text-sm text-[#0B2239]">
                          {inst.shortName} — {inst.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>{inst.city}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AVISOS */}
        {activeTab === 'avisos' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#0B2239]">
              Avisos e Comunicados
            </h2>

            {!isActive ? (
              <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-6 flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#0B2239] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-[#0B2239]">
                    Área exclusiva para alunos com cadastro ATIVO
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Os avisos operacionais de embarque e horários são liberados após aprovação administrativa da sua solicitação.
                  </p>
                </div>
              </div>
            ) : notices.length > 0 ? (
              <div className="mt-5 space-y-4">
                {notices.map((notice) => (
                  <article key={notice.id} className="rounded-xl border border-slate-200 p-5 bg-slate-50/50">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-[#2C8E08] uppercase tracking-wider">
                        {notice.category}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display font-bold text-base text-[#0B2239]">
                      {notice.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {notice.body}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">
                Nenhum comunicado publicado no momento.
              </p>
            )}
          </div>
        )}

        {/* TAB 4: PERFIL */}
        {activeTab === 'perfil' && (
          <div>
            {editing ? (
              renderForm(true)
            ) : (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs max-w-3xl">
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0B2239]">
                      Perfil do Aluno
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">{profile.email}</p>
                  </div>
                  {!isRejected && (
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-[#0B2239] hover:bg-slate-50"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Editar dados</span>
                    </button>
                  )}
                </div>

                <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Nome completo</dt>
                    <dd className="mt-1 font-semibold text-[#0B2239]">{profile.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">WhatsApp / Telefone</dt>
                    <dd className="mt-1 font-semibold text-[#0B2239] tabular-nums">{profile.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Cidade / Bairro de embarque</dt>
                    <dd className="mt-1 font-semibold text-[#0B2239]">
                      {profile.boardingCity} — {profile.boardingNeighborhood}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Instituição / Período</dt>
                    <dd className="mt-1 font-semibold text-[#0B2239]">
                      {profile.institutionInterest} ({profile.studyPeriod})
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Thumb Bottom Navigation Bar inside Student App */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 h-16 pb-safe"
        aria-label="Navegação do aplicativo do aluno"
      >
        {[
          { id: 'status' as StudentTab, label: isActive ? 'Embarque' : 'Status', icon: ShieldCheck },
          { id: 'rotas' as StudentTab, label: 'Rotas', icon: Bus },
          { id: 'avisos' as StudentTab, label: 'Avisos', icon: Bell },
          { id: 'perfil' as StudentTab, label: 'Perfil', icon: UserIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setEditing(false);
              }}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold min-h-[44px] ${
                selected ? 'text-[#0B2239]' : 'text-slate-500'
              }`}
            >
              <Icon className={`w-5 h-5 ${selected ? 'text-[#4CC417]' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
