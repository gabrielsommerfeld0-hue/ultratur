import { Timestamp } from 'firebase/firestore';

export type AppPage = 'inicio' | 'rotas' | 'instituicoes' | 'sobre' | 'contato' | 'aluno' | 'admin';

export type StudentStatus = 'PENDENTE' | 'ATIVO' | 'REJEITADO';
export type StudyPeriod = 'Manhã' | 'Tarde' | 'Noite' | 'Integral';
export type SeatStatus = 'Disponível' | 'Últimas vagas' | 'Lista de espera' | 'Sob consulta';
export type NoticeCategory = 'Aviso' | 'Embarque' | 'Horário' | 'Urgente';
export type LocationStatus = 'CONFIRMADA' | 'PENDENTE';
export type StopStatus = 'PARADA_CONFIRMADA' | 'PARADA_SUGERIDA' | 'PENDENTE';

export const ABC_CITIES = [
  'Santo André',
  'São Bernardo do Campo',
  'São Caetano do Sul',
  'Diadema',
  'Mauá',
  'Outra cidade da região',
] as const;

export const STUDY_PERIODS: StudyPeriod[] = ['Manhã', 'Tarde', 'Noite', 'Integral'];
export const SEAT_STATUSES: SeatStatus[] = ['Disponível', 'Últimas vagas', 'Lista de espera', 'Sob consulta'];
export const NOTICE_CATEGORIES: NoticeCategory[] = ['Aviso', 'Embarque', 'Horário', 'Urgente'];

export const BOOTSTRAP_ADMIN_EMAIL = 'gabrielsommerfeld.eleven@gmail.com';

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  contactName: 'Idenilton',
  whatsappNumber: '5511973711754',
  whatsappDisplay: '(11) 97371-1754',
  serviceRegion: 'ABC Paulista e região',
  serviceHours: 'Segunda a sexta, horário comercial',
  instagramUrl: '',
  email: '',
};

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  WHATSAPP_REGEX: /^[0-9]+$/,
  STUDENT: {
    fullNameMin: 2,
    fullNameMax: 120,
    emailMax: 120,
    phoneMin: 8,
    phoneMax: 30,
    boardingCityMin: 2,
    boardingCityMax: 80,
    boardingNeighborhoodMin: 2,
    boardingNeighborhoodMax: 120,
    institutionInterestMin: 2,
    institutionInterestMax: 140,
    routeInterestLabelMax: 160,
    notesMax: 500,
    assignedRouteTitleMax: 140,
    assignedScheduleMax: 120,
    boardingPointMax: 200,
    adminNotesMax: 400,
  },
  INSTITUTION: {
    nameMin: 2,
    nameMax: 120,
    shortNameMin: 2,
    shortNameMax: 40,
    subtitleMax: 160,
    cityMin: 2,
    cityMax: 80,
    neighborhoodMax: 100,
    addressMax: 200,
    descriptionMax: 400,
    urlMax: 500,
  },
  ROUTE: {
    titleMin: 3,
    titleMax: 140,
    routeKeyMax: 64,
    driverNameMax: 80,
    originCityMin: 2,
    originCityMax: 80,
    destinationRegionMax: 120,
    neighborhoodsMax: 250,
    institutionNameMin: 2,
    institutionNameMax: 120,
    departureTimeMax: 40,
    returnTimeMax: 40,
    notesMax: 400,
    maxSeats: 100,
    maxStops: 20,
  },
  NOTICE: {
    titleMin: 3,
    titleMax: 120,
    bodyMin: 3,
    bodyMax: 1000,
  },
  CONTACT: {
    contactNameMin: 2,
    contactNameMax: 80,
    whatsappNumberMin: 10,
    whatsappNumberMax: 20,
    whatsappDisplayMin: 8,
    whatsappDisplayMax: 30,
    serviceRegionMin: 2,
    serviceRegionMax: 120,
    serviceHoursMax: 120,
    instagramUrlMax: 200,
    emailMax: 120,
  },
} as const;

