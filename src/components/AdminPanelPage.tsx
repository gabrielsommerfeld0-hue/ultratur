import React, { useEffect, useMemo, useRef, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Bell,
  Bus,
  CheckCircle2,
  GraduationCap,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { signInWithGoogle, signOutUser } from '../firebase';
import {
  adminAddAccess,
  adminDeleteInstitution,
  adminDeleteNotice,
  adminDeleteRoute,
  adminDeleteStudent,
  adminListAccess,
  adminRemoveAccess,
  adminSaveContactSettings,
  adminSaveInstitution,
  adminSaveNotice,
  adminSaveRoute,
  adminUpdateStudent,
  buildWhatsAppUrl,
  seedDefaultInstitutions,
  seedDefaultRoutes,
  subscribeAllInstitutionsAdmin,
  subscribeAllNoticesAdmin,
  subscribeAllRoutesAdmin,
  subscribeAllStudentsAdmin,
} from '../services/firestoreService';
import {
  ABC_CITIES,
  type AdminAccess,
  BOOTSTRAP_ADMIN_EMAIL,
  type ContactSettings,
  INITIAL_INSTITUTIONS,
  INITIAL_ROUTES,
  type Institution,
  type LocationStatus,
  type Notice,
  NOTICE_CATEGORIES,
  type NoticeCategory,
  type RouteStop,
  SEAT_STATUSES,
  type SeatStatus,
  type StopStatus,
  type StudentProfile,
  type StudentStatus,
  STUDY_PERIODS,
  type StudyPeriod,
  type TransportRoute,
} from '../types';

interface AdminPanelPageProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecked: boolean;
  contactSettings: ContactSettings;
}

