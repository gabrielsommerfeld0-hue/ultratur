// Payload-First Security Test Specification for ULTRATUR Firestore Rules
// Verifies all "Dirty Dozen" adversarial payloads must be rejected with PERMISSION_DENIED.

export interface SecurityTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Self-Approval on Create',
    collectionPath: 'students/student_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    payload: { uid: 'student_1', status: 'ATIVO' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Identity Spoofing on Create',
    collectionPath: 'students/student_2',
    operation: 'create',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    payload: { uid: 'student_2', status: 'PENDENTE' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Status Escalation on Update',
    collectionPath: 'students/student_1',
    operation: 'update',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    payload: { status: 'ATIVO' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Operational Assignment Tampering',
    collectionPath: 'students/student_1',
    operation: 'update',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    payload: { boardingPoint: 'Ponto Fraudado', assignedRouteId: 'route_99' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Field Injection',
    collectionPath: 'students/student_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    payload: { uid: 'student_1', status: 'PENDENTE', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unverified Email Write',
    collectionPath: 'students/student_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: false },
    payload: { uid: 'student_1', status: 'PENDENTE' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'PII Scraping via List',
    collectionPath: 'students',
    operation: 'list',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Cross-Student PII Get',
    collectionPath: 'students/student_2',
    operation: 'get',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Pending Student Reading Notices',
    collectionPath: 'notices',
    operation: 'list',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Non-Admin Creating Route',
    collectionPath: 'routes/route_1',
    operation: 'create',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    payload: { title: 'Rota Falsa' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Non-Admin Modifying Contact Info',
    collectionPath: 'settings/contact',
    operation: 'update',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    payload: { whatsappNumber: '5511999999999' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Resource Exhaustion / ID Poisoning',
    collectionPath: 'students/' + 'x'.repeat(200),
    operation: 'create',
    auth: { uid: 'student_1', email: 'aluno@teste.com', email_verified: true },
    payload: { fullName: 'a'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
];