export interface StudentProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  boardingCity: string;
  boardingNeighborhood: string;
  institutionId: string;
  institutionInterest: string;
  routeInterestId: string;
  routeInterestLabel: string;
  studyPeriod: StudyPeriod;
  notes: string;
  status: StudentStatus;
  assignedRouteId: string;
  assignedRouteTitle: string;
  assignedSchedule: string;
  boardingPoint: string;
  adminNotes: string;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  subtitle?: string;
  city: string;
  neighborhood?: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  locationStatus?: LocationStatus;
  description: string;
  imageUrl?: string;
  logoUrl?: string;
  active: boolean;
  order: number;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface RouteStop {
  id: string;
  order: number;
  label: string;
  institutionId?: string;
  city: string;
  neighborhood: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  locationStatus: LocationStatus;
  stopStatus: StopStatus;
  notes?: string;
}

export const INITIAL_INSTITUTIONS: Institution[] = [
  {
    id: 'espm',
    name: 'Escola Superior de Propaganda e Marketing',
    shortName: 'ESPM',
    subtitle: 'Escola Superior de Propaganda e Marketing',
    city: 'São Paulo',
    neighborhood: 'Vila Mariana',
    address: 'Rua Joaquim Távora, 1240 — Vila Mariana, São Paulo - SP (CEP 04015-013)',
    latitude: -23.587,
    longitude: -46.6444,
    locationStatus: 'CONFIRMADA',
    description: 'Tradição e excelência em comunicação.',
    imageUrl: '/assets/institutions/espm-fachada.jpg',
    logoUrl: '/assets/institutions/espm-logo.png',
    active: true,
    order: 1,
  },
  {
    id: 'belas-artes',
    name: 'Faculdade de Belas Artes',
    shortName: 'BELAS ARTES',
    subtitle: 'Faculdade de Belas Artes',
    city: 'São Paulo',
    neighborhood: 'Vila Mariana',
    address: 'Rua Dr. Álvaro Alvim, 90 — Vila Mariana, São Paulo - SP (CEP 04018-010)',
    latitude: -23.58932,
    longitude: -46.64034,
    locationStatus: 'CONFIRMADA',
    description: 'Arte, criatividade e inovação.',
    imageUrl: '/assets/institutions/belas-artes-fachada.jpg',
    logoUrl: '/assets/institutions/belas-artes-logo.png',
    active: true,
    order: 2,
  },
  {
    id: 'abcd-universidades',
    name: 'Consórcio das Universidades do ABC',
    shortName: 'ABCD Universidades',
    subtitle: 'Consórcio das Universidades do ABC',
    city: 'ABC Paulista',
    neighborhood: 'A confirmar',
    address: '',
    latitude: null,
    longitude: null,
    locationStatus: 'PENDENTE',
    description: 'Educação de qualidade na sua região.',
    imageUrl: '/assets/institutions/abcd-fachada.jpg',
    logoUrl: '/assets/institutions/abcd-logo.png',
    active: true,
    order: 3,
  },
  {
    id: 'poliedro',
    name: 'Poliedro Sistema de Ensino',
    shortName: 'Poliedro',
    subtitle: 'Sistema de Ensino',
    city: 'São Paulo',
    neighborhood: 'Vila Mariana',
    address: 'Rua Madre Cabrini, 38 — Vila Mariana, São Paulo - SP (CEP 04020-001)',
    latitude: -23.59007,
    longitude: -46.63662,
    locationStatus: 'CONFIRMADA',
    description: 'Ensino completo para o seu futuro.',
    imageUrl: '/assets/institutions/poliedro-fachada.jpg',
    logoUrl: '/assets/institutions/poliedro-logo.png',
    active: true,
    order: 4,
  },
  {
    id: 'etapa',
    name: 'ETAPA Educacional',
    shortName: 'ETAPA',
    subtitle: 'ETAPA Educacional',
    city: 'São Paulo',
    neighborhood: 'Vila Mariana',
    address: 'Rua Vergueiro, 1951 — Vila Mariana, São Paulo - SP (CEP 04101-000)',
    latitude: -23.5828,
    longitude: -46.6385,
    locationStatus: 'CONFIRMADA',
    description: 'Conhecimento que prepara.',
    imageUrl: '/assets/institutions/etapa-fachada.jpg',
    logoUrl: '/assets/institutions/etapa-logo.png',
    active: true,
    order: 5,
  },
  {
    id: 'sao-camilo',
    name: 'Centro Educacional São Camilo',
    shortName: 'São Camilo',
    subtitle: 'Centro Educacional São Camilo',
    city: 'São Paulo',
    neighborhood: 'Ipiranga',
    address: 'Av. Nazaré, 1501 — Ipiranga, São Paulo - SP (CEP 04263-200)',
    latitude: -23.59736,
    longitude: -46.60919,
    locationStatus: 'CONFIRMADA',
    description: 'Formação integral com valores.',
    imageUrl: '/assets/institutions/sao-camilo-fachada.jpg',
    logoUrl: '/assets/institutions/sao-camilo-logo.png',
    active: true,
    order: 6,
  },
];