type AdminTab = 'alunos' | 'instituicoes' | 'rotas' | 'avisos' | 'config';

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({
  user,
  authReady,
  isAdmin,
  adminChecked,
  contactSettings,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('alunos');
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [adminEmails, setAdminEmails] = useState<AdminAccess[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | StudentStatus>('PENDENTE');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Selected student for approval/editing
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [stStatus, setStStatus] = useState<StudentStatus>('ATIVO');
  const [stRouteId, setStRouteId] = useState('');
  const [stRouteTitle, setStRouteTitle] = useState('');
  const [stSchedule, setStSchedule] = useState('');
  const [stBoardingPoint, setStBoardingPoint] = useState('');
  const [stAdminNotes, setStAdminNotes] = useState('');

  // Institution form
  const [instEditId, setInstEditId] = useState<string | null>(null);
  const [instName, setInstName] = useState('');
  const [instShort, setInstShort] = useState('');
  const [instSubtitle, setInstSubtitle] = useState('');
  const [instCity, setInstCity] = useState('São Paulo');
  const [instNeighborhood, setInstNeighborhood] = useState('');
  const [instAddress, setInstAddress] = useState('');
  const [instLat, setInstLat] = useState('');
  const [instLng, setInstLng] = useState('');
  const [instLocStatus, setInstLocStatus] = useState<LocationStatus>('PENDENTE');
  const [instDesc, setInstDesc] = useState('');
  const [instImageUrl, setInstImageUrl] = useState('');
  const [instLogoUrl, setInstLogoUrl] = useState('');
  const [instOrder, setInstOrder] = useState(1);
  const [instActive, setInstActive] = useState(true);
  const [seedingInstitutions, setSeedingInstitutions] = useState(false);
  const autoSeededRef = useRef(false);

  // Route form
  const [routeEditId, setRouteEditId] = useState<string | null>(null);
  const [routeKey, setRouteKey] = useState('');
  const [routeTitle, setRouteTitle] = useState('');
  const [routeDriverName, setRouteDriverName] = useState('');
  const [routeCity, setRouteCity] = useState<string>(ABC_CITIES[0]);
  const [routeDestination, setRouteDestination] = useState('');
  const [routeNeighborhoods, setRouteNeighborhoods] = useState('');
  const [routeInstId, setRouteInstId] = useState('');
  const [routeInstName, setRouteInstName] = useState('');
  const [routePeriod, setRoutePeriod] = useState<StudyPeriod>('Manhã');
  const [routeDep, setRouteDep] = useState('');
  const [routeRet, setRouteRet] = useState('');
  const [routeSeats, setRouteSeats] = useState(0);
  const [routeSeatStatus, setRouteSeatStatus] = useState<SeatStatus>('Sob consulta');
  const [routeNotes, setRouteNotes] = useState('');
  const [routeActive, setRouteActive] = useState(true);
  const [routeStops, setRouteStops] = useState<RouteStop[]>([]);
  const [seedingRoutes, setSeedingRoutes] = useState(false);
  const autoSeededRoutesRef = useRef(false);

  // Notice form
  const [noticeEditId, setNoticeEditId] = useState<string | null>(null);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<NoticeCategory>('Aviso');
  const [noticeRouteId, setNoticeRouteId] = useState('all');
  const [noticePublished, setNoticePublished] = useState(true);

  // Contact settings form
  const [cfgName, setCfgName] = useState(contactSettings.contactName);
  const [cfgWaNum, setCfgWaNum] = useState(contactSettings.whatsappNumber);
  const [cfgWaDisp, setCfgWaDisp] = useState(contactSettings.whatsappDisplay);
  const [cfgRegion, setCfgRegion] = useState(contactSettings.serviceRegion);
  const [cfgHours, setCfgHours] = useState(contactSettings.serviceHours);
  const [cfgEmail, setCfgEmail] = useState(contactSettings.email);
  const [cfgInsta, setCfgInsta] = useState(contactSettings.instagramUrl);

  // Admin invite form
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  useEffect(() => {
    setCfgName(contactSettings.contactName);
    setCfgWaNum(contactSettings.whatsappNumber);
    setCfgWaDisp(contactSettings.whatsappDisplay);
    setCfgRegion(contactSettings.serviceRegion);
    setCfgHours(contactSettings.serviceHours);
    setCfgEmail(contactSettings.email);
    setCfgInsta(contactSettings.instagramUrl);
  }, [contactSettings]);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    const u1 = subscribeAllStudentsAdmin(setStudents);
    const u2 = subscribeAllInstitutionsAdmin((items) => {
      setInstitutions(items);
      if (items.length === 0 && !autoSeededRef.current) {
        autoSeededRef.current = true;
        void seedDefaultInstitutions(INITIAL_INSTITUTIONS, false);
      }
    });
    const u3 = subscribeAllRoutesAdmin((items) => {
      setRoutes(items);
      if (items.length === 0 && !autoSeededRoutesRef.current) {
        autoSeededRoutesRef.current = true;
        void seedDefaultRoutes(INITIAL_ROUTES, false);
      }
    });
    const u4 = subscribeAllNoticesAdmin(setNotices);
    void adminListAccess().then(setAdminEmails).catch(() => {});
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [authReady, user, isAdmin]);

  const counts = useMemo(() => {
    return {
      pending: students.filter((s) => s.status === 'PENDENTE').length,
      active: students.filter((s) => s.status === 'ATIVO').length,
      routes: routes.filter((r) => r.active).length,
      institutions: institutions.filter((i) => i.active).length,
    };
  }, [students, routes, institutions]);

  const filteredStudents = useMemo(() => {
    if (statusFilter === 'ALL') return students;
    return students.filter((s) => s.status === statusFilter);
  }, [students, statusFilter]);

  const notifySuccess = (msg: string) => {
    setErrorMsg('');
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  if (!authReady || !adminChecked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F8FAFC] p-6">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#0B2239]/20 border-t-[#4CC417] rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm font-medium text-slate-600">Verificando permissões administrativas...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#F8FAFC] p-6">
        <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#0B2239] text-[#4CC417] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0B2239]">
            Painel Administrativo
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Ambiente protegido da ULTRATUR. Entre com uma conta Google autorizada para gerenciar solicitações, rotas, instituições e comunicados.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-5 py-3 text-sm font-bold text-white hover:bg-[#133353] transition-colors"
          >
            <span>Entrar com Google (Admin)</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#F8FAFC] p-6">
        <div className="max-w-md w-full rounded-2xl bg-white border border-red-200 p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#0B2239]">
            Acesso restrito a administradores
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            A conta <strong>{user.email}</strong> não possui permissão administrativa na ULTRATUR. Solicite a liberação ao administrador principal.
          </p>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[#0B2239] hover:bg-slate-50"
          >
            <LogOut className="w-4 h-4" />
            <span>Trocar conta</span>
          </button>
        </div>
      </div>
    );
  }

  const openStudentReview = (student: StudentProfile) => {
    setSelectedStudent(student);
    setStStatus(student.status === 'PENDENTE' ? 'ATIVO' : student.status);
    setStRouteId(student.assignedRouteId || student.routeInterestId || '');
    setStRouteTitle(student.assignedRouteTitle || student.routeInterestLabel || '');
    setStSchedule(student.assignedSchedule || '');
    setStBoardingPoint(student.boardingPoint || '');
    setStAdminNotes(student.adminNotes || '');
  };

  const handleSaveStudentReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      await adminUpdateStudent(selectedStudent.uid, {
        status: stStatus,
        assignedRouteId: stRouteId,
        assignedRouteTitle: stRouteTitle,
        assignedSchedule: stSchedule,
        boardingPoint: stBoardingPoint,
        adminNotes: stAdminNotes,
      });
      setSelectedStudent(null);
      notifySuccess(`Cadastro de ${selectedStudent.fullName} atualizado para ${stStatus}.`);
    } catch {
      setErrorMsg('Falha ao atualizar situação do aluno.');
    }
  };

  const resetInstitutionForm = () => {
    setInstEditId(null);
    setInstName('');
    setInstShort('');
    setInstSubtitle('');
    setInstCity('São Paulo');
    setInstNeighborhood('');
    setInstAddress('');
    setInstLat('');
    setInstLng('');
    setInstLocStatus('PENDENTE');
    setInstDesc('');
    setInstImageUrl('');
    setInstLogoUrl('');
    setInstOrder(institutions.length + 1);
    setInstActive(true);
  };

  const handleSaveInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (instName.trim().length < 2 || instShort.trim().length < 2) {
      setErrorMsg('Informe o nome e a sigla da instituição.');
      return;
    }
    const parsedLat = instLat.trim() !== '' ? Number(instLat.trim()) : null;
    const parsedLng = instLng.trim() !== '' ? Number(instLng.trim()) : null;
    try {
      await adminSaveInstitution(instEditId, {
        name: instName,
        shortName: instShort,
        subtitle: instSubtitle || instName,
        city: instCity,
        neighborhood: instNeighborhood,
        address: instAddress,
        latitude: Number.isFinite(parsedLat) ? parsedLat : null,
        longitude: Number.isFinite(parsedLng) ? parsedLng : null,
        locationStatus:
          instLocStatus === 'CONFIRMADA' && parsedLat !== null && parsedLng !== null
            ? 'CONFIRMADA'
            : 'PENDENTE',
        description: instDesc,
        imageUrl: instImageUrl,
        logoUrl: instLogoUrl,
        order: instOrder,
        active: instActive,
      });
      resetInstitutionForm();
      notifySuccess('Instituição salva com sucesso.');
    } catch {
      setErrorMsg('Erro ao salvar instituição.');
    }
  };

  const handleSyncDefaultInstitutions = async () => {
    setSeedingInstitutions(true);
    try {
      const count = await seedDefaultInstitutions(INITIAL_INSTITUTIONS, true);
      notifySuccess(`${count} instituições padrão sincronizadas no banco de dados.`);
    } catch {
      setErrorMsg('Erro ao sincronizar instituições padrão.');
    } finally {
      setSeedingInstitutions(false);
    }
  };

  const resetRouteForm = () => {
    setRouteEditId(null);
    setRouteKey('');
    setRouteTitle('');
    setRouteDriverName('');
    setRouteCity(ABC_CITIES[0]);
    setRouteDestination('');
    setRouteNeighborhoods('');
    setRouteInstId('');
    setRouteInstName('');
    setRoutePeriod('Manhã');
    setRouteDep('');
    setRouteRet('');
    setRouteSeats(0);
    setRouteSeatStatus('Sob consulta');
    setRouteNotes('');
    setRouteActive(true);
    setRouteStops([]);
  };

  const handleSyncDefaultRoutes = async () => {
    setSeedingRoutes(true);
    try {
      const count = await seedDefaultRoutes(INITIAL_ROUTES, true);
      notifySuccess(`${count} rotas independentes sincronizadas (Idenilton e Santo André).`);
    } catch {
      setErrorMsg('Erro ao sincronizar rotas padrão.');
    } finally {
      setSeedingRoutes(false);
    }
  };

  const handleMoveStop = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= routeStops.length) return;
    const updated = [...routeStops];
    const [moved] = updated.splice(idx, 1);
    updated.splice(target, 0, moved);
    setRouteStops(updated.map((st, i) => ({ ...st, order: i + 1 })));
  };

  const handleAddInstitutionStop = (instId: string) => {
    const found = institutions.find((i) => i.id === instId);
    if (!found) return;
    const nextOrder = routeStops.length + 1;
    const hasCoords =
      found.locationStatus === 'CONFIRMADA' &&
      typeof found.latitude === 'number' &&
      typeof found.longitude === 'number';
    setRouteStops([
      ...routeStops,
      {
        id: `stop-${found.id}-${Date.now()}`,
        order: nextOrder,
        label: found.name,
        institutionId: found.id,
        city: found.city,
        neighborhood: found.neighborhood || 'A confirmar',
        address: found.address || 'Endereço pendente de confirmação',
        latitude: hasCoords ? (found.latitude ?? null) : null,
        longitude: hasCoords ? (found.longitude ?? null) : null,
        locationStatus: hasCoords ? 'CONFIRMADA' : 'PENDENTE',
        stopStatus: hasCoords ? 'PARADA_SUGERIDA' : 'PENDENTE',
        notes: 'Adicionada via catálogo verificado — sujeita a confirmação na rota.',
      },
    ]);
  };

  const handleAddCustomPendingStop = () => {
    const nextOrder = routeStops.length + 1;
    setRouteStops([
      ...routeStops,
      {
        id: `stop-custom-${Date.now()}`,
        order: nextOrder,
        label: 'Nova parada / Ponto de embarque',
        city: routeCity,
        neighborhood: 'Bairro a confirmar',
        address: 'Endereço pendente de confirmação',
        latitude: null,
        longitude: null,
        locationStatus: 'PENDENTE',
        stopStatus: 'PENDENTE',
        notes: '',
      },
    ]);
  };

  const handleSaveRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (routeTitle.trim().length < 3 || routeInstName.trim().length < 2) {
      setErrorMsg('Informe o título da rota e a identificação das instituições atendidas.');
      return;
    }
    try {
      await adminSaveRoute(routeEditId, {
        title: routeTitle,
        routeKey: routeKey || routeEditId || '',
        driverName: routeDriverName || 'A confirmar',
        originCity: routeCity,
        destinationRegion: routeDestination,
        neighborhoods: routeNeighborhoods,
        institutionId: routeInstId || 'geral',
        institutionName: routeInstName,
        period: routePeriod,
        departureTime: routeDep,
        returnTime: routeRet,
        availableSeats: routeSeats,
        seatStatus: routeSeatStatus,
        notes: routeNotes,
        active: routeActive,
        stops: routeStops.map((s, idx) => ({ ...s, order: idx + 1 })),
      });
      resetRouteForm();
      notifySuccess('Rota salva com sucesso.');
    } catch {
      setErrorMsg('Erro ao salvar rota.');
    }
  };

  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (noticeTitle.trim().length < 3 || noticeBody.trim().length < 3) {
      setErrorMsg('Informe título e mensagem do comunicado.');
      return;
    }
    try {
      await adminSaveNotice(noticeEditId, {
        title: noticeTitle,
        body: noticeBody,
        category: noticeCategory,
        routeId: noticeRouteId,
        published: noticePublished,
      });
      setNoticeEditId(null);
      setNoticeTitle('');
      setNoticeBody('');
      notifySuccess('Comunicado salvo com sucesso.');
    } catch {
      setErrorMsg('Erro ao salvar comunicado.');
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cfgWaNum.replace(/\D/g, '');
    if (digits.length < 10) {
      setErrorMsg('Número de WhatsApp inválido. Use DDI+DDD+Número (ex.: 5511973711754).');
      return;
    }
    try {
      await adminSaveContactSettings({
        contactName: cfgName,
        whatsappNumber: digits,
        whatsappDisplay: cfgWaDisp,
        serviceRegion: cfgRegion,
        serviceHours: cfgHours,
        email: cfgEmail,
        instagramUrl: cfgInsta,
      });
      notifySuccess('Informações de contato atualizadas.');
    } catch {
      setErrorMsg('Erro ao salvar configurações de contato.');
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.includes('@') || newAdminName.trim().length < 2) {
      setErrorMsg('Informe um e-mail Google válido e o nome do administrador.');
      return;
    }
    try {
      await adminAddAccess(newAdminEmail, newAdminName);
      setNewAdminEmail('');
      setNewAdminName('');
      const updated = await adminListAccess();
      setAdminEmails(updated);
      notifySuccess('Administrador autorizado.');
    } catch {
      setErrorMsg('Erro ao adicionar administrador.');
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[80vh] pb-16">
      {/* Header */}
      <div className="bg-[#0B2239] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#4CC417]">
              Gestão Operacional · ULTRATUR
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
              Painel Administrativo
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">Conectado como {user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Solicitações Pendentes', value: counts.pending, accent: 'text-amber-400' },
            { label: 'Alunos Ativos', value: counts.active, accent: 'text-[#4CC417]' },
            { label: 'Rotas Ativas', value: counts.routes, accent: 'text-white' },
            { label: 'Instituições Ativas', value: counts.institutions, accent: 'text-white' },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-xl bg-white/5 border border-white/10 p-4">
              <p className="text-xs text-slate-300">{kpi.label}</p>
              <p className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${kpi.accent}`}>
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 py-2 overflow-x-auto">
            {[
              { id: 'alunos' as AdminTab, label: 'Solicitações e Alunos', icon: Users },
              { id: 'instituicoes' as AdminTab, label: 'Instituições', icon: GraduationCap },
              { id: 'rotas' as AdminTab, label: 'Rotas e Horários', icon: Bus },
              { id: 'avisos' as AdminTab, label: 'Comunicados', icon: Bell },
              { id: 'config' as AdminTab, label: 'Contato e Acessos', icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selected ? 'bg-white text-[#0B2239]' : 'text-slate-200 hover:bg-white/10'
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {feedback && (
          <div className="rounded-xl bg-[#4CC417]/15 border border-[#4CC417]/40 px-4 py-3 text-sm font-semibold text-[#0B2239] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#2C8E08]" />
            <span>{feedback}</span>
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* TAB 1: SOLICITAÇÕES & ALUNOS */}
        {activeTab === 'alunos' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
                {(['PENDENTE', 'ATIVO', 'REJEITADO', 'ALL'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      statusFilter === st
                        ? 'bg-[#0B2239] text-white'
                        : 'text-slate-600 hover:text-[#0B2239]'
                    }`}
                  >
                    {st === 'ALL' ? 'Todos' : st}
                  </button>
                ))}
              </div>
            </div>

            {filteredStudents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredStudents.map((st) => {
                  const waHref = buildWhatsAppUrl(
                    { ...contactSettings, whatsappNumber: st.phone.replace(/\D/g, '') },
                    `Olá ${st.fullName}! Aqui é da ULTRATUR Transporte Universitário sobre sua solicitação de vaga.`,
                  );
                  return (
                    <div key={st.uid} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display font-bold text-lg text-[#0B2239]">
                              {st.fullName}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {st.email} · {st.phone}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                              st.status === 'ATIVO'
                                ? 'bg-[#4CC417]/15 text-[#2C8E08]'
                                : st.status === 'PENDENTE'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {st.status}
                          </span>
                        </div>

                        <div className="mt-3 text-xs sm:text-sm text-slate-700 space-y-1">
                          <p>
                            <strong>Embarque:</strong> {st.boardingCity} — {st.boardingNeighborhood}
                          </p>
                          <p>
                            <strong>Instituição:</strong> {st.institutionInterest} ({st.studyPeriod})
                          </p>
                          {st.routeInterestLabel && (
                            <p>
                              <strong>Rota pretendida:</strong> {st.routeInterestLabel}
                            </p>
                          )}
                          {st.assignedRouteTitle && (
                            <p className="text-[#2C8E08] font-medium">
                              <strong>Atribuído:</strong> {st.assignedRouteTitle} ({st.assignedSchedule || 'Horário a confirmar'})
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => openStudentReview(st)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2239] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#133353]"
                          >
                            <UserCheck className="w-3.5 h-3.5 text-[#4CC417]" />
                            <span>Analisar / Aprovar</span>
                          </button>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4CC417] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#3EB010]"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp Aluno</span>
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() => void adminDeleteStudent(st.uid)}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
                          title="Excluir registro"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                Nenhum aluno encontrado para o filtro selecionado.
              </div>
            )}

            {/* Approval / Review Modal */}
            {selectedStudent && (
              <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
                <form
                  onSubmit={handleSaveStudentReview}
                  className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0B2239]">
                        Gerenciar Aluno: {selectedStudent.fullName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {selectedStudent.boardingCity} · {selectedStudent.institutionInterest}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(null)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B2239] mb-1">Situação cadastral</label>
                    <select
                      value={stStatus}
                      onChange={(e) => setStStatus(e.target.value as StudentStatus)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option value="PENDENTE">PENDENTE</option>
                      <option value="ATIVO">ATIVO (Aprovado)</option>
                      <option value="REJEITADO">REJEITADO</option>
                    </select>
                  </div>

                  {routes.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-[#0B2239] mb-1">Vincular rota cadastrada</label>
                      <select
                        value={stRouteId}
                        onChange={(e) => {
                          setStRouteId(e.target.value);
                          const found = routes.find((r) => r.id === e.target.value);
                          if (found) setStRouteTitle(found.title);
                        }}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                      >
                        <option value="">Selecionar rota...</option>
                        {routes.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.title} ({r.originCity})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#0B2239] mb-1">Nome da rota exibido ao aluno</label>
                    <input
                      type="text"
                      maxLength={140}
                      value={stRouteTitle}
                      onChange={(e) => setStRouteTitle(e.target.value)}
                      placeholder="Ex.: Santo André → Campus"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#0B2239] mb-1">Horário de embarque</label>
                      <input
                        type="text"
                        maxLength={120}
                        value={stSchedule}
                        onChange={(e) => setStSchedule(e.target.value)}
                        placeholder="Ex.: 17h40"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B2239] mb-1">Ponto de embarque</label>
                      <input
                        type="text"
                        maxLength={200}
                        value={stBoardingPoint}
                        onChange={(e) => setStBoardingPoint(e.target.value)}
                        placeholder="Ex.: Av. Portugal, altura 450"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B2239] mb-1">Observações ao aluno</label>
                    <textarea
                      rows={3}
                      maxLength={400}
                      value={stAdminNotes}
                      onChange={(e) => setStAdminNotes(e.target.value)}
                      placeholder="Orientações sobre embarque ou motivo da análise..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(null)}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#4CC417] px-5 py-2 text-sm font-bold text-white hover:bg-[#3EB010]"
                    >
                      Salvar decisão
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INSTITUIÇÕES */}
        {activeTab === 'instituicoes' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#0B2239]">
                  Catálogo Oficial de Instituições
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  As 6 instituições obrigatórias (ESPM, Belas Artes, ABCD, Poliedro, ETAPA e São Camilo) ficam disponíveis automaticamente e podem ser editadas abaixo.
                </p>
              </div>
              <button
                type="button"
                disabled={seedingInstitutions}
                onClick={() => void handleSyncDefaultInstitutions()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#0B2239]/20 bg-[#0B2239]/5 hover:bg-[#0B2239] hover:text-white px-4 py-2 text-xs font-bold text-[#0B2239] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${seedingInstitutions ? 'animate-spin' : ''}`} />
                <span>Cadastrar / Restaurar 6 padrão</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSaveInstitution} className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                <h3 className="font-display text-lg font-bold text-[#0B2239]">
                  {instEditId ? 'Editar Instituição' : 'Cadastrar Instituição'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Sigla *</label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={instShort}
                      onChange={(e) => setInstShort(e.target.value)}
                      placeholder="Ex.: ESPM"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Cidade *</label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={instCity}
                      onChange={(e) => setInstCity(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Nome completo *</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={instName}
                    onChange={(e) => setInstName(e.target.value)}
                    placeholder="Ex.: Escola Superior de Propaganda e Marketing"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Identificação no cartão (Subtítulo)</label>
                  <input
                    type="text"
                    maxLength={160}
                    value={instSubtitle}
                    onChange={(e) => setInstSubtitle(e.target.value)}
                    placeholder="Ex.: Faculdade de Belas Artes"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Frase curta / Descrição</label>
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={instDesc}
                    onChange={(e) => setInstDesc(e.target.value)}
                    placeholder="Ex.: Tradição e excelência em comunicação."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">URL da fachada (/assets/... ou https://)</label>
                    <input
                      type="text"
                      maxLength={500}
                      value={instImageUrl}
                      onChange={(e) => setInstImageUrl(e.target.value)}
                      placeholder="/assets/institutions/espm-fachada.jpg"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">URL do logotipo (/assets/... ou https://)</label>
                    <input
                      type="text"
                      maxLength={500}
                      value={instLogoUrl}
                      onChange={(e) => setInstLogoUrl(e.target.value)}
                      placeholder="/assets/institutions/espm-logo.png"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Bairro</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={instNeighborhood}
                      onChange={(e) => setInstNeighborhood(e.target.value)}
                      placeholder="Ex.: Vila Mariana"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Status da localização</label>
                    <select
                      value={instLocStatus}
                      onChange={(e) => setInstLocStatus(e.target.value as LocationStatus)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option value="CONFIRMADA">Localização confirmada</option>
                      <option value="PENDENTE">Informação pendente</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Endereço completo</label>
                  <input
                    type="text"
                    maxLength={200}
                    value={instAddress}
                    onChange={(e) => setInstAddress(e.target.value)}
                    placeholder="Rua/Av., número, bairro, cidade - UF"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Latitude (WGS-84)</label>
                    <input
                      type="number"
                      step="0.000001"
                      value={instLat}
                      onChange={(e) => setInstLat(e.target.value)}
                      placeholder="-23.587000"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Longitude (WGS-84)</label>
                    <input
                      type="number"
                      step="0.000001"
                      value={instLng}
                      onChange={(e) => setInstLng(e.target.value)}
                      placeholder="-46.644400"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={instActive}
                      onChange={(e) => setInstActive(e.target.checked)}
                      className="rounded"
                    />
                    <span>Visível no site</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">Ordem:</span>
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={instOrder}
                      onChange={(e) => setInstOrder(Number(e.target.value))}
                      className="w-20 rounded-xl border border-slate-300 px-2.5 py-1.5 text-sm tabular-nums"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4CC417] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#3EB010]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{instEditId ? 'Atualizar' : 'Adicionar'}</span>
                  </button>
                  {instEditId && (
                    <button
                      type="button"
                      onClick={resetInstitutionForm}
                      className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {institutions.map((inst) => (
                  <div key={inst.id} className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {inst.imageUrl ? (
                        <img
                          src={inst.imageUrl}
                          alt={inst.shortName}
                          referrerPolicy="no-referrer"
                          className="w-16 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-12 rounded-xl bg-[#0B2239]/10 text-[#0B2239] flex items-center justify-center shrink-0">
                          <GraduationCap className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-display font-bold text-base text-[#0B2239] truncate">
                          {inst.shortName} — {inst.subtitle || inst.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {inst.neighborhood ? `${inst.neighborhood} · ` : ''}{inst.city} ·{' '}
                          {inst.locationStatus === 'CONFIRMADA' ? 'Localização confirmada' : 'Localização pendente'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setInstEditId(inst.id);
                          setInstName(inst.name);
                          setInstShort(inst.shortName);
                          setInstSubtitle(inst.subtitle || inst.name);
                          setInstCity(inst.city);
                          setInstNeighborhood(inst.neighborhood || '');
                          setInstAddress(inst.address);
                          setInstLat(
                            typeof inst.latitude === 'number' ? String(inst.latitude) : '',
                          );
                          setInstLng(
                            typeof inst.longitude === 'number' ? String(inst.longitude) : '',
                          );
                          setInstLocStatus(inst.locationStatus || 'PENDENTE');
                          setInstDesc(inst.description);
                          setInstImageUrl(inst.imageUrl || '');
                          setInstLogoUrl(inst.logoUrl || '');
                          setInstOrder(inst.order);
                          setInstActive(inst.active);
                        }}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void adminDeleteInstitution(inst.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {institutions.length === 0 && (
                  <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                    Sincronizando as 6 instituições padrão...
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ROTAS E HORÁRIOS */}
        {activeTab === 'rotas' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#0B2239]">
                  Matriz Operacional de Rotas Independentes
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Mantenha a <strong>Rota Idenilton (São Bernardo / Vila Mariana)</strong> separada da <strong>Rota Santo André</strong>. Confirme ou reorganize paradas abaixo.
                </p>
              </div>
              <button
                type="button"
                disabled={seedingRoutes}
                onClick={() => void handleSyncDefaultRoutes()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#0B2239]/20 bg-[#0B2239]/5 hover:bg-[#0B2239] hover:text-white px-4 py-2 text-xs font-bold text-[#0B2239] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${seedingRoutes ? 'animate-spin' : ''}`} />
                <span>Cadastrar / Restaurar rotas padrão</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSaveRoute} className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                <h3 className="font-display text-lg font-bold text-[#0B2239]">
                  {routeEditId ? 'Editar Rota e Paradas' : 'Cadastrar Rota'}
                </h3>
                <div>
                  <label className="block text-xs font-semibold mb-1">Título da rota *</label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={routeTitle}
                    onChange={(e) => setRouteTitle(e.target.value)}
                    placeholder="Ex.: ROTA IDENILTON — SÃO BERNARDO / VILA MARIANA"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Motorista responsável</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={routeDriverName}
                      onChange={(e) => setRouteDriverName(e.target.value)}
                      placeholder="Ex.: Idenilton ou A confirmar"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Região de destino</label>
                    <input
                      type="text"
                      maxLength={120}
                      value={routeDestination}
                      onChange={(e) => setRouteDestination(e.target.value)}
                      placeholder="Ex.: Vila Mariana — São Paulo"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Cidade de origem *</label>
                    <select
                      value={routeCity}
                      onChange={(e) => setRouteCity(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      {ABC_CITIES.slice(0, 5).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Período *</label>
                    <select
                      value={routePeriod}
                      onChange={(e) => setRoutePeriod(e.target.value as StudyPeriod)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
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
                  <label className="block text-xs font-semibold mb-1">Instituição / Escopo exibido *</label>
                  {institutions.length > 0 && (
                    <select
                      value={routeInstId}
                      onChange={(e) => {
                        setRouteInstId(e.target.value);
                        const found = institutions.find((i) => i.id === e.target.value);
                        if (found) setRouteInstName(found.shortName);
                      }}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white mb-2"
                    >
                      <option value="">Selecionar instituição principal (opcional)...</option>
                      {institutions.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.shortName} — {i.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={routeInstName}
                    onChange={(e) => setRouteInstName(e.target.value)}
                    placeholder="Ex.: Vila Mariana (paradas sugeridas)"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Bairros / Corredores de embarque</label>
                  <input
                    type="text"
                    maxLength={250}
                    value={routeNeighborhoods}
                    onChange={(e) => setRouteNeighborhoods(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                {/* Ordered Stops Sequencer */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0B2239]">
                      Sequência de Paradas ({routeStops.length})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) handleAddInstitutionStop(e.target.value);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold"
                      >
                        <option value="">+ Incluir instituição...</option>
                        {institutions.map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.shortName} ({i.neighborhood || i.city})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleAddCustomPendingStop}
                        className="rounded-lg bg-[#0B2239] text-white px-2.5 py-1 text-[11px] font-semibold"
                      >
                        + Ponto pendente
                      </button>
                    </div>
                  </div>

                  {routeStops.length > 0 ? (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {routeStops.map((stop, idx) => (
                        <div
                          key={stop.id}
                          className="rounded-xl bg-white border border-slate-200 p-3 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#0B2239]">
                              Parada {idx + 1}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleMoveStop(idx, -1)}
                                disabled={idx === 0}
                                className="p-1 text-slate-500 hover:text-[#0B2239] disabled:opacity-30"
                                title="Mover para cima"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveStop(idx, 1)}
                                disabled={idx === routeStops.length - 1}
                                className="p-1 text-slate-500 hover:text-[#0B2239] disabled:opacity-30"
                                title="Mover para baixo"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setRouteStops(
                                    routeStops
                                      .filter((_, sIdx) => sIdx !== idx)
                                      .map((s, newIdx) => ({ ...s, order: newIdx + 1 })),
                                  )
                                }
                                className="p-1 text-slate-400 hover:text-red-600"
                                title="Remover parada"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <input
                            type="text"
                            value={stop.label}
                            onChange={(e) => {
                              const next = [...routeStops];
                              next[idx] = { ...stop, label: e.target.value };
                              setRouteStops(next);
                            }}
                            placeholder="Nome da parada / escola"
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                          />

                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={stop.stopStatus}
                              onChange={(e) => {
                                const next = [...routeStops];
                                next[idx] = {
                                  ...stop,
                                  stopStatus: e.target.value as StopStatus,
                                };
                                setRouteStops(next);
                              }}
                              className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] bg-white"
                            >
                              <option value="PARADA_CONFIRMADA">Parada confirmada</option>
                              <option value="PARADA_SUGERIDA">Parada sugerida</option>
                              <option value="PENDENTE">Informação pendente</option>
                            </select>
                            <select
                              value={stop.locationStatus}
                              onChange={(e) => {
                                const next = [...routeStops];
                                next[idx] = {
                                  ...stop,
                                  locationStatus: e.target.value as LocationStatus,
                                };
                                setRouteStops(next);
                              }}
                              className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] bg-white"
                            >
                              <option value="CONFIRMADA">Localização confirmada</option>
                              <option value="PENDENTE">Coordenadas pendentes</option>
                            </select>
                          </div>

                          <input
                            type="text"
                            value={stop.address}
                            onChange={(e) => {
                              const next = [...routeStops];
                              next[idx] = { ...stop, address: e.target.value };
                              setRouteStops(next);
                            }}
                            placeholder="Endereço da parada"
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      Nenhuma parada ordenada adicionada ainda. Selecione uma instituição ou adicione um ponto.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Horário de ida</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={routeDep}
                      onChange={(e) => setRouteDep(e.target.value)}
                      placeholder="Opcional"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Horário de volta</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={routeRet}
                      onChange={(e) => setRouteRet(e.target.value)}
                      placeholder="Opcional"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Situação das vagas</label>
                    <select
                      value={routeSeatStatus}
                      onChange={(e) => setRouteSeatStatus(e.target.value as SeatStatus)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      {SEAT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Vagas numéricas</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={routeSeats}
                      onChange={(e) => setRouteSeats(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={routeActive}
                    onChange={(e) => setRouteActive(e.target.checked)}
                  />
                  <span>Rota publicada no site e app</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4CC417] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#3EB010]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{routeEditId ? 'Atualizar rota' : 'Cadastrar rota'}</span>
                  </button>
                  {routeEditId && (
                    <button
                      type="button"
                      onClick={resetRouteForm}
                      className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-6 space-y-3">
                {routes.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-display font-bold text-base text-[#0B2239] truncate">{r.title}</p>
                      <p className="text-xs text-slate-500">
                        Motorista: {r.driverName || 'A confirmar'} · {r.originCity}
                        {r.destinationRegion ? ` → ${r.destinationRegion}` : ''} · {r.stops?.length || 0} parada(s) · {r.active ? 'Ativa' : 'Oculta'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setRouteEditId(r.id);
                          setRouteKey(r.routeKey || r.id);
                          setRouteTitle(r.title);
                          setRouteDriverName(r.driverName || '');
                          setRouteCity(r.originCity);
                          setRouteDestination(r.destinationRegion || '');
                          setRouteNeighborhoods(r.neighborhoods);
                          setRouteInstId(r.institutionId);
                          setRouteInstName(r.institutionName);
                          setRoutePeriod(r.period);
                          setRouteDep(r.departureTime);
                          setRouteRet(r.returnTime);
                          setRouteSeats(r.availableSeats);
                          setRouteSeatStatus(r.seatStatus);
                          setRouteNotes(r.notes);
                          setRouteActive(r.active);
                          setRouteStops(r.stops ? [...r.stops].sort((a, b) => a.order - b.order) : []);
                        }}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void adminDeleteRoute(r.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {routes.length === 0 && (
                  <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                    Sincronizando rotas padrão...
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: COMUNICADOS */}
        {activeTab === 'avisos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSaveNotice} className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B2239]">
                {noticeEditId ? 'Editar Comunicado' : 'Novo Comunicado aos Alunos'}
              </h2>
              <div>
                <label className="block text-xs font-semibold mb-1">Título *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Categoria</label>
                  <select
                    value={noticeCategory}
                    onChange={(e) => setNoticeCategory(e.target.value as NoticeCategory)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {NOTICE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Destinatário</label>
                  <select
                    value={noticeRouteId}
                    onChange={(e) => setNoticeRouteId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="all">Todos os alunos ativos</option>
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Mensagem *</label>
                <textarea
                  rows={4}
                  required
                  maxLength={1000}
                  value={noticeBody}
                  onChange={(e) => setNoticeBody(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={noticePublished}
                  onChange={(e) => setNoticePublished(e.target.checked)}
                />
                <span>Publicado para alunos ativos</span>
              </label>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#4CC417] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#3EB010]"
              >
                {noticeEditId ? 'Atualizar comunicado' : 'Publicar comunicado'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {notices.map((n) => (
                <div key={n.id} className="rounded-2xl bg-white border border-slate-200 p-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-[#2C8E08]">
                      {n.category} · {n.published ? 'Publicado' : 'Rascunho'}
                    </p>
                    <p className="font-display font-bold text-base text-[#0B2239]">{n.title}</p>
                    <p className="mt-1 text-xs text-slate-600">{n.body}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setNoticeEditId(n.id);
                        setNoticeTitle(n.title);
                        setNoticeBody(n.body);
                        setNoticeCategory(n.category);
                        setNoticeRouteId(n.routeId);
                        setNoticePublished(n.published);
                      }}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => void adminDeleteNotice(n.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {notices.length === 0 && (
                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                  Nenhum comunicado cadastrado ainda.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: CONTATO & ACESSOS */}
        {activeTab === 'config' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSaveContact} className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B2239]">
                Informações Oficiais de Contato
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Responsável principal *</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={cfgName}
                    onChange={(e) => setCfgName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Telefone exibido *</label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    value={cfgWaDisp}
                    onChange={(e) => setCfgWaDisp(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">WhatsApp (somente dígitos com DDI 55) *</label>
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={cfgWaNum}
                  onChange={(e) => setCfgWaNum(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Região de atuação *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={cfgRegion}
                  onChange={(e) => setCfgRegion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Horário de atendimento</label>
                <input
                  type="text"
                  maxLength={120}
                  value={cfgHours}
                  onChange={(e) => setCfgHours(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">E-mail institucional</label>
                  <input
                    type="email"
                    maxLength={120}
                    value={cfgEmail}
                    onChange={(e) => setCfgEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">URL do Instagram</label>
                  <input
                    type="url"
                    maxLength={200}
                    value={cfgInsta}
                    onChange={(e) => setCfgInsta(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0B2239] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#133353]"
              >
                Salvar informações de contato
              </button>
            </form>

            <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B2239]">
                  Administradores Autorizados
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Libere o acesso ao painel administrativo para outros membros da equipe (como a conta Google do Idenilton).
                </p>
              </div>

              <form onSubmit={handleAddAdmin} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="Nome"
                  className="sm:col-span-4 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  required
                  maxLength={120}
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="E-mail Google"
                  className="sm:col-span-5 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-3 rounded-xl bg-[#4CC417] px-3 py-2 text-xs font-bold text-white hover:bg-[#3EB010]"
                >
                  Autorizar
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="rounded-xl bg-slate-50 px-4 py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#0B2239]">Administrador Principal</p>
                    <p className="text-slate-600">{BOOTSTRAP_ADMIN_EMAIL}</p>
                  </div>
                  <span className="font-semibold text-[#2C8E08]">Padrão</span>
                </div>

                {adminEmails.map((adm) => (
                  <div key={adm.id} className="rounded-xl bg-slate-50 px-4 py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#0B2239]">{adm.name}</p>
                      <p className="text-slate-600">{adm.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminRemoveAccess(adm.id);
                        setAdminEmails(await adminListAccess());
                      }}
                      className="text-red-600 font-semibold hover:underline"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
