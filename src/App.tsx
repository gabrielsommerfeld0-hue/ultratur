import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from './firebase';
import {
  checkIsAdminEmail,
  subscribeContactSettings,
  subscribePublicInstitutions,
  subscribePublicRoutes,
} from './services/firestoreService';
import {
  type AppPage,
  type ContactSettings,
  DEFAULT_CONTACT_SETTINGS,
  INITIAL_INSTITUTIONS,
  INITIAL_ROUTES,
  type Institution,
  type TransportRoute,
} from './types';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { RoutesPage } from './components/RoutesPage';
import { InstitutionsPage } from './components/InstitutionsPage';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { StudentAppPage } from './components/StudentAppPage';
import { AdminPanelPage } from './components/AdminPanelPage';

const VALID_PAGES: AppPage[] = [
  'inicio',
  'rotas',
  'instituicoes',
  'sobre',
  'contato',
  'aluno',
  'admin',
];

function parseHash(): { page: AppPage; institutionId: string | null } {
  if (typeof window === 'undefined') return { page: 'inicio', institutionId: null };
  const raw = window.location.hash.replace('#', '');
  const [pagePart, subPart] = raw.split('/');
  const candidate = (pagePart || '').toLowerCase() as AppPage;
  const page = VALID_PAGES.includes(candidate) ? candidate : 'inicio';
  const institutionId = page === 'instituicoes' && subPart ? subPart : null;
  return { page, institutionId };
}

export default function App() {
  const initialRoute = parseHash();
  const [currentPage, setCurrentPage] = useState<AppPage>(initialRoute.page);
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string | null>(
    initialRoute.institutionId,
  );
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);

  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [contactSettings, setContactSettings] = useState<ContactSettings>(
    DEFAULT_CONTACT_SETTINGS,
  );
  const [selectedCityFilter, setSelectedCityFilter] = useState('');
  const [studentPrefill, setStudentPrefill] = useState<{
    city?: string;
    institutionId?: string;
    institutionName?: string;
    routeId?: string;
    routeLabel?: string;
  } | null>(null);

  const isOnline = useOnlineStatus();

  // Always show the 6 registered institutions & 2 independent routes immediately, live-synced once Firestore has records
  const displayedInstitutions = useMemo(
    () => (institutions.length > 0 ? institutions : INITIAL_INSTITUTIONS),
    [institutions],
  );
  const displayedRoutes = useMemo(
    () => (routes.length > 0 ? routes : INITIAL_ROUTES),
    [routes],
  );

  // Sync URL hash with navigation
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setCurrentPage(parsed.page);
      setSelectedInstitutionId(parsed.institutionId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (page: AppPage) => {
    setCurrentPage(page);
    setSelectedInstitutionId(null);
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenInstitution = (id: string | null) => {
    setCurrentPage('instituicoes');
    setSelectedInstitutionId(id);
    const targetHash = id ? `instituicoes/${id}` : 'instituicoes';
    if (window.location.hash !== `#${targetHash}`) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setAdminChecked(false);
        void checkIsAdminEmail(firebaseUser.email).then((allowed) => {
          setIsAdmin(allowed);
          setAdminChecked(true);
        });
      } else {
        setIsAdmin(false);
        setAdminChecked(true);
      }
    });
    return unsub;
  }, []);

  // Public Firestore catalogs & contact settings
  useEffect(() => {
    const unsubInst = subscribePublicInstitutions(
      setInstitutions,
      (err) => console.warn('Erro ao carregar instituições:', err),
    );
    const unsubRoutes = subscribePublicRoutes(
      setRoutes,
      (err) => console.warn('Erro ao carregar rotas:', err),
    );
    const unsubContact = subscribeContactSettings(setContactSettings);
    return () => {
      unsubInst();
      unsubRoutes();
      unsubContact();
    };
  }, []);

  const handleRequestPreRegistration = (prefill?: {
    city?: string;
    institutionId?: string;
    institutionName?: string;
    routeId?: string;
    routeLabel?: string;
  }) => {
    setStudentPrefill(prefill ?? null);
    navigate('aluno');
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-[#0B2239]">
        <Navbar
          currentPage={currentPage}
          onNavigate={navigate}
          contactSettings={contactSettings}
        />

        <main key={`${currentPage}-${selectedInstitutionId ?? 'list'}`} className="flex-1 animate-fade-slide">
          {currentPage === 'inicio' && (
            <HomePage
              institutions={displayedInstitutions}
              routes={displayedRoutes}
              contactSettings={contactSettings}
              onNavigate={navigate}
              onOpenInstitution={(id) => handleOpenInstitution(id)}
              onSelectCityFromMap={(city) => setSelectedCityFilter(city)}
              onRequestPreRegistration={handleRequestPreRegistration}
            />
          )}

          {currentPage === 'rotas' && (
            <RoutesPage
              routes={displayedRoutes}
              institutions={displayedInstitutions}
              contactSettings={contactSettings}
              initialCityFilter={selectedCityFilter}
              onNavigate={navigate}
              onRequestPreRegistration={handleRequestPreRegistration}
            />
          )}

          {currentPage === 'instituicoes' && (
            <InstitutionsPage
              institutions={displayedInstitutions}
              routes={displayedRoutes}
              contactSettings={contactSettings}
              selectedInstitutionId={selectedInstitutionId}
              onSelectInstitution={handleOpenInstitution}
              onNavigate={navigate}
              onRequestPreRegistration={handleRequestPreRegistration}
            />
          )}

          {currentPage === 'sobre' && (
            <AboutPage contactSettings={contactSettings} onNavigate={navigate} />
          )}

          {currentPage === 'contato' && (
            <ContactPage contactSettings={contactSettings} onNavigate={navigate} />
          )}

          {currentPage === 'aluno' && (
            <StudentAppPage
              user={user}
              authReady={authReady}
              institutions={displayedInstitutions}
              routes={displayedRoutes}
              contactSettings={contactSettings}
              prefill={studentPrefill}
              onClearPrefill={() => setStudentPrefill(null)}
            />
          )}

          {currentPage === 'admin' && (
            <AdminPanelPage
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              adminChecked={adminChecked}
              contactSettings={contactSettings}
            />
          )}
        </main>

        <Footer onNavigate={navigate} contactSettings={contactSettings} />

        {!isOnline && (
          <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
            <span>Modo offline — exibindo dados em cache</span>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
