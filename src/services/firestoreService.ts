import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  type AdminAccess,
  type ContactSettings,
  DEFAULT_CONTACT_SETTINGS,
  type Institution,
  type Notice,
  type RouteStop,
  type StudentProfile,
  type TransportRoute,
  VALIDATION_LIMITS,
} from '../types';

function clampString(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function sanitizeCoord(val: number | null | undefined, min: number, max: number): number | null {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return Number(n.toFixed(6));
}

function sanitizeRouteStops(stops: RouteStop[] | undefined): RouteStop[] {
  if (!Array.isArray(stops)) return [];
  return stops.slice(0, VALIDATION_LIMITS.ROUTE.maxStops).map((st, idx) => ({
    id: clampString(st.id || `stop-${idx + 1}`, 80) || `stop-${idx + 1}`,
    order: Math.max(1, Math.min(100, Math.round(Number(st.order) || idx + 1))),
    label: clampString(st.label, 140),
    institutionId: clampString(st.institutionId, 80),
    city: clampString(st.city, 80),
    neighborhood: clampString(st.neighborhood, 100),
    address: clampString(st.address, 200),
    latitude: sanitizeCoord(st.latitude, -90, 90),
    longitude: sanitizeCoord(st.longitude, -180, 180),
    locationStatus: st.locationStatus === 'CONFIRMADA' ? 'CONFIRMADA' : 'PENDENTE',
    stopStatus:
      st.stopStatus === 'PARADA_CONFIRMADA' || st.stopStatus === 'PARADA_SUGERIDA'
        ? st.stopStatus
        : 'PENDENTE',
    notes: clampString(st.notes, 300),
  }));
}

export function buildWhatsAppUrl(
  settings: ContactSettings,
  message: string,
): string {
  const digits = (settings.whatsappNumber || DEFAULT_CONTACT_SETTINGS.whatsappNumber).replace(/\D/g, '');
  const normalized = digits.startsWith('55') ? digits : `55${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildPreRegistrationWhatsAppMessage(
  profile: Pick<
    StudentProfile,
    'fullName' | 'phone' | 'boardingCity' | 'boardingNeighborhood' | 'institutionInterest' | 'routeInterestLabel' | 'studyPeriod' | 'notes' | 'status'
  >,
  contactName: string,
): string {
  const lines = [
    `Olá ${contactName}! Realizei meu pré-cadastro na plataforma da *ULTRATUR* e gostaria de verificar a disponibilidade de vaga:`,
    '',
    `*Nome:* ${profile.fullName}`,
    `*Telefone:* ${profile.phone}`,
    `*Cidade de embarque:* ${profile.boardingCity}`,
    `*Bairro/Região:* ${profile.boardingNeighborhood}`,
    `*Instituição de interesse:* ${profile.institutionInterest}`,
    `*Período:* ${profile.studyPeriod}`,
  ];
  if (profile.routeInterestLabel) {
    lines.push(`*Rota de interesse:* ${profile.routeInterestLabel}`);
  }
  if (profile.notes) {
    lines.push(`*Observações:* ${profile.notes}`);
  }
  lines.push(`*Situação no sistema:* ${profile.status}`);
  lines.push('');
  lines.push('Aguardo seu retorno sobre disponibilidade e condições.');
  return lines.join('\n');
}

export function subscribePublicInstitutions(
  onData: (items: Institution[]) => void,
  onErr?: (err: unknown) => void,
): Unsubscribe {
  const path = 'institutions';
  const q = query(
    collection(db, path),
    where('active', '==', true),
    limit(100),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: Institution[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Institution, 'id'>),
      }));
      list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      onData(list);
    },
    (error) => {
      if (onErr) onErr(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeAllInstitutionsAdmin(
  onData: (items: Institution[]) => void,
  onErr?: (err: unknown) => void,
): Unsubscribe {
  const path = 'institutions';
  const q = query(collection(db, path), orderBy('order', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Institution, 'id'>) })));
    },
    (error) => {
      if (onErr) onErr(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribePublicRoutes(
  onData: (items: TransportRoute[]) => void,
  onErr?: (err: unknown) => void,
): Unsubscribe {
  const path = 'routes';
  const q = query(
    collection(db, path),
    where('active', '==', true),
    limit(100),
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TransportRoute, 'id'>) })));
    },
    (error) => {
      if (onErr) onErr(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeAllRoutesAdmin(
  onData: (items: TransportRoute[]) => void,
  onErr?: (err: unknown) => void,
): Unsubscribe {
  const path = 'routes';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TransportRoute, 'id'>) })));
    },
    (error) => {
      if (onErr) onErr(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeContactSettings(
  onData: (settings: ContactSettings) => void,
): Unsubscribe {
  const path = 'settings/contact';
  return onSnapshot(
    doc(db, 'settings', 'contact'),
    (snap) => {
      if (snap.exists()) {
        onData({ ...DEFAULT_CONTACT_SETTINGS, ...(snap.data() as Partial<ContactSettings>) });
      } else {
        onData(DEFAULT_CONTACT_SETTINGS);
      }
    },
    (error) => {
      console.warn('Falha ao ler configurações de contato:', error);
      onData(DEFAULT_CONTACT_SETTINGS);
    },
  );
}

export function subscribeStudentProfile(
  uid: string,
  onData: (profile: StudentProfile | null) => void,
  onErr?: (err: unknown) => void,
): Unsubscribe {
  const path = `students/${uid}`;
  return onSnapshot(
    doc(db, 'students', uid),
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as StudentProfile);
      } else {
        onData(null);
      }
    },
    (error) => {
      if (onErr) onErr(error);
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export function subscribeActiveStudentNotices(
  onData: (notices: Notice[]) => void,
  onErr?: (err: unknown) => void,
): Unsubscribe {
  const path = 'notices';
  const q = query(
    collection(db, path),
    where('published', '==', true),
    limit(50),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Notice, 'id'>) }));
      list.sort((a, b) => {
        const ta = a.createdAt && 'toMillis' in a.createdAt ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt && 'toMillis' in b.createdAt ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
      onData(list);
    },
    (error) => {
      if (onErr) onErr(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeAllNoticesAdmin(
  onData: (notices: Notice[]) => void,
  onErr?: (err: unknown) => void,
): Unsubscribe {
  const path = 'notices';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Notice, 'id'>) }));
      list.sort((a, b) => {
        const ta = a.createdAt && 'toMillis' in a.createdAt ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt && 'toMillis' in b.createdAt ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
      onData(list);
    },
    (error) => {
      if (onErr) onErr(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeAllStudentsAdmin(
  onData: (students: StudentProfile[]) => void,
  onErr?: (err: unknown) => void,
): Unsubscribe {
  const path = 'students';
  const q = query(collection(db, path), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as StudentProfile);
      list.sort((a, b) => {
        const ta = a.createdAt && 'toMillis' in a.createdAt ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt && 'toMillis' in b.createdAt ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
      onData(list);
    },
    (error) => {
      if (onErr) onErr(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function checkIsAdminEmail(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  if (email.toLowerCase() === 'gabrielsommerfeld.eleven@gmail.com') return true;
  try {
    const snap = await getDoc(doc(db, 'adminAccess', email.toLowerCase()));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function createStudentPreRegistration(
  uid: string,
  email: string,
  data: {
    fullName: string;
    phone: string;
    boardingCity: string;
    boardingNeighborhood: string;
    institutionId: string;
    institutionInterest: string;
    routeInterestId: string;
    routeInterestLabel: string;
    studyPeriod: StudentProfile['studyPeriod'];
    notes: string;
  },
): Promise<void> {
  const path = `students/${uid}`;
  const L = VALIDATION_LIMITS.STUDENT;
  try {
    await setDoc(doc(db, 'students', uid), {
      uid,
      email: clampString(email, L.emailMax),
      fullName: clampString(data.fullName, L.fullNameMax),
      phone: clampString(data.phone, L.phoneMax),
      boardingCity: clampString(data.boardingCity, L.boardingCityMax),
      boardingNeighborhood: clampString(data.boardingNeighborhood, L.boardingNeighborhoodMax),
      institutionId: clampString(data.institutionId, 128),
      institutionInterest: clampString(data.institutionInterest, L.institutionInterestMax),
      routeInterestId: clampString(data.routeInterestId, 128),
      routeInterestLabel: clampString(data.routeInterestLabel, L.routeInterestLabelMax),
      studyPeriod: data.studyPeriod,
      notes: clampString(data.notes, L.notesMax),
      status: 'PENDENTE',
      assignedRouteId: '',
      assignedRouteTitle: '',
      assignedSchedule: '',
      boardingPoint: '',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStudentOwnProfile(
  uid: string,
  data: {
    fullName: string;
    phone: string;
    boardingCity: string;
    boardingNeighborhood: string;
    institutionId: string;
    institutionInterest: string;
    routeInterestId: string;
    routeInterestLabel: string;
    studyPeriod: StudentProfile['studyPeriod'];
    notes: string;
  },
): Promise<void> {
  const path = `students/${uid}`;
  const L = VALIDATION_LIMITS.STUDENT;
  try {
    await updateDoc(doc(db, 'students', uid), {
      fullName: clampString(data.fullName, L.fullNameMax),
      phone: clampString(data.phone, L.phoneMax),
      boardingCity: clampString(data.boardingCity, L.boardingCityMax),
      boardingNeighborhood: clampString(data.boardingNeighborhood, L.boardingNeighborhoodMax),
      institutionId: clampString(data.institutionId, 128),
      institutionInterest: clampString(data.institutionInterest, L.institutionInterestMax),
      routeInterestId: clampString(data.routeInterestId, 128),
      routeInterestLabel: clampString(data.routeInterestLabel, L.routeInterestLabelMax),
      studyPeriod: data.studyPeriod,
      notes: clampString(data.notes, L.notesMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateStudent(
  uid: string,
  updates: {
    status: StudentProfile['status'];
    assignedRouteId: string;
    assignedRouteTitle: string;
    assignedSchedule: string;
    boardingPoint: string;
    adminNotes: string;
  },
): Promise<void> {
  const path = `students/${uid}`;
  const L = VALIDATION_LIMITS.STUDENT;
  try {
    await updateDoc(doc(db, 'students', uid), {
      status: updates.status,
      assignedRouteId: clampString(updates.assignedRouteId, 128),
      assignedRouteTitle: clampString(updates.assignedRouteTitle, L.assignedRouteTitleMax),
      assignedSchedule: clampString(updates.assignedSchedule, L.assignedScheduleMax),
      boardingPoint: clampString(updates.boardingPoint, L.boardingPointMax),
      adminNotes: clampString(updates.adminNotes, L.adminNotesMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteStudent(uid: string): Promise<void> {
  const path = `students/${uid}`;
  try {
    await deleteDoc(doc(db, 'students', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function sanitizeAssetOrHttpsUrl(val: string | undefined, max: number): string {
  const trimmed = (val ?? '').trim().slice(0, max);
  if (!trimmed) return '';
  if (/^\/assets\/[a-zA-Z0-9_./-]+$/.test(trimmed)) return trimmed;
  if (/^https:\/\/[^\s]+$/.test(trimmed)) return trimmed;
  return '';
}

export async function adminSaveInstitution(
  id: string | null,
  data: Omit<Institution, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const L = VALIDATION_LIMITS.INSTITUTION;
  const lat = sanitizeCoord(data.latitude, -90, 90);
  const lng = sanitizeCoord(data.longitude, -180, 180);
  const locStatus =
    data.locationStatus === 'CONFIRMADA' && lat !== null && lng !== null
      ? 'CONFIRMADA'
      : 'PENDENTE';

  const payload = {
    name: clampString(data.name, L.nameMax),
    shortName: clampString(data.shortName, L.shortNameMax),
    subtitle: clampString(data.subtitle, L.subtitleMax),
    city: clampString(data.city, L.cityMax),
    neighborhood: clampString(data.neighborhood, L.neighborhoodMax),
    address: clampString(data.address, L.addressMax),
    latitude: lat,
    longitude: lng,
    locationStatus: locStatus,
    description: clampString(data.description, L.descriptionMax),
    imageUrl: sanitizeAssetOrHttpsUrl(data.imageUrl, L.urlMax),
    logoUrl: sanitizeAssetOrHttpsUrl(data.logoUrl, L.urlMax),
    active: Boolean(data.active),
    order: Math.max(0, Math.min(1000, Math.round(Number(data.order) || 0))),
  };

  if (id) {
    const path = `institutions/${id}`;
    try {
      await updateDoc(doc(db, 'institutions', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = 'institutions';
    try {
      await addDoc(collection(db, 'institutions'), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function seedDefaultInstitutions(
  items: Institution[],
  overwriteExisting = false,
): Promise<number> {
  const L = VALIDATION_LIMITS.INSTITUTION;
  let written = 0;
  for (const inst of items) {
    const path = `institutions/${inst.id}`;
    const ref = doc(db, 'institutions', inst.id);
    const lat = sanitizeCoord(inst.latitude, -90, 90);
    const lng = sanitizeCoord(inst.longitude, -180, 180);
    const locStatus =
      inst.locationStatus === 'CONFIRMADA' && lat !== null && lng !== null
        ? 'CONFIRMADA'
        : 'PENDENTE';
    const payload = {
      name: clampString(inst.name, L.nameMax),
      shortName: clampString(inst.shortName, L.shortNameMax),
      subtitle: clampString(inst.subtitle, L.subtitleMax),
      city: clampString(inst.city, L.cityMax),
      neighborhood: clampString(inst.neighborhood, L.neighborhoodMax),
      address: clampString(inst.address, L.addressMax),
      latitude: lat,
      longitude: lng,
      locationStatus: locStatus,
      description: clampString(inst.description, L.descriptionMax),
      imageUrl: sanitizeAssetOrHttpsUrl(inst.imageUrl, L.urlMax),
      logoUrl: sanitizeAssetOrHttpsUrl(inst.logoUrl, L.urlMax),
      active: Boolean(inst.active),
      order: Math.max(0, Math.min(1000, Math.round(Number(inst.order) || 0))),
    };
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        written += 1;
      } else if (overwriteExisting) {
        await updateDoc(ref, {
          ...payload,
          updatedAt: serverTimestamp(),
        });
        written += 1;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
  return written;
}

export async function adminDeleteInstitution(id: string): Promise<void> {
  const path = `institutions/${id}`;
  try {
    await deleteDoc(doc(db, 'institutions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveRoute(
  id: string | null,
  data: Omit<TransportRoute, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const L = VALIDATION_LIMITS.ROUTE;
  const payload = {
    title: clampString(data.title, L.titleMax),
    routeKey: clampString(data.routeKey, L.routeKeyMax),
    driverName: clampString(data.driverName, L.driverNameMax),
    originCity: clampString(data.originCity, L.originCityMax),
    destinationRegion: clampString(data.destinationRegion, L.destinationRegionMax),
    neighborhoods: clampString(data.neighborhoods, L.neighborhoodsMax),
    institutionId: clampString(data.institutionId || 'geral', 128),
    institutionName: clampString(data.institutionName, L.institutionNameMax),
    period: data.period,
    departureTime: clampString(data.departureTime, L.departureTimeMax),
    returnTime: clampString(data.returnTime, L.returnTimeMax),
    availableSeats: Math.max(0, Math.min(L.maxSeats, Math.round(Number(data.availableSeats) || 0))),
    seatStatus: data.seatStatus,
    active: Boolean(data.active),
    notes: clampString(data.notes, L.notesMax),
    stops: sanitizeRouteStops(data.stops),
  };

  if (id) {
    const path = `routes/${id}`;
    try {
      await updateDoc(doc(db, 'routes', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = 'routes';
    try {
      await addDoc(collection(db, 'routes'), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function seedDefaultRoutes(
  items: TransportRoute[],
  overwriteExisting = false,
): Promise<number> {
  const L = VALIDATION_LIMITS.ROUTE;
  let written = 0;
  for (const r of items) {
    const path = `routes/${r.id}`;
    const ref = doc(db, 'routes', r.id);
    const payload = {
      title: clampString(r.title, L.titleMax),
      routeKey: clampString(r.routeKey || r.id, L.routeKeyMax),
      driverName: clampString(r.driverName, L.driverNameMax),
      originCity: clampString(r.originCity, L.originCityMax),
      destinationRegion: clampString(r.destinationRegion, L.destinationRegionMax),
      neighborhoods: clampString(r.neighborhoods, L.neighborhoodsMax),
      institutionId: clampString(r.institutionId || 'geral', 128),
      institutionName: clampString(r.institutionName, L.institutionNameMax),
      period: r.period,
      departureTime: clampString(r.departureTime, L.departureTimeMax),
      returnTime: clampString(r.returnTime, L.returnTimeMax),
      availableSeats: Math.max(0, Math.min(L.maxSeats, Math.round(Number(r.availableSeats) || 0))),
      seatStatus: r.seatStatus,
      active: Boolean(r.active),
      notes: clampString(r.notes, L.notesMax),
      stops: sanitizeRouteStops(r.stops),
    };
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        written += 1;
      } else if (overwriteExisting) {
        await updateDoc(ref, {
          ...payload,
          updatedAt: serverTimestamp(),
        });
        written += 1;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
  return written;
}

export async function adminDeleteRoute(id: string): Promise<void> {
  const path = `routes/${id}`;
  try {
    await deleteDoc(doc(db, 'routes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveNotice(
  id: string | null,
  data: Omit<Notice, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const L = VALIDATION_LIMITS.NOTICE;
  const payload = {
    title: clampString(data.title, L.titleMax),
    body: clampString(data.body, L.bodyMax),
    category: data.category,
    routeId: clampString(data.routeId || 'all', 128),
    published: Boolean(data.published),
  };

  if (id) {
    const path = `notices/${id}`;
    try {
      await updateDoc(doc(db, 'notices', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = 'notices';
    try {
      await addDoc(collection(db, 'notices'), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function adminDeleteNotice(id: string): Promise<void> {
  const path = `notices/${id}`;
  try {
    await deleteDoc(doc(db, 'notices', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveContactSettings(data: ContactSettings): Promise<void> {
  const path = 'settings/contact';
  const L = VALIDATION_LIMITS.CONTACT;
  const digits = data.whatsappNumber.replace(/\D/g, '').slice(0, L.whatsappNumberMax);
  try {
    await setDoc(doc(db, 'settings', 'contact'), {
      contactName: clampString(data.contactName, L.contactNameMax),
      whatsappNumber: digits,
      whatsappDisplay: clampString(data.whatsappDisplay, L.whatsappDisplayMax),
      serviceRegion: clampString(data.serviceRegion, L.serviceRegionMax),
      serviceHours: clampString(data.serviceHours, L.serviceHoursMax),
      instagramUrl: clampString(data.instagramUrl, L.instagramUrlMax),
      email: clampString(data.email, L.emailMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminListAccess(): Promise<AdminAccess[]> {
  const path = 'adminAccess';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AdminAccess, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminAddAccess(email: string, name: string): Promise<void> {
  const normalized = email.trim().toLowerCase().slice(0, 120);
  const path = `adminAccess/${normalized}`;
  try {
    await setDoc(doc(db, 'adminAccess', normalized), {
      email: normalized,
      name: clampString(name, 80),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminRemoveAccess(emailKey: string): Promise<void> {
  const path = `adminAccess/${emailKey}`;
  try {
    await deleteDoc(doc(db, 'adminAccess', emailKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
