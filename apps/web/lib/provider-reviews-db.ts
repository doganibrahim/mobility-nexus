import fs from 'fs';
import path from 'path';
import { loadWebStateFromPg, saveWebStateToPg } from './pg-pool';
import {
  HostCancellationPolicy,
  HostReviewItem,
  HostReviewsBreakdownResponse,
  CreateHostReviewDto,
  FiveDimensionalReviewMetrics,
} from '@mobility-nexus/types';

function getReviewsDataPath(): string {
  const directPath = path.join(process.cwd(), 'data', 'reviews.json');
  const webPath = path.join(process.cwd(), 'apps', 'web', 'data', 'reviews.json');
  try {
    if (fs.existsSync(webPath)) return webPath;
    if (fs.existsSync(directPath)) return directPath;
    if (fs.existsSync(path.join(process.cwd(), 'apps', 'web'))) return webPath;
  } catch {}
  return directPath;
}

const REVIEWS_FILE_PATH = getReviewsDataPath();

// In-Memory stores (populated from persisted reviews & host policies only)
const cancellationPolicies: Record<string, HostCancellationPolicy> = {};

const reviewsStore: Record<string, HostReviewItem[]> = {};

function loadPersistedReviews(): Record<string, HostReviewItem[]> {
  try {
    if (fs.existsSync(REVIEWS_FILE_PATH)) {
      const content = fs.readFileSync(REVIEWS_FILE_PATH, 'utf-8');
      const data = JSON.parse(content);
      if (data && typeof data === 'object') {
        return { ...reviewsStore, ...data };
      }
    }
  } catch (err) {
    console.warn('Error loading reviews from disk:', err);
  }
  return reviewsStore;
}

function savePersistedReviews(storeData: Record<string, HostReviewItem[]>): void {
  // Fire-and-forget async PostgreSQL persistence when DATABASE_URL is configured
  void saveWebStateToPg('provider_reviews', storeData);
  try {
    const dir = path.dirname(REVIEWS_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(REVIEWS_FILE_PATH, JSON.stringify(storeData, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Error saving reviews to disk:', err);
  }
}

export const ProviderReviewsDb = {
  async hydrateFromPg(): Promise<void> {
    const pgState = await loadWebStateFromPg<Record<string, HostReviewItem[]>>('provider_reviews');
    if (pgState.connected && pgState.found && pgState.data && typeof pgState.data === 'object') {
      Object.assign(reviewsStore, pgState.data);
    }
  },
  getCancellationPolicy(hostId: string): HostCancellationPolicy {
    return (
      cancellationPolicies[hostId] || {
        id: `pol-${hostId}`,
        hostId,
        policyType: 'FLEXIBLE',
        refundPercentageFull: 100,
        daysBeforeFullRefund: 30,
        refundPercentagePartial: 50,
        daysBeforePartialRefund: 14,
        forceMajeureCovered: true,
        policyDetailsTr:
          'Hareketlilik başlangıcından 30 gün öncesine kadar ücretsiz %100 iade. 14 güne kadar %50 iade. Ulusal Ajans mücbir sebep güvencesi dahildir.',
        policyDetailsEn:
          '100% full refund up to 30 days before mobility. 50% refund up to 14 days. National Agency force majeure protection included.',
      }
    );
  },

  saveCancellationPolicy(policy: HostCancellationPolicy): HostCancellationPolicy {
    if (policy.hostId) {
      cancellationPolicies[policy.hostId] = policy;
    }
    return policy;
  },

  getReviewsBreakdown(hostId: string, hostName = 'Ev Sahibi Sağlayıcı'): HostReviewsBreakdownResponse {
    const allReviews = loadPersistedReviews();
    const list = allReviews[hostId] || [];

    if (list.length === 0) {
      return {
        hostId,
        hostName,
        totalReviews: 0,
        overallAverage: 0,
        metricAverages: {
          responseTime: 0,
          communication: 0,
          serviceDelivery: 0,
          programmeAlignment: 0,
          problemSolving: 0,
        },
        reviews: [],
      };
    }

    const sum = list.reduce(
      (acc, r) => ({
        responseTime: acc.responseTime + r.metrics.responseTime,
        communication: acc.communication + r.metrics.communication,
        serviceDelivery: acc.serviceDelivery + r.metrics.serviceDelivery,
        programmeAlignment: acc.programmeAlignment + r.metrics.programmeAlignment,
        problemSolving: acc.problemSolving + r.metrics.problemSolving,
        overall: acc.overall + r.overallScore,
      }),
      { responseTime: 0, communication: 0, serviceDelivery: 0, programmeAlignment: 0, problemSolving: 0, overall: 0 }
    );

    const count = list.length;
    const metricAverages: FiveDimensionalReviewMetrics = {
      responseTime: Number((sum.responseTime / count).toFixed(1)),
      communication: Number((sum.communication / count).toFixed(1)),
      serviceDelivery: Number((sum.serviceDelivery / count).toFixed(1)),
      programmeAlignment: Number((sum.programmeAlignment / count).toFixed(1)),
      problemSolving: Number((sum.problemSolving / count).toFixed(1)),
    };

    return {
      hostId,
      hostName,
      totalReviews: count,
      overallAverage: Number((sum.overall / count).toFixed(1)),
      metricAverages,
      reviews: list,
    };
  },

  addReview(hostId: string, dto: CreateHostReviewDto): HostReviewItem {
    const scores = dto.metrics;
    const overallScore = Number(
      (
        (scores.responseTime +
          scores.communication +
          scores.serviceDelivery +
          scores.programmeAlignment +
          scores.problemSolving) /
        5
      ).toFixed(2)
    );

    const reviewItem: HostReviewItem = {
      id: `rev-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      hostId,
      schoolName: dto.schoolName.trim(),
      schoolOid: dto.schoolOid?.trim() || null,
      projectType: dto.projectType || 'KA121',
      mobilityYear: dto.mobilityYear || new Date().getFullYear(),
      overallScore,
      metrics: {
        responseTime: Number(scores.responseTime),
        communication: Number(scores.communication),
        serviceDelivery: Number(scores.serviceDelivery),
        programmeAlignment: Number(scores.programmeAlignment),
        problemSolving: Number(scores.problemSolving),
      },
      comment: dto.comment?.trim() || '',
      verifiedMobility: true,
      createdAt: new Date().toISOString(),
    };

    const allReviews = loadPersistedReviews();
    if (!allReviews[hostId]) {
      allReviews[hostId] = [];
    }
    allReviews[hostId].unshift(reviewItem);
    reviewsStore[hostId] = allReviews[hostId];
    savePersistedReviews(allReviews);

    return reviewItem;
  },
};
