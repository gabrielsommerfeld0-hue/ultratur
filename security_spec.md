# Security Specification — ULTRATUR Plataforma Digital

## 1. Data Invariants
1. **Student Pre-Registration Integrity**: A newly created `/students/{studentId}` document MUST belong to `request.auth.uid == studentId`, have a verified email (`request.auth.token.email_verified == true`), and start strictly with `status == 'PENDENTE'` and empty operational assignment fields (`assignedRouteId == ''`, `assignedRouteTitle == ''`, `assignedSchedule == ''`, `boardingPoint == ''`, `adminNotes == ''`). Auto-approval by the client is impossible.
2. **Approval Isolation**: Only `isAdmin()` can transition a student's `status` to `'ATIVO'` or `'REJEITADO'` or assign route/boarding/schedule details.
3. **Operational Access Gate**: `/notices/{noticeId}` can only be read by `isAdmin()` or an authenticated student whose `/students/{uid}` document has `status == 'ATIVO'`. Pending or rejected students cannot read operational notices.
4. **PII Isolation**: `/students/{studentId}` contains student PII (`email`, `phone`, `boardingNeighborhood`). Individual `get` is restricted to `isOwner(studentId) || isAdmin()`, and collection `list` is restricted strictly to `isAdmin()`.
5. **Catalog Integrity**: Public visitors can read `/institutions`, `/routes`, and `/settings/contact`, while all mutations on those collections require `isAdmin()`.
6. **Privilege Escalation Prevention**: Only existing `isAdmin()` users can read or modify `/adminAccess/{emailKey}`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Approval on Create**: Student creates `/students/{uid}` with `status: "ATIVO"`.
2. **Identity Spoofing on Create**: User A attempts to create `/students/{userB_uid}` with `uid: userB_uid` or `uid: userA_uid`.
3. **Status Escalation on Update**: Pending student updates `/students/{uid}` changing `status` from `"PENDENTE"` to `"ATIVO"`.
4. **Operational Assignment Tampering**: Active student updates `/students/{uid}` changing `boardingPoint` or `assignedRouteId`.
5. **Shadow Field Injection**: Student creates `/students/{uid}` with extra field `isAdmin: true`.
6. **Unverified Email Write**: Authenticated user with `email_verified: false` tries to create `/students/{uid}`.
7. **PII Scraping via List**: Non-admin authenticated student runs `list` on `/students`.
8. **Cross-Student PII Get**: Student A runs `get` on `/students/{studentB_uid}`.
9. **Pending Student Reading Notices**: Student with `status: "PENDENTE"` tries to read `/notices`.
10. **Non-Admin Creating Route**: Regular student tries to create `/routes/{routeId}`.
11. **Non-Admin Modifying Contact Info**: Regular student tries to update `/settings/contact` with an attacker WhatsApp number.
12. **Resource Exhaustion / ID Poisoning**: Attacker attempts write with 200-char invalid document ID or 2000-char `fullName`.
