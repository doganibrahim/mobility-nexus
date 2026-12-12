import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import {
  Course,
  CourseSession,
  CourseLearningOutcome,
  JobShadowingOffer,
  MarketplaceApplication,
  CourseFilterQuery,
  CreateCourseDto,
  CreateCourseSessionDto,
  CreateJobShadowingOfferDto,
  CreateMarketplaceApplicationDto,
  MarketplaceApplicationStatus,
  AdminCreateCourseWithSessionsDto,
} from '@mobility-nexus/types';
import { LibraryDb } from './library-db';
import {
  deriveMarketplaceActions,
  normalizeMarketplaceSectors,
} from './marketplace-sector-helpers';

function getMarketplaceDataPath(): string {
  const directPath = path.join(process.cwd(), 'data', 'marketplace.json');
  const webPath = path.join(process.cwd(), 'apps', 'web', 'data', 'marketplace.json');
  try {
    if (fsSync.existsSync(webPath)) return webPath;
    if (fsSync.existsSync(directPath)) return directPath;
    if (fsSync.existsSync(path.join(process.cwd(), 'apps', 'web'))) return webPath;
  } catch {}
  return directPath;
}

const DATA_FILE_PATH = getMarketplaceDataPath();

// Optional dynamic pg pool
let pgPool: any = null;
let pgChecked = false;