export interface TransportRoute {
  id: string;
  title: string;
  routeKey?: string;
  driverName?: string;
  originCity: string;
  destinationRegion?: string;
  neighborhoods: string;
  institutionId: string;
  institutionName: string;
  period: StudyPeriod;
  departureTime: string;
  returnTime: string;
  availableSeats: number;
  seatStatus: SeatStatus;
  active: boolean;
  notes: string;
  stops?: RouteStop[];
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export const INITIAL_ROUTES: TransportRoute[] = [
  {
    id: 'rota-idenilton-sbc-vm',
    routeKey: 'rota-idenilton-sbc-vm',
    title: 'ROTA IDENILTON — SÃO BERNARDO / VILA MARIANA',
    driverName: 'Idenilton',
    originCity: 'São Bernardo do Campo',
    destinationRegion: 'Vila Mariana — São Paulo',
    neighborhoods: 'Ponto inicial em São Bernardo do Campo (a confirmar) → Corredor Vila Mariana',
    institutionId: 'espm',
    institutionName: 'Vila Mariana (paradas sugeridas no corredor)',
    period: 'Manhã',
    departureTime: '',
    returnTime: '',
    availableSeats: 0,
    seatStatus: 'Sob consulta',
    active: true,
    notes: 'Percurso do motorista Idenilton entre São Bernardo do Campo e a Vila Mariana. Ponto inicial em SBC e paradas intermediárias seguem em validação.',
    stops: [
      {
        id: 'idenilton-origem-sbc',
        order: 1,
        label: 'Ponto inicial — São Bernardo do Campo',
        city: 'São Bernardo do Campo',
        neighborhood: 'Bairro / local de saída a confirmar',
        address: 'Ponto inicial em São Bernardo do Campo pendente de confirmação',
        latitude: null,
        longitude: null,
        locationStatus: 'PENDENTE',
        stopStatus: 'PENDENTE',
        notes: 'Aguardando confirmação oficial do endereço/escola de saída em São Bernardo do Campo.',
      },
      {
        id: 'idenilton-stop-sao-camilo',
        order: 2,
        label: 'Centro Educacional São Camilo',
        institutionId: 'sao-camilo',
        city: 'São Paulo',
        neighborhood: 'Ipiranga',
        address: 'Av. Nazaré, 1501 — Ipiranga, São Paulo - SP (CEP 04263-200)',
        latitude: -23.59736,
        longitude: -46.60919,
        locationStatus: 'CONFIRMADA',
        stopStatus: 'PARADA_SUGERIDA',
        notes: 'Localização confirmada no corredor Ipiranga rumo à Vila Mariana. Parada sugerida sujeita a validação.',
      },
      {
        id: 'idenilton-stop-poliedro',
        order: 3,
        label: 'Poliedro Sistema de Ensino',
        institutionId: 'poliedro',
        city: 'São Paulo',
        neighborhood: 'Vila Mariana',
        address: 'Rua Madre Cabrini, 38 — Vila Mariana, São Paulo - SP (CEP 04020-001)',
        latitude: -23.59007,
        longitude: -46.63662,
        locationStatus: 'CONFIRMADA',
        stopStatus: 'PARADA_SUGERIDA',
        notes: 'Localização confirmada na Vila Mariana. Possível parada intermediária ou final.',
      },
      {
        id: 'idenilton-stop-belas-artes',
        order: 4,
        label: 'Faculdade de Belas Artes',
        institutionId: 'belas-artes',
        city: 'São Paulo',
        neighborhood: 'Vila Mariana',
        address: 'Rua Dr. Álvaro Alvim, 90 — Vila Mariana, São Paulo - SP (CEP 04018-010)',
        latitude: -23.58932,
        longitude: -46.64034,
        locationStatus: 'CONFIRMADA',
        stopStatus: 'PARADA_SUGERIDA',
        notes: 'Localização confirmada na Vila Mariana. Possível parada intermediária ou final.',
      },
      {
        id: 'idenilton-stop-espm',
        order: 5,
        label: 'ESPM — Escola Superior de Propaganda e Marketing',
        institutionId: 'espm',
        city: 'São Paulo',
        neighborhood: 'Vila Mariana',
        address: 'Rua Joaquim Távora, 1240 — Vila Mariana, São Paulo - SP (CEP 04015-013)',
        latitude: -23.587,
        longitude: -46.6444,
        locationStatus: 'CONFIRMADA',
        stopStatus: 'PARADA_SUGERIDA',
        notes: 'Localização confirmada na Vila Mariana. Possível parada intermediária ou final.',
      },
      {
        id: 'idenilton-stop-etapa',
        order: 6,
        label: 'ETAPA Educacional',
        institutionId: 'etapa',
        city: 'São Paulo',
        neighborhood: 'Vila Mariana',
        address: 'Rua Vergueiro, 1951 — Vila Mariana, São Paulo - SP (CEP 04101-000)',
        latitude: -23.5828,
        longitude: -46.6385,
        locationStatus: 'CONFIRMADA',
        stopStatus: 'PARADA_SUGERIDA',
        notes: 'Localização confirmada na Vila Mariana. Possível parada intermediária ou final.',
      },
    ],
  },
  {
    id: 'rota-santo-andre',
    routeKey: 'rota-santo-andre',
    title: 'ROTA SANTO ANDRÉ',
    driverName: 'A confirmar',
    originCity: 'Santo André',
    destinationRegion: 'Destinos sob confirmação operacional',
    neighborhoods: 'Pontos de embarque em Santo André (a confirmar)',
    institutionId: 'geral',
    institutionName: 'Instituições atendidas a confirmar',
    period: 'Manhã',
    departureTime: '',
    returnTime: '',
    availableSeats: 0,
    seatStatus: 'Sob consulta',
    active: true,
    notes: 'Rota independente de Santo André, separada da Rota Idenilton. Origem, instituições atendidas, destino e motorista aguardam confirmação.',
    stops: [
      {
        id: 'sa-origem-pendente',
        order: 1,
        label: 'Ponto de origem — Santo André',
        city: 'Santo André',
        neighborhood: 'Bairro / corredor a confirmar',
        address: 'Ponto de embarque em Santo André pendente de confirmação',
        latitude: null,
        longitude: null,
        locationStatus: 'PENDENTE',
        stopStatus: 'PENDENTE',
        notes: 'Origem independente em Santo André aguardando validação operacional.',
      },
      {
        id: 'sa-destino-pendente',
        order: 2,
        label: 'Instituições e destino — A confirmar',
        city: 'A confirmar',
        neighborhood: 'A confirmar',
        address: 'Nenhuma instituição atribuída sem confirmação',
        latitude: null,
        longitude: null,
        locationStatus: 'PENDENTE',
        stopStatus: 'PENDENTE',
        notes: 'Não mistura instituições da Rota Idenilton; aguardando cadastro de paradas confirmadas.',
      },
    ],
  },
];

export interface Notice {
  id: string;
  title: string;
  body: string;
  category: NoticeCategory;
  routeId: string;
  published: boolean;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface ContactSettings {
  contactName: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  serviceRegion: string;
  serviceHours: string;
  instagramUrl: string;
  email: string;
  updatedAt?: Timestamp | Date;
}

export interface AdminAccess {
  id: string;
  email: string;
  name: string;
  createdAt?: Timestamp | Date;
}

export const GENERATED_IMAGES = {
  heroStudentsVan: '/src/assets/images/hero_students_van_1797970399282.jpg',
  heroFleetVan: '/src/assets/images/hero_fleet_van_1797970398594.jpg',
  bannerVanHighway: '/src/assets/images/banner_van_highway_1797970398972.jpg',
  heroInstitutionsStudents: '/src/assets/images/hero_institutions_students_1797970399598.jpg',
} as const;
