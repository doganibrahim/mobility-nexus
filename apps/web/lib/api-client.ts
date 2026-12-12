import {
  Organisation,
  AccreditationStatus,
  SectorCode,
  OrganisationCapability,
  SectorAccreditationRecord,
} from '@mobility-nexus/types';
import { ERASMUS_COUNTRIES } from './countries';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

async function extractApiErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = await response.json();
      if (typeof body?.message === 'string' && body.message.trim()) return body.message;
      if (Array.isArray(body?.message) && body.message.length > 0) return body.message.join(', ');
      if (typeof body?.error === 'string' && body.error.trim()) return body.error;
    }
  } catch {}
  return `${fallback} (HTTP ${response.status})`;
}

export interface CreateOrgPayload {
  name: string;
  oid?: string;
  city?: string;
  countryCode?: string;
  accreditationStatus?: AccreditationStatus;
  erasmusPlan?: string;
  institutionNeed?: string;
  sectors?: SectorCode[];
  capabilities?: OrganisationCapability[];
  sectorAccreditations?: Partial<Record<SectorCode, SectorAccreditationRecord>>;
  userId?: string;
  userEmail?: string;
  userFullName?: string;
}

export interface CreateInvitePayload {
  email: string;
  role: 'ORG_ADMIN' | 'MEMBER' | 'VIEWER';
}

export interface RegisterHostPayload {
  id?: string;
  name: string;
  tradingName?: string;
  organisationType: string;
  countryCode: string;
  city: string;
  registeredAddress: string;
  operationalAddress?: string;
  address?: string;
  yearEstablished: number;
  oid: string;
  picNumber?: string;
  websiteUrl: string;
  generalEmail: string;
  telephone: string;
  primarySector: string;
  sectors?: string[];
  contactPerson: string;
  contactTitle: string;
  contactEmail: string;
  contactPhone?: string;
  consentPublicDisplay: boolean;
  maxLearnersPerTerm?: number;
  totalAnnualCapacity?: number;
  activities?: string[];
  languages?: string[];
  workingLanguages?: string[];
  userId?: string;
  userEmail?: string;
  userFullName?: string;
}

export interface InviteResponse {
  token: string;
  inviteUrl: string;
  email: string;
  role: string;
  expiresAt: string;
  isFallback?: boolean;
}