async function getPgPool(): Promise<any> {
  if (pgPool) return pgPool;
  if (pgChecked) return null;
  pgChecked = true;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  try {
    // @ts-ignore
    const { Pool } = await import('pg');
    const isSsl =
      process.env.DATABASE_SSL === 'true' ||
      connectionString.includes('sslmode=require') ||
      connectionString.includes('railway');

    pgPool = new Pool({
      connectionString,
      ssl: isSsl ? { rejectUnauthorized: false } : undefined,
      max: 5,
      connectionTimeoutMillis: 3000,
    });
    return pgPool;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Clean Empty Initial Dataset (Zero Synthetic / Mock Records — PKG-EXP-34)
// ---------------------------------------------------------------------------

interface MarketplaceStore {
  courses: Course[];
  sessions: CourseSession[];
  outcomes: CourseLearningOutcome[];
  jobShadowingOffers: JobShadowingOffer[];
  applications: MarketplaceApplication[];
}

const INITIAL_COURSES: Course[] = [];

const INITIAL_SESSIONS: CourseSession[] = [];

const INITIAL_OUTCOMES: CourseLearningOutcome[] = [];

const INITIAL_JOB_SHADOWING_OFFERS: JobShadowingOffer[] = [];

const INITIAL_APPLICATIONS: MarketplaceApplication[] = [];

// Helper to calculate Erasmus+ Grant
export function calculateErasmusGrant(participants: number, days: number, dailyFee = 80): number {
  // Erasmus+ rule: daily fee is 80 EUR, capped at max 10 days (800 EUR) per participant
  const cappedDays = Math.min(Math.max(days, 1), 10);
  const feePerPerson = cappedDays * dailyFee;
  return participants * feePerPerson;
}

// Memory Store for runtime resilience
let memoryStore: MarketplaceStore = {
  courses: [...INITIAL_COURSES],
  sessions: [...INITIAL_SESSIONS],
  outcomes: [...INITIAL_OUTCOMES],
  jobShadowingOffers: [...INITIAL_JOB_SHADOWING_OFFERS],
  applications: [...INITIAL_APPLICATIONS],
};

async function readFromFile(): Promise<MarketplaceStore> {
  try {
    const content = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    const data = JSON.parse(content);
    if (data && Array.isArray(data.courses)) {
      memoryStore = {
        courses: Array.isArray(data.courses) ? data.courses : [],
        sessions: Array.isArray(data.sessions) ? data.sessions : [],
        outcomes: Array.isArray(data.outcomes) ? data.outcomes : [],
        jobShadowingOffers: Array.isArray(data.jobShadowingOffers) ? data.jobShadowingOffers : [],
        applications: Array.isArray(data.applications) ? data.applications : [],
      };
      return memoryStore;
    }
  } catch {
    // Keep clean empty in-memory store on ENOENT/parse error without writing synthetic data
  }
  return memoryStore;
}

async function writeToFile(data: MarketplaceStore): Promise<void> {
  try {
    await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing marketplace data to file:', err);
  }
}

// ---------------------------------------------------------------------------
// MarketplaceDb Public API
// ---------------------------------------------------------------------------

export const MarketplaceDb = {
  /**
   * Retrieves courses with their active sessions and learning outcomes
   */
  async getAllCourses(filters?: CourseFilterQuery): Promise<Course[]> {
    await readFromFile();
    let courses = [...memoryStore.courses];

    if (filters) {
      if (filters.country) {
        courses = courses.filter(
          (c) => c.hostCountry.toUpperCase() === filters.country?.toUpperCase()
        );
      }
      if (filters.iscedCode) {
        courses = courses.filter((c) => c.iscedCode.startsWith(filters.iscedCode!));
      }
      if (filters.targetAudience && filters.targetAudience !== 'ALL') {
        courses = courses.filter(
          (c) => c.targetAudience === filters.targetAudience || c.targetAudience === 'MIXED'
        );
      }
      if (filters.minLanguageLevel) {
        courses = courses.filter((c) => c.minLanguageLevel === filters.minLanguageLevel);
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        courses = courses.filter(
          (c) =>
            c.titleTr.toLowerCase().includes(q) ||
            c.titleEn.toLowerCase().includes(q) ||
            c.descriptionTr.toLowerCase().includes(q) ||
            c.hostName.toLowerCase().includes(q) ||
            c.hostCity.toLowerCase().includes(q) ||
            c.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
    }

    // Attach sessions, learning outcomes and PKG-IMP-05 / PKG-EXP-12 metadata
    return courses.map((course) => {
      const supportedSectors = normalizeMarketplaceSectors(course.supportedSectors);
      const supportedActions = deriveMarketplaceActions(
        supportedSectors,
        course.supportedActions,
      );
      return {
        ...course,
        supportedSectors,
        supportedActions,
        cancellationPolicy: course.cancellationPolicy || {
          policyType: 'FLEXIBLE',
          refundPercentageFull: 100,
          daysBeforeFullRefund: 30,
          refundPercentagePartial: 50,
          daysBeforePartialRefund: 14,
          forceMajeureCovered: true,
          policyDetailsTr: '30 gün öncesine kadar ücretsiz %100 kesintisiz iade. 14 güne kadar %50 iade. Ulusal Ajans mücbir sebep garantilidir.',
          policyDetailsEn: 'Free 100% refund up to 30 days. 50% refund up to 14 days. NA force majeure guaranteed.',
        },
        accessibilityFeatures: course.accessibilityFeatures || {
          wheelchairAccessible: true,
          specialDiet: true,
        },
        targetGroups: course.targetGroups || ['TEACHER', 'STAFF'],
        lastUpdatedAt: course.lastUpdatedAt || course.updatedAt || '2026-03-01T10:00:00Z',
        sessions: memoryStore.sessions.filter((s) => s.courseId === course.id),
        learningOutcomes: memoryStore.outcomes.filter((o) => o.courseId === course.id),
      };
    });
  },

  /**
   * Retrieves a single course by ID with sessions and outcomes
   */
  async getCourseById(id: string): Promise<Course | null> {
    await readFromFile();
    const course = memoryStore.courses.find((c) => c.id === id);
    if (!course) return null;

    const supportedSectors = normalizeMarketplaceSectors(course.supportedSectors);
    const supportedActions = deriveMarketplaceActions(
      supportedSectors,
      course.supportedActions,
    );

    return {
      ...course,
      supportedSectors,
      supportedActions,
      cancellationPolicy: course.cancellationPolicy || {
        policyType: 'FLEXIBLE',
        refundPercentageFull: 100,
        daysBeforeFullRefund: 30,
        refundPercentagePartial: 50,
        daysBeforePartialRefund: 14,
        forceMajeureCovered: true,
        policyDetailsTr: '30 gün öncesine kadar ücretsiz %100 kesintisiz iade. 14 güne kadar %50 iade. Ulusal Ajans mücbir sebep garantilidir.',
        policyDetailsEn: 'Free 100% refund up to 30 days. 50% refund up to 14 days. NA force majeure guaranteed.',
      },
      accessibilityFeatures: course.accessibilityFeatures || {
        wheelchairAccessible: true,
        specialDiet: true,
      },
      targetGroups: course.targetGroups || ['TEACHER', 'STAFF'],
      lastUpdatedAt: course.lastUpdatedAt || course.updatedAt || '2026-03-01T10:00:00Z',
      sessions: memoryStore.sessions.filter((s) => s.courseId === course.id),
      learningOutcomes: memoryStore.outcomes.filter((o) => o.courseId === course.id),
    };
  },

  /**
   * Retrieves all Job Shadowing offers
   */
  async getAllJobShadowingOffers(): Promise<JobShadowingOffer[]> {
    await readFromFile();
    return memoryStore.jobShadowingOffers.map((offer) => {
      const supportedSectors = normalizeMarketplaceSectors(offer.supportedSectors);
      const supportedActions = deriveMarketplaceActions(
        supportedSectors,
        offer.supportedActions,
      );
      return {
        ...offer,
        supportedSectors,
        supportedActions,
        cancellationPolicy: offer.cancellationPolicy || {
          policyType: 'FLEXIBLE',
          refundPercentageFull: 100,
          daysBeforeFullRefund: 30,
          refundPercentagePartial: 50,
          daysBeforePartialRefund: 14,
          forceMajeureCovered: true,
          policyDetailsTr: '30 gün öncesine kadar %100 kesintisiz iade. 14 güne kadar %50 iade. Ulusal Ajans mücbir sebep şartları güvence altındadır.',
          policyDetailsEn: 'Full 100% refund up to 30 days before mobility. 50% refund up to 14 days.',
        },
        accessibilityFeatures: offer.accessibilityFeatures || {
          wheelchairAccessible: true,
          specialDiet: true,
        },
        targetGroups: offer.targetGroups || ['TEACHER', 'STAFF'],
        lastUpdatedAt: offer.lastUpdatedAt || offer.updatedAt || '2026-03-05T12:00:00Z',
      };
    });
  },

  /**
   * Retrieves Job Shadowing offer by ID
   */
  async getJobShadowingById(id: string): Promise<JobShadowingOffer | null> {
    await readFromFile();
    const offer = memoryStore.jobShadowingOffers.find((o) => o.id === id);
    if (!offer) return null;

    const supportedSectors = normalizeMarketplaceSectors(offer.supportedSectors);
    const supportedActions = deriveMarketplaceActions(
      supportedSectors,
      offer.supportedActions,
    );

    return {
      ...offer,
      supportedSectors,
      supportedActions,
      cancellationPolicy: offer.cancellationPolicy || {
        policyType: 'FLEXIBLE',
        refundPercentageFull: 100,
        daysBeforeFullRefund: 30,
        refundPercentagePartial: 50,
        daysBeforePartialRefund: 14,
        forceMajeureCovered: true,
        policyDetailsTr: '30 gün öncesine kadar %100 kesintisiz iade. 14 güne kadar %50 iade. Ulusal Ajans mücbir sebep şartları güvence altındadır.',
        policyDetailsEn: 'Full 100% refund up to 30 days before mobility. 50% refund up to 14 days.',
      },
      accessibilityFeatures: offer.accessibilityFeatures || {
        wheelchairAccessible: true,
        specialDiet: true,
      },
      targetGroups: offer.targetGroups || ['TEACHER', 'STAFF'],
      lastUpdatedAt: offer.lastUpdatedAt || offer.updatedAt || '2026-03-05T12:00:00Z',
    };
  },

  /**
   * Retrieves applications (filterable by school OID or host ID)
   */
  async getApplications(filters?: {
    schoolOid?: string;
    hostId?: string;
  }): Promise<MarketplaceApplication[]> {
    await readFromFile();
    let apps = [...memoryStore.applications];

    if (filters?.schoolOid) {
      apps = apps.filter((a) => a.schoolOid.toLowerCase() === filters.schoolOid?.toLowerCase());
    }
    if (filters?.hostId) {
      apps = apps.filter((a) => a.hostId === filters.hostId);
    }

    // Order descending by creation date
    return apps.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  /**
   * Creates a new application from a Beneficiary school
   */
  async createApplication(
    dto: CreateMarketplaceApplicationDto
  ): Promise<MarketplaceApplication> {
    await readFromFile();

    const id = `app-mkt-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`;
    const durationDays = dto.durationDays || 5;
    const totalGrantEur = calculateErasmusGrant(dto.participantCount, durationDays, 80);

    let courseTitle = '';
    let sessionDates = '';
    let sessionLocation = '';
    let jobShadowingTitle = '';

    if (dto.courseId) {
      const course = memoryStore.courses.find((c) => c.id === dto.courseId);
      courseTitle = course ? course.titleTr : '';
    }
    if (dto.sessionId) {
      const session = memoryStore.sessions.find((s) => s.id === dto.sessionId);
      if (session) {
        sessionDates = `${session.startDate} / ${session.endDate}`;
        sessionLocation = `${session.city}, ${session.country}`;
      }
    }
    if (dto.jobShadowingId) {
      const jso = memoryStore.jobShadowingOffers.find((j) => j.id === dto.jobShadowingId);
      if (jso) {
        jobShadowingTitle = jso.titleTr;
        sessionLocation = `${jso.city}, ${jso.country}`;
      }
    }

    const newApp: MarketplaceApplication = {
      id,
      applicationType: dto.applicationType,
      courseId: dto.courseId || null,
      sessionId: dto.sessionId || null,
      jobShadowingId: dto.jobShadowingId || null,
      hostId: dto.hostId,
      hostName: dto.hostName,
      schoolId: dto.schoolId || null,
      schoolName: dto.schoolName,
      schoolOid: dto.schoolOid,
      schoolCity: dto.schoolCity || null,
      contactName: dto.contactName,
      contactEmail: dto.contactEmail,
      contactPhone: dto.contactPhone || null,
      projectType: dto.projectType,
      participantCount: dto.participantCount,
      durationDays,
      totalGrantEur,
      specialNotes: dto.specialNotes || null,
      youthGroupSize: dto.youthGroupSize ?? null,
      youthAgeRange: dto.youthAgeRange || null,
      groupLeaderName: dto.groupLeaderName || null,
      groupLeaderAge: dto.groupLeaderAge ?? null,
      apvRequested: Boolean(dto.apvRequested),
      status: 'PENDING',
      hostDecisionNote: null,
      courseTitle: courseTitle || null,
      sessionDates: sessionDates || null,
      sessionLocation: sessionLocation || null,
      jobShadowingTitle: jobShadowingTitle || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    memoryStore.applications.unshift(newApp);
    await writeToFile(memoryStore);
    return newApp;
  },

  /**
   * Host Action: Review and update application status (CONFIRMED / DECLINED)
   * If CONFIRMED, automatically increments the session's enrolled_count and marks as FULL if needed.
   */
  async updateApplicationStatus(
    id: string,
    status: MarketplaceApplicationStatus,
    note?: string
  ): Promise<MarketplaceApplication | null> {
    await readFromFile();
    const appIndex = memoryStore.applications.findIndex((a) => a.id === id);
    if (appIndex === -1) return null;

    const currentApp = memoryStore.applications[appIndex];
    const previousStatus = currentApp.status;

    currentApp.status = status;
    currentApp.hostDecisionNote = note || currentApp.hostDecisionNote;
    currentApp.updatedAt = new Date().toISOString();

    // Capacity Management Logic:
    // If transition to CONFIRMED and has sessionId, increment capacity
    if (status === 'CONFIRMED' && previousStatus !== 'CONFIRMED' && currentApp.sessionId) {
      const session = memoryStore.sessions.find((s) => s.id === currentApp.sessionId);
      if (session) {
        session.enrolledCount = Math.min(
          session.capacity,
          session.enrolledCount + currentApp.participantCount
        );
        if (session.enrolledCount >= session.capacity) {
          session.status = 'FULL';
        } else if (session.enrolledCount >= session.capacity * 0.8) {
          session.status = 'LIMITED';
        }
      }
    }

    // If cancelled or declined after being confirmed, decrement capacity
    if (
      (status === 'DECLINED' || status === 'CANCELLED') &&
      previousStatus === 'CONFIRMED' &&
      currentApp.sessionId
    ) {
      const session = memoryStore.sessions.find((s) => s.id === currentApp.sessionId);
      if (session) {
        session.enrolledCount = Math.max(0, session.enrolledCount - currentApp.participantCount);
        if (session.enrolledCount < session.capacity) {
          session.status = 'OPEN';
        }
      }
    }

    memoryStore.applications[appIndex] = currentApp;
    await writeToFile(memoryStore);
    return currentApp;
  },

  /**
   * Host Action: Create a new Course
   */
  async createCourse(dto: CreateCourseDto): Promise<Course> {
    await readFromFile();
    const id = `crs-${dto.hostCountry.toLowerCase()}-${Date.now().toString(36)}`;
    const slug = `${dto.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${dto.hostCity.toLowerCase()}`;
    const supportedSectors = normalizeMarketplaceSectors(dto.supportedSectors);
    const supportedActions = deriveMarketplaceActions(
      supportedSectors,
      dto.supportedActions,
    );

    const newCourse: Course = {
      id,
      hostId: dto.hostId,
      hostName: dto.hostName,
      hostCountry: dto.hostCountry,
      hostCity: dto.hostCity,
      hostOid: dto.hostOid || null,
      titleTr: dto.titleTr,
      titleEn: dto.titleEn,
      slug,
      descriptionTr: dto.descriptionTr,
      descriptionEn: dto.descriptionEn,
      iscedCode: dto.iscedCode,
      iscedName: dto.iscedName || null,
      targetAudience: dto.targetAudience || 'TEACHERS',
      durationDays: dto.durationDays || 5,
      dailyFeeEur: dto.dailyFeeEur || 80,
      language: dto.language || 'English',
      minLanguageLevel: dto.minLanguageLevel || 'B1',
      isPublished: true,
      rating: 0,
      reviewsCount: 0,
      tags: dto.tags || ['Yeni İlan', 'Erasmus+'],
      supportedSectors,
      supportedActions,
      youthMetadata: dto.youthMetadata,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sessions: [],
      learningOutcomes: [],
    };

    memoryStore.courses.unshift(newCourse);

    // Add outcomes if provided
    if (dto.learningOutcomesTr && dto.learningOutcomesTr.length > 0) {
      dto.learningOutcomesTr.forEach((outTr, idx) => {
        const outEn = dto.learningOutcomesEn?.[idx] || outTr;
        const clo: CourseLearningOutcome = {
          id: `clo-${id}-${idx + 1}`,
          courseId: id,
          outcomeTr: outTr,
          outcomeEn: outEn,
          orderIndex: idx + 1,
        };
        memoryStore.outcomes.push(clo);
      });
    }

    await writeToFile(memoryStore);

    // Record CMS Revision
    try {
      await LibraryDb.logRevision({
        entityType: 'COURSE',
        entityId: id,
        entityTitle: newCourse.titleTr,
        action: 'CREATE',
        changesSummary: `Yeni kurs tanımlandı (${newCourse.titleTr} - ${newCourse.hostCity}, ${newCourse.hostCountry}).`,
        payloadAfter: newCourse as any,
      });
    } catch (e) {
      console.warn('Failed to log CMS revision for createCourse:', e);
    }

    return this.getCourseById(id) as Promise<Course>;
  },

  /**
   * Admin / Host Action: Create a Course with initial Sessions
   */
  async createCourseWithSessions(dto: AdminCreateCourseWithSessionsDto): Promise<Course> {
    const course = await this.createCourse(dto);
    if (dto.sessions && dto.sessions.length > 0) {
      for (const s of dto.sessions) {
        await this.createSession({
          courseId: course.id,
          startDate: s.startDate,
          endDate: s.endDate,
          city: s.city || course.hostCity,
          country: s.country || course.hostCountry,
          capacity: s.capacity || 15,
        });
      }
    }
    return (await this.getCourseById(course.id)) as Course;
  },

  /**
   * Host Action: Add a Session to an existing course
   */
  async createSession(dto: CreateCourseSessionDto): Promise<CourseSession> {
    await readFromFile();
    const id = `ses-${dto.courseId}-${Date.now().toString(36)}`;

    const newSession: CourseSession = {
      id,
      courseId: dto.courseId,
      startDate: dto.startDate,
      endDate: dto.endDate,
      city: dto.city,
      country: dto.country,
      capacity: dto.capacity || 15,
      enrolledCount: 0,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    memoryStore.sessions.push(newSession);
    await writeToFile(memoryStore);
    return newSession;
  },

  /**
   * Host Action: Post a new Job Shadowing slot
   */
  async createJobShadowingOffer(
    dto: CreateJobShadowingOfferDto
  ): Promise<JobShadowingOffer> {
    await readFromFile();
    const id = `jso-${dto.country.toLowerCase()}-${Date.now().toString(36)}`;
    const supportedSectors = normalizeMarketplaceSectors(dto.supportedSectors);
    const supportedActions = deriveMarketplaceActions(
      supportedSectors,
      dto.supportedActions,
    );

    const newOffer: JobShadowingOffer = {
      id,
      hostId: dto.hostId,
      hostName: dto.hostName,
      country: dto.country,
      city: dto.city,
      vetField: dto.vetField,
      iscedCode: dto.iscedCode || null,
      titleTr: dto.titleTr,
      titleEn: dto.titleEn,
      descriptionTr: dto.descriptionTr,
      descriptionEn: dto.descriptionEn,
      eligibleStaffTypes: dto.eligibleStaffTypes || ['Vocational Teachers', 'Workshop Leads'],
      durationDays: dto.durationDays || 5,
      maxCapacityPerSlot: dto.maxCapacityPerSlot || 4,
      languages: dto.languages || ['English'],
      workingEnvironmentDetails: dto.workingEnvironmentDetails || null,
      supportedSectors,
      supportedActions,
      youthMetadata: dto.youthMetadata,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    memoryStore.jobShadowingOffers.unshift(newOffer);
    await writeToFile(memoryStore);
    return newOffer;
  },

  /**
   * Admin / Host Action: Update an existing Course
   */
  async updateCourse(
    id: string,
    dto: Partial<Course> & { learningOutcomesTr?: string[]; learningOutcomesEn?: string[] }
  ): Promise<Course | null> {
    await readFromFile();
    const index = memoryStore.courses.findIndex((c) => c.id === id);
    if (index === -1) return null;

    const existing = memoryStore.courses[index];
    const updated: Course = {
      ...existing,
      ...dto,
      updatedAt: new Date().toISOString(),
    };

    memoryStore.courses[index] = updated;

    if (dto.learningOutcomesTr && dto.learningOutcomesTr.length > 0) {
      memoryStore.outcomes = memoryStore.outcomes.filter((o) => o.courseId !== id);
      dto.learningOutcomesTr.forEach((outTr, idx) => {
        const outEn = dto.learningOutcomesEn?.[idx] || outTr;
        memoryStore.outcomes.push({
          id: `clo-${id}-${idx + 1}-${Date.now().toString(36)}`,
          courseId: id,
          outcomeTr: outTr,
          outcomeEn: outEn,
          orderIndex: idx + 1,
        });
      });
    }

    await writeToFile(memoryStore);

    try {
      await LibraryDb.logRevision({
        entityType: 'COURSE',
        entityId: id,
        entityTitle: updated.titleTr,
        action: 'UPDATE',
        changesSummary: `Kurs bilgileri ve müfredat revize edildi.`,
        payloadBefore: existing as any,
        payloadAfter: updated as any,
      });
    } catch (e) {
      console.warn('Failed to log CMS revision for updateCourse:', e);
    }

    return this.getCourseById(id);
  },

  /**
   * Admin / Host Action: Delete / Archive a Course
   */
  async deleteCourse(id: string): Promise<boolean> {
    await readFromFile();
    const prevLen = memoryStore.courses.length;
    const existing = memoryStore.courses.find((c) => c.id === id);
    memoryStore.courses = memoryStore.courses.filter((c) => c.id !== id);
    if (memoryStore.courses.length !== prevLen) {
      memoryStore.sessions = memoryStore.sessions.filter((s) => s.courseId !== id);
      memoryStore.outcomes = memoryStore.outcomes.filter((o) => o.courseId !== id);
      await writeToFile(memoryStore);

      try {
        if (existing) {
          await LibraryDb.logRevision({
            entityType: 'COURSE',
            entityId: id,
            entityTitle: existing.titleTr,
            action: 'DELETE',
            changesSummary: `Kurs ve ilişkili tüm oturum/çıktılar yayından kaldırıldı.`,
            payloadBefore: existing as any,
          });
        }
      } catch (e) {
        console.warn('Failed to log CMS revision for deleteCourse:', e);
      }

      return true;
    }
    return false;
  },

  /**
   * Admin / Host Action: Update an existing Session
   */
  async updateSession(id: string, dto: Partial<CourseSession>): Promise<CourseSession | null> {
    await readFromFile();
    const index = memoryStore.sessions.findIndex((s) => s.id === id);
    if (index === -1) return null;

    const existing = memoryStore.sessions[index];
    const updated: CourseSession = {
      ...existing,
      ...dto,
      updatedAt: new Date().toISOString(),
    };
    memoryStore.sessions[index] = updated;
    await writeToFile(memoryStore);
    return updated;
  },

  /**
   * Admin / Host Action: Delete a Session
   */
  async deleteSession(id: string): Promise<boolean> {
    await readFromFile();
    const prevLen = memoryStore.sessions.length;
    memoryStore.sessions = memoryStore.sessions.filter((s) => s.id !== id);
    if (memoryStore.sessions.length !== prevLen) {
      await writeToFile(memoryStore);
      return true;
    }
    return false;
  },

  /**
   * Admin / Host Action: Update a Job Shadowing Offer
   */
  async updateJobShadowingOffer(
    id: string,
    dto: Partial<JobShadowingOffer>
  ): Promise<JobShadowingOffer | null> {
    await readFromFile();
    const index = memoryStore.jobShadowingOffers.findIndex((j) => j.id === id);
    if (index === -1) return null;

    const existing = memoryStore.jobShadowingOffers[index];
    const updated: JobShadowingOffer = {
      ...existing,
      ...dto,
      updatedAt: new Date().toISOString(),
    };
    memoryStore.jobShadowingOffers[index] = updated;
    await writeToFile(memoryStore);
    return updated;
  },

  /**
   * Admin / Host Action: Delete a Job Shadowing Offer
   */
  async deleteJobShadowingOffer(id: string): Promise<boolean> {
    await readFromFile();
    const prevLen = memoryStore.jobShadowingOffers.length;
    memoryStore.jobShadowingOffers = memoryStore.jobShadowingOffers.filter((j) => j.id !== id);
    if (memoryStore.jobShadowingOffers.length !== prevLen) {
      await writeToFile(memoryStore);
      return true;
    }
    return false;
  },
};