export const apiClient = {
  /**
   * Updates an existing organisation.
   */
  async updateOrganisation(
    orgId: string,
    payload: Partial<CreateOrgPayload>,
  ): Promise<{ data: Organisation; isFallback: boolean }> {
    const response = await fetch(`/api/organisations/${encodeURIComponent(orgId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response, 'Kurum profili güncellenemedi'));
    }
    const org: Organisation = await response.json();
    return { data: org, isFallback: false };
  },

  /**
   * Creates a new accredited/VET organisation.
   */
  async createOrganisation(
    payload: CreateOrgPayload,
  ): Promise<{ data: Organisation; isFallback: boolean }> {
    const response = await fetch('/api/organisations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response, 'Kurum kaydı oluşturulamadı'));
    }
    const createdOrg: Organisation = await response.json();
    return { data: createdOrg, isFallback: false };
  },

  /**
   * Creates a single-use tokenized invitation for a new team member.
   */
  async createInvitation(
    orgId: string,
    payload: CreateInvitePayload,
  ): Promise<InviteResponse> {
    const correlationId = `inv-${Date.now()}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(
        `${API_BASE_URL}/organisations/${encodeURIComponent(orgId)}/invitations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Correlation-Id': correlationId,
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        throw new Error(await extractApiErrorMessage(response, 'Ekip üyesi daveti oluşturulamadı'));
      }

      const result = await response.json();
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      return {
        token: result.token,
        inviteUrl: result.inviteUrl || `${origin}/invitations/accept?token=${result.token}`,
        email: result.email,
        role: result.role,
        expiresAt: result.expiresAt,
        isFallback: false,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  },

  /**
   * Fetches the organisation and role linked to a given user account.
   */
  async getUserOrganisation(
    userId: string,
  ): Promise<{ data: any | null }> {
    try {
      const response = await fetch(`/api/organisations/user/${encodeURIComponent(userId)}`, {
        signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(3000) : undefined,
      });
      if (response.ok) {
        const org = await response.json();
        return { data: org };
      }
    } catch {}

    return { data: null };
  },

  /**
   * Fetches the list of all EU & Erasmus+ program countries.
   */
  async getCountries(): Promise<Array<{ code: string; nameTr: string; nameEn: string; flagEmoji?: string }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/reference/countries`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) return data;
      }
    } catch {}

    return ERASMUS_COUNTRIES;
  },

  /**
   * Fetches the list of VET sectors.
   */
  async getSectors(): Promise<Array<{ code: string; nameTr: string; nameEn: string; iscedField?: string }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/reference/sectors`);
      if (!response.ok) throw new Error();
      return await response.json();
    } catch {
      return [
        { code: 'ict', nameTr: 'Bilişim ve Yazılım Teknolojileri', nameEn: 'Information & Communication Technology' },
        { code: 'automotive', nameTr: 'Otomotiv ve Raylı Sistemler', nameEn: 'Automotive & Rail Systems' },
        { code: 'electrical', nameTr: 'Elektrik, Elektronik ve Otomasyon', nameEn: 'Electrical, Electronics & Automation' },
        { code: 'machinery', nameTr: 'Makine, Mekatronik ve İmalat', nameEn: 'Machinery, Mechatronics & Manufacturing' },
        { code: 'health', nameTr: 'Sağlık Hizmetleri ve Biyoteknoloji', nameEn: 'Health Services & Biotechnology' },
        { code: 'tourism', nameTr: 'Turizm, Otelcilik ve Yiyecek-İçecek', nameEn: 'Tourism, Hospitality & Catering' },
        { code: 'logistics', nameTr: 'Ulaştırma, Lojistik ve Tedarik Zinciri', nameEn: 'Logistics, Transport & Supply Chain' },
        { code: 'green_energy', nameTr: 'Yenilenebilir Enerji ve Çevre Teknolojileri', nameEn: 'Renewable Energy & Green Tech' },
      ];
    }
  },

  /**
   * Registers or updates a Host Organisation (European enterprise / hosting provider).
   */
  async registerHost(
    payload: RegisterHostPayload,
  ): Promise<{ data: any; isFallback: boolean }> {
    const response = await fetch('/api/hosts/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response, 'Ev sahibi kurum kaydı tamamlanamadı'));
    }

    const host = await response.json();
    return { data: host, isFallback: false };
  },

  /**
   * Checks if user has a registered host organisation.
   */
  async getUserHostOrganisation(
    userId: string,
  ): Promise<{ data: any | null }> {
    try {
      const response = await fetch(`/api/hosts/user/${encodeURIComponent(userId)}`, {
        signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(3000) : undefined,
      });
      if (response.ok) {
        const host = await response.json();
        return { data: host };
      }
    } catch {}

    return { data: null };
  },

  /**
   * Updates host organisation portfolio and Erasmus+ experience metrics (Tier 2).
   */
  async updateHostPortfolio(
    hostId: string,
    payload: any,
  ): Promise<{ data: any; isFallback: boolean }> {
    let lastError = 'Ev sahibi portföyü güncellenemedi';

    try {
      // 1. Try internal Next.js API route first
      const response = await fetch(`/api/hosts/${encodeURIComponent(hostId)}/portfolio`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const host = await response.json();
        return { data: host, isFallback: false };
      }
      lastError = await extractApiErrorMessage(response, lastError);
    } catch (err: any) {
      lastError = err?.message || lastError;
    }

    // 2. Try external API URL if configured
    const response = await fetch(`${API_BASE_URL}/hosts/${encodeURIComponent(hostId)}/portfolio`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response, lastError));
    }
    const host = await response.json();
    return { data: host, isFallback: false };
  },

  /**
   * Submits official legal & verification KYC documents (Tier 3).
   */
  async submitHostVerification(
    hostId: string,
    payload: any,
  ): Promise<{ data: any; isFallback: boolean }> {
    let lastError = 'Kurum doğrulama belgeleri gönderilemedi';

    try {
      // 1. Try internal Next.js API route first
      const response = await fetch(`/api/hosts/${encodeURIComponent(hostId)}/verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const host = await response.json();
        return { data: host, isFallback: false };
      }
      lastError = await extractApiErrorMessage(response, lastError);
    } catch (err: any) {
      lastError = err?.message || lastError;
    }

    // 2. Try external API URL if configured
    const response = await fetch(`${API_BASE_URL}/hosts/${encodeURIComponent(hostId)}/verification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response, lastError));
    }
    const host = await response.json();
    return { data: host, isFallback: false };
  },

  /**
   * Fetches the admin verification review queue.
   */
  async getVerificationQueue(status?: string, userEmail?: string, adminKey?: string): Promise<any[]> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const secret = adminKey || process.env.NEXT_PUBLIC_ADMIN_SECRET_KEY;
    if (secret) headers['x-admin-key'] = secret;
    if (userEmail) headers['x-user-email'] = userEmail;

    // 1. Try internal Next.js API route first
    try {
      const internalUrl = status
        ? `/api/hosts/verifications/queue?status=${encodeURIComponent(status)}`
        : `/api/hosts/verifications/queue`;
      const response = await fetch(internalUrl, { headers });
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        const data = await response.json();
        if (Array.isArray(data)) return data;
      }
    } catch (err: any) {
      console.warn('Internal queue fetch failed, trying external:', err.message);
    }

    // 2. Try external API URL if configured
    try {
      const externalUrl = status
        ? `${API_BASE_URL}/hosts/verifications/queue?status=${encodeURIComponent(status)}`
        : `${API_BASE_URL}/hosts/verifications/queue`;

      const response = await fetch(externalUrl, { headers });
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        return await response.json();
      }
    } catch (err: any) {
      console.warn('Doğrulama kuyruğu yüklenirken hata:', err.message);
    }

    return [];
  },

  /**
   * Admin approves, rejects, or requests updates for host verification.
   */
  async reviewHostVerification(
    hostId: string,
    payload: { status: 'VERIFIED' | 'NEEDS_UPDATE' | 'REJECTED'; reviewerNotes?: string; criteriaChecklist?: Record<string, boolean> },
    userEmail?: string,
    adminKey?: string,
  ): Promise<{ data: any; isFallback: boolean }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const secret = adminKey || process.env.NEXT_PUBLIC_ADMIN_SECRET_KEY;
    if (secret) headers['x-admin-key'] = secret;
    if (userEmail) headers['x-user-email'] = userEmail;

    let lastError = 'Doğrulama inceleme kararı kaydedilemedi';

    // 1. Try internal Next.js API route first
    try {
      const response = await fetch(`/api/hosts/${encodeURIComponent(hostId)}/verification/review`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const host = await response.json();
        return { data: host, isFallback: false };
      }
      lastError = await extractApiErrorMessage(response, lastError);
    } catch (err: any) {
      lastError = err?.message || lastError;
    }

    // 2. Try external API URL if configured
    const response = await fetch(`${API_BASE_URL}/hosts/${encodeURIComponent(hostId)}/verification/review`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response, lastError));
    }
    const host = await response.json();
    return { data: host, isFallback: false };
  },

  /**
   * Uploads a file (PDF, image, document) to Cloudflare R2 / Local storage.
   */
  async uploadFile(
    file: File,
    folder = 'documents',
    isPrivate = false,
  ): Promise<{ url: string; key: string; filename: string; sizeBytes: number }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(
      `${API_BASE_URL}/storage/upload?folder=${encodeURIComponent(folder)}&isPrivate=${isPrivate}`,
      {
        method: 'POST',
        body: formData,
      },
    );

    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response, 'Dosya yükleme başarısız oldu'));
    }
    return await response.json();
  },

  /**
   * Matches candidate European host organisations based on school's requirements.
   * Calls POST /hosts/match with graceful fallback to local client matching engine.
   */
  async matchHosts(
    payload: import('@mobility-nexus/types').MatchHostsRequestDto,
  ): Promise<{ data: import('@mobility-nexus/types').MatchHostsResponseDto; isFallback: boolean }> {
    const correlationId = `web-match-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    // 1. Try internal Next.js API route first (combines real registered hosts & seeds)
    try {
      const response = await fetch('/api/hosts/match', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Correlation-Id': correlationId,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        return { data, isFallback: false };
      }
    } catch {}

    // 2. Try external API URL if configured
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const response = await fetch(`${API_BASE_URL}/hosts/match`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Correlation-Id': correlationId,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        return { data, isFallback: false };
      }
    } catch {}

    // 3. Resilient client-side fallback
    const { matchHostsClientSide } = await import('./matching-engine');
    const fallbackData = matchHostsClientSide(payload);
    return { data: fallbackData, isFallback: true };
  },

  /**
   * Evaluates 7 matching criteria with transparent score breakdown & mismatch diagnostics (PKG-IMP-03)
   * Calls POST /matching/evaluate-criteria (with graceful fallback to client engine).
   */
  async evaluateCriteria(
    payload: import('@mobility-nexus/types').EvaluateCriteriaRequestDto,
  ): Promise<{ data: import('@mobility-nexus/types').EvaluateCriteriaResponseDto; isFallback: boolean }> {
    const correlationId = `web-eval-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    try {
      const internalResponse = await fetch('/api/hosts/evaluate-criteria', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Correlation-Id': correlationId,
        },
        body: JSON.stringify(payload),
      });
      if (internalResponse.ok) {
        const data = await internalResponse.json();
        return { data, isFallback: false };
      }
    } catch {}

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(`${API_BASE_URL}/matching/evaluate-criteria`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Correlation-Id': correlationId,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return { data, isFallback: false };
    } catch {
      // Resilient client-side fallback (evaluates with empty host pool — zero mock hosts)
      const { evaluateCriteriaClient } = await import('./matching-engine');
      const fallbackData = evaluateCriteriaClient(payload);
      return { data: fallbackData, isFallback: true };
    }
  },

  /**
   * Fetches all mobility inquiries from server/database
   */
  async getInquiries(params?: {
    status?: string;
    hostId?: string;
    schoolOid?: string;
    schoolName?: string;
    userEmail?: string;
    adminKey?: string;
  }): Promise<any[]> {
    try {
      const query = new URLSearchParams();
      if (params?.status) query.set('status', params.status);
      if (params?.hostId) query.set('hostId', params.hostId);
      if (params?.schoolOid) query.set('schoolOid', params.schoolOid);
      if (params?.schoolName) query.set('schoolName', params.schoolName);

      const qs = query.toString() ? `?${query.toString()}` : '';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const defaultKey = 'super-secret-jwt-key-change-in-production-erasmusmobility-2026';
      const secret =
        params?.adminKey ||
        process.env.NEXT_PUBLIC_ADMIN_SECRET_KEY ||
        (typeof window !== 'undefined' ? localStorage.getItem('em_admin_secret_key') : null) ||
        defaultKey;
      if (secret) headers['x-admin-key'] = secret;
      if (params?.userEmail) {
        headers['x-user-email'] = params.userEmail;
      } else if (typeof window !== 'undefined' && localStorage.getItem('em_user_email')) {
        headers['x-user-email'] = localStorage.getItem('em_user_email')!;
      }

      const response = await fetch(`/api/inquiries${qs}`, {
        method: 'GET',
        headers,
      });
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('application/json')) {
        return [];
      }
      const result = await response.json();
      return result.data || [];
    } catch (err: any) {
      console.warn('API getInquiries hatası:', err.message);
      return [];
    }
  },

  /**
   * Submits a new school inquiry to the server/database
   */
  async createInquiry(inquiry: any): Promise<{ data: any; success: boolean }> {
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiry),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      return { data: result.data || inquiry, success: true };
    } catch (err: any) {
      console.warn('API createInquiry hatası:', err.message);
      return { data: inquiry, success: false };
    }
  },

  /**
   * Updates inquiry status and reply note on the server/database
   */
  async updateInquiryStatus(
    id: string,
    status: 'PENDING' | 'ACCEPTED' | 'REVISED' | 'DECLINED',
    hostReplyNote?: string,
  ): Promise<{ data: any; success: boolean }> {
    return this.updateInquiry(id, { status, hostReplyNote });
  },

  /**
   * Updates inquiry with partial data (e.g. resubmitting a revised inquiry)
   */
  async updateInquiry(
    id: string,
    updates: Record<string, any>,
  ): Promise<{ data: any; success: boolean }> {
    try {
      const response = await fetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      return { data: result.data, success: true };
    } catch (err: any) {
      console.warn('API updateInquiry hatası:', err.message);
      return { data: null, success: false };
    }
  },

  /**
   * Deletes an inquiry on the server/database
   */
  async deleteInquiry(id: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/inquiries/${id}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch (err: any) {
      console.warn('API deleteInquiry hatası:', err.message);
      return false;
    }
  },

  /**
   * Fetches 5-dimensional performance assessment breakdown for a host (PKG-IMP-05)
   */
  async getHostReviewsBreakdown(
    hostId: string
  ): Promise<import('@mobility-nexus/types').HostReviewsBreakdownResponse> {
    const response = await fetch(`/api/hosts/${encodeURIComponent(hostId)}/reviews-breakdown`);
    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response, 'Değerlendirme verileri yüklenemedi'));
    }
    return await response.json();
  },

  /**
   * Submits a 5-dimensional performance review for a host organisation (PKG-IMP-05)
   */
  async submitHostReview(
    hostId: string,
    payload: import('@mobility-nexus/types').CreateHostReviewDto
  ): Promise<{ data: import('@mobility-nexus/types').HostReviewItem; success: boolean }> {
    const response = await fetch(`/api/hosts/${encodeURIComponent(hostId)}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response, 'Değerlendirme kaydedilemedi'));
    }
    const data = await response.json();
    return { data, success: true };
  },
};

