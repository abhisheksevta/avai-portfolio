import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
  testConnection,
} from '../firebase';
import {
  DEFAULT_PROFILE,
  DEFAULT_SERVICES,
  DEFAULT_PORTFOLIO_PROJECTS,
  DEFAULT_META_ADS_CASES,
  DEFAULT_INDUSTRIES,
  SiteProfileData,
  ServiceOffering,
  PortfolioProjectItem,
  MetaAdsCaseStudyItem,
  IndustryCategoryItem,
  TestimonialItem,
  ReviewSubmissionItem,
  ConsultationInquiryItem,
} from '../data/portfolioData';
import {
  computePortfolioPerformance,
  DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG,
  sanitizePortfolioPerformanceConfig,
  type ComputedPortfolioPerformance,
  type PortfolioPerformanceConfig,
} from '../data/portfolioPerformanceConfig';
import {
  fetchPortfolioPerformanceConfig,
  resetPortfolioPerformanceConfigApi,
  updatePortfolioPerformanceConfig,
} from '../services/metaAdsApi';

export interface ClientReviewSubmitPayload {
  clientName: string;
  businessName: string;
  email: string;
  servicesUsed: string[];
  rating: number;
  review: string;
  role?: string;
  businessCategory?: string;
  websiteUrl?: string;
  socialProfileUrl?: string;
  avatarUrl?: string;
  videoUrl?: string;
  wouldRecommend?: boolean;
}

interface PortfolioContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  loadingData: boolean;
  profile: SiteProfileData;
  services: ServiceOffering[];
  projects: PortfolioProjectItem[];
  metaAdsCases: MetaAdsCaseStudyItem[];
  industries: IndustryCategoryItem[];
  testimonials: TestimonialItem[];
  reviewSubmissions: ReviewSubmissionItem[];
  inquiries: ConsultationInquiryItem[];
  performanceConfig: PortfolioPerformanceConfig;
  performance: ComputedPortfolioPerformance;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  loadInquiries: () => Promise<void>;
  loadReviewSubmissions: () => Promise<void>;
  savePerformanceConfig: (
    nextConfig: Partial<PortfolioPerformanceConfig>
  ) => Promise<PortfolioPerformanceConfig>;
  resetPerformanceConfig: () => Promise<PortfolioPerformanceConfig>;
  submitInquiry: (payload: {
    name: string;
    email: string;
    phone: string;
    businessName: string;
    serviceRequired: string;
    budget?: string;
    message: string;
  }) => Promise<void>;
  submitClientReview: (payload: ClientReviewSubmitPayload) => Promise<void>;
  approveReviewSubmission: (
    submission: ReviewSubmissionItem,
    options?: { verified?: boolean; featured?: boolean }
  ) => Promise<void>;
  rejectReviewSubmission: (id: string) => Promise<void>;
  removeReviewSubmission: (id: string) => Promise<void>;
  saveProject: (
    project: Omit<PortfolioProjectItem, 'id' | 'source'>,
    existingId?: string
  ) => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  saveMetaAdsCase: (
    item: Omit<MetaAdsCaseStudyItem, 'id' | 'source'>,
    existingId?: string
  ) => Promise<void>;
  removeMetaAdsCase: (id: string) => Promise<void>;
  saveTestimonial: (
    item: Omit<TestimonialItem, 'id'>,
    existingId?: string
  ) => Promise<void>;
  removeTestimonial: (id: string) => Promise<void>;
  saveService: (service: ServiceOffering) => Promise<void>;
  saveIndustry: (
    item: Omit<IndustryCategoryItem, 'id' | 'source'>,
    existingId?: string
  ) => Promise<void>;
  removeIndustry: (id: string) => Promise<void>;
  saveProfile: (profileData: SiteProfileData) => Promise<void>;
  updateInquiryStatus: (id: string, status: ConsultationInquiryItem['status']) => Promise<void>;
  removeInquiry: (id: string) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [profile, setProfile] = useState<SiteProfileData>(DEFAULT_PROFILE);
  const [services, setServices] = useState<ServiceOffering[]>(DEFAULT_SERVICES);
  const [projects, setProjects] = useState<PortfolioProjectItem[]>(DEFAULT_PORTFOLIO_PROJECTS);
  const [metaAdsCases, setMetaAdsCases] = useState<MetaAdsCaseStudyItem[]>(DEFAULT_META_ADS_CASES);
  const [industries, setIndustries] = useState<IndustryCategoryItem[]>(DEFAULT_INDUSTRIES);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [reviewSubmissions, setReviewSubmissions] = useState<ReviewSubmissionItem[]>([]);
  const [inquiries, setInquiries] = useState<ConsultationInquiryItem[]>([]);
  const [performanceConfig, setPerformanceConfig] = useState<PortfolioPerformanceConfig>(
    DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG
  );

  const performance = useMemo(
    () => computePortfolioPerformance(performanceConfig),
    [performanceConfig]
  );

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        if (currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          setIsAdmin(true);
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
            setIsAdmin(adminSnap.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoadingData(true);
    try {
      // 1. Profile settings
      try {
        const profileSnap = await getDoc(doc(db, 'site_settings', 'profile'));
        if (profileSnap.exists()) {
          const data = profileSnap.data() as Partial<SiteProfileData>;
          setProfile({ ...DEFAULT_PROFILE, ...data });
        }
      } catch (err) {
        console.warn('Profile read fallback to uploaded defaults:', err);
      }

      // 2. Services overrides from Firestore merged with uploaded defaults
      try {
        const servicesSnap = await getDocs(
          query(collection(db, 'services'), orderBy('sortOrder', 'asc'), limit(20))
        );
        if (!servicesSnap.empty) {
          const overrides = new Map<string, ServiceOffering>();
          servicesSnap.forEach((d) => {
            const data = d.data() as Omit<ServiceOffering, 'id'>;
            overrides.set(d.id, { id: d.id, ...data });
          });
          const merged = DEFAULT_SERVICES.map((svc) => overrides.get(svc.id) ?? svc);
          overrides.forEach((val, key) => {
            if (!DEFAULT_SERVICES.some((s) => s.id === key)) merged.push(val);
          });
          setServices(merged.sort((a, b) => a.sortOrder - b.sortOrder));
        }
      } catch (err) {
        console.warn('Services read fallback to uploaded defaults:', err);
      }

      // 3. Portfolio Projects (Firestore additions prepended to uploaded verified items)
      try {
        const projSnap = await getDocs(
          query(collection(db, 'portfolio_projects'), orderBy('sortOrder', 'asc'), limit(100))
        );
        const firestoreProjects: PortfolioProjectItem[] = [];
        projSnap.forEach((d) => {
          const data = d.data();
          firestoreProjects.push({
            id: d.id,
            title: String(data.title || ''),
            category: data.category,
            mediaType: data.mediaType,
            url: String(data.url || ''),
            thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : undefined,
            description: String(data.description || ''),
            clientIndustry: data.clientIndustry ? String(data.clientIndustry) : undefined,
            metricsSummary: data.metricsSummary ? String(data.metricsSummary) : undefined,
            featured: Boolean(data.featured),
            sortOrder: Number(data.sortOrder ?? 0),
            source: 'firestore',
          });
        });
        const overrideIds = new Set(firestoreProjects.map((p) => p.id));
        const combined = [
          ...firestoreProjects,
          ...DEFAULT_PORTFOLIO_PROJECTS.filter((p) => !overrideIds.has(p.id)),
        ];
        setProjects(combined);
      } catch (err) {
        console.warn('Portfolio read fallback to uploaded defaults:', err);
      }

      // 4. Meta Ads Cases
      try {
        const casesSnap = await getDocs(
          query(collection(db, 'meta_ads_cases'), orderBy('sortOrder', 'asc'), limit(50))
        );
        const firestoreCases: MetaAdsCaseStudyItem[] = [];
        casesSnap.forEach((d) => {
          const data = d.data();
          firestoreCases.push({
            id: d.id,
            title: String(data.title || ''),
            industry: String(data.industry || ''),
            objective: String(data.objective || ''),
            strategy: String(data.strategy || ''),
            execution: String(data.execution || ''),
            resultsSummary: String(data.resultsSummary || ''),
            keyLearnings: String(data.keyLearnings || ''),
            primaryMetricLabel: String(data.primaryMetricLabel || ''),
            primaryMetricValue: String(data.primaryMetricValue || ''),
            costPerResult: data.costPerResult ? String(data.costPerResult) : undefined,
            totalReach: data.totalReach ? String(data.totalReach) : undefined,
            totalSpend: data.totalSpend ? String(data.totalSpend) : undefined,
            screenshotUrl: data.screenshotUrl ? String(data.screenshotUrl) : undefined,
            sortOrder: Number(data.sortOrder ?? 0),
            source: 'firestore',
          });
        });
        const overrideCaseIds = new Set(firestoreCases.map((c) => c.id));
        setMetaAdsCases([
          ...firestoreCases,
          ...DEFAULT_META_ADS_CASES.filter((c) => !overrideCaseIds.has(c.id)),
        ]);
      } catch (err) {
        console.warn('Meta Ads cases read fallback to uploaded defaults:', err);
      }

      // 5. Verified Testimonials (Only real approved/published testimonials in Firestore — never fake!)
      try {
        const testSnap = await getDocs(
          query(collection(db, 'testimonials'), orderBy('createdAt', 'desc'), limit(60))
        );
        const loadedTestimonials: TestimonialItem[] = [];
        testSnap.forEach((d) => {
          const data = d.data();
          loadedTestimonials.push({
            id: d.id,
            clientName: String(data.clientName || ''),
            businessName: String(data.businessName || ''),
            role: data.role ? String(data.role) : undefined,
            businessCategory: data.businessCategory ? String(data.businessCategory) : undefined,
            servicesUsed: Array.isArray(data.servicesUsed)
              ? data.servicesUsed.map((s) => String(s)).filter(Boolean)
              : undefined,
            websiteUrl: data.websiteUrl ? String(data.websiteUrl) : undefined,
            socialProfileUrl: data.socialProfileUrl ? String(data.socialProfileUrl) : undefined,
            videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
            wouldRecommend:
              typeof data.wouldRecommend === 'boolean' ? data.wouldRecommend : undefined,
            review: String(data.review || ''),
            rating: Number(data.rating ?? 5),
            avatarUrl: data.avatarUrl ? String(data.avatarUrl) : undefined,
            verified: Boolean(data.verified),
            featured: typeof data.featured === 'boolean' ? data.featured : undefined,
            submissionId: data.submissionId ? String(data.submissionId) : undefined,
            createdAt: data.createdAt || null,
          });
        });
        loadedTestimonials.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        setTestimonials(loadedTestimonials);
      } catch (err) {
        console.warn('Testimonials read skipped:', err);
      }

      // 6. Industries & Business Categories (Firestore overrides & custom additions merged with defaults)
      try {
        const indSnap = await getDocs(
          query(collection(db, 'industries'), orderBy('sortOrder', 'asc'), limit(50))
        );
        if (!indSnap.empty) {
          const firestoreMap = new Map<string, IndustryCategoryItem>();
          indSnap.forEach((d) => {
            const data = d.data();
            firestoreMap.set(d.id, {
              id: d.id,
              title: String(data.title || ''),
              description: String(data.description || ''),
              iconKey: data.iconKey || 'other',
              logoUrl: data.logoUrl ? String(data.logoUrl) : undefined,
              sortOrder: Number(data.sortOrder ?? 0),
              source: 'firestore',
            });
          });
          const merged = DEFAULT_INDUSTRIES.map((def) => firestoreMap.get(def.id) ?? def);
          firestoreMap.forEach((val, key) => {
            if (!DEFAULT_INDUSTRIES.some((d) => d.id === key)) {
              merged.push(val);
            }
          });
          setIndustries(merged.sort((a, b) => a.sortOrder - b.sortOrder));
        } else {
          setIndustries(DEFAULT_INDUSTRIES);
        }
      } catch (err) {
        console.warn('Industries read fallback to defaults:', err);
      }

      // 7. Centralized Portfolio Performance Configuration (SQLite API with default fallback)
      try {
        const cfg = await fetchPortfolioPerformanceConfig();
        setPerformanceConfig(sanitizePortfolioPerformanceConfig(cfg));
      } catch (err) {
        console.warn('Performance config read fallback to defaults:', err);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  const loadInquiries = useCallback(async () => {
    if (!isAdmin) return;
    const path = 'inquiries';
    try {
      const snap = await getDocs(
        query(collection(db, path), orderBy('createdAt', 'desc'), limit(100))
      );
      const list: ConsultationInquiryItem[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          name: String(data.name || ''),
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          businessName: String(data.businessName || ''),
          serviceRequired: String(data.serviceRequired || ''),
          budget: data.budget ? String(data.budget) : undefined,
          message: String(data.message || ''),
          status: (data.status as ConsultationInquiryItem['status']) || 'new',
          createdAt: data.createdAt || null,
        });
      });
      setInquiries(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }, [isAdmin]);

  const loadReviewSubmissions = useCallback(async () => {
    if (!isAdmin) return;
    const path = 'review_submissions';
    try {
      const snap = await getDocs(
        query(collection(db, path), orderBy('createdAt', 'desc'), limit(100))
      );
      const list: ReviewSubmissionItem[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          clientName: String(data.clientName || ''),
          businessName: String(data.businessName || ''),
          email: String(data.email || ''),
          servicesUsed: Array.isArray(data.servicesUsed)
            ? data.servicesUsed.map((s) => String(s)).filter(Boolean)
            : [],
          rating: Number(data.rating ?? 5),
          review: String(data.review || ''),
          role: data.role ? String(data.role) : undefined,
          businessCategory: data.businessCategory ? String(data.businessCategory) : undefined,
          websiteUrl: data.websiteUrl ? String(data.websiteUrl) : undefined,
          socialProfileUrl: data.socialProfileUrl ? String(data.socialProfileUrl) : undefined,
          avatarUrl: data.avatarUrl ? String(data.avatarUrl) : undefined,
          videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
          wouldRecommend:
            typeof data.wouldRecommend === 'boolean' ? data.wouldRecommend : undefined,
          status: (data.status as ReviewSubmissionItem['status']) || 'pending',
          publishedTestimonialId: data.publishedTestimonialId
            ? String(data.publishedTestimonialId)
            : undefined,
          createdAt: data.createdAt || null,
          updatedAt: data.updatedAt || null,
        });
      });
      setReviewSubmissions(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }, [isAdmin]);

  const signInAdmin = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signOutAdmin = async () => {
    await firebaseSignOut(auth);
    setInquiries([]);
    setReviewSubmissions([]);
  };

  const submitInquiry = async (payload: {
    name: string;
    email: string;
    phone: string;
    businessName: string;
    serviceRequired: string;
    budget?: string;
    message: string;
  }) => {
    const path = 'inquiries';
    const docData: Record<string, unknown> = {
      name: payload.name.trim().slice(0, 100),
      email: payload.email.trim().slice(0, 120),
      phone: payload.phone.trim().slice(0, 30),
      businessName: payload.businessName.trim().slice(0, 120),
      serviceRequired: payload.serviceRequired.trim().slice(0, 100),
      message: payload.message.trim().slice(0, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
    };
    if (payload.budget && payload.budget.trim()) {
      docData.budget = payload.budget.trim().slice(0, 80);
    }
    try {
      await addDoc(collection(db, path), docData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const submitClientReview = async (payload: ClientReviewSubmitPayload) => {
    const path = 'review_submissions';
    const cleanServices = payload.servicesUsed
      .map((s) => s.trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 10);

    const docData: Record<string, unknown> = {
      clientName: payload.clientName.trim().slice(0, 100),
      businessName: payload.businessName.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 120),
      servicesUsed: cleanServices.length > 0 ? cleanServices : ['Other'],
      rating: Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5))),
      review: payload.review.trim().slice(0, 1200),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.role?.trim()) docData.role = payload.role.trim().slice(0, 100);
    if (payload.businessCategory?.trim()) {
      docData.businessCategory = payload.businessCategory.trim().slice(0, 100);
    }
    if (payload.websiteUrl?.trim()) docData.websiteUrl = payload.websiteUrl.trim().slice(0, 300);
    if (payload.socialProfileUrl?.trim()) {
      docData.socialProfileUrl = payload.socialProfileUrl.trim().slice(0, 300);
    }
    if (payload.avatarUrl?.trim()) docData.avatarUrl = payload.avatarUrl.trim().slice(0, 150000);
    if (payload.videoUrl?.trim()) docData.videoUrl = payload.videoUrl.trim().slice(0, 400);
    if (typeof payload.wouldRecommend === 'boolean') {
      docData.wouldRecommend = payload.wouldRecommend;
    }

    try {
      await addDoc(collection(db, path), docData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const saveProject = async (
    project: Omit<PortfolioProjectItem, 'id' | 'source'>,
    existingId?: string
  ) => {
    const path = 'portfolio_projects';
    const cleanPayload: Record<string, unknown> = {
      title: project.title.trim().slice(0, 140),
      category: project.category,
      mediaType: project.mediaType,
      url: project.url.trim().slice(0, 600),
      description: project.description.trim().slice(0, 1000),
      featured: Boolean(project.featured),
      sortOrder: Number(project.sortOrder) || 0,
      updatedAt: serverTimestamp(),
    };
    if (project.thumbnailUrl?.trim()) {
      cleanPayload.thumbnailUrl = project.thumbnailUrl.trim().slice(0, 800);
    }
    if (project.clientIndustry?.trim()) {
      cleanPayload.clientIndustry = project.clientIndustry.trim().slice(0, 120);
    }
    if (project.metricsSummary?.trim()) {
      cleanPayload.metricsSummary = project.metricsSummary.trim().slice(0, 240);
    }

    try {
      if (existingId) {
        const ref = doc(db, path, existingId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, cleanPayload);
        } else {
          await setDoc(ref, { ...cleanPayload, createdAt: serverTimestamp() });
        }
      } else {
        await addDoc(collection(db, path), {
          ...cleanPayload,
          createdAt: serverTimestamp(),
        });
      }
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const removeProject = async (id: string) => {
    const path = `portfolio_projects/${id}`;
    try {
      await deleteDoc(doc(db, 'portfolio_projects', id));
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveMetaAdsCase = async (
    item: Omit<MetaAdsCaseStudyItem, 'id' | 'source'>,
    existingId?: string
  ) => {
    const path = 'meta_ads_cases';
    const cleanPayload: Record<string, unknown> = {
      title: item.title.trim().slice(0, 160),
      industry: item.industry.trim().slice(0, 100),
      objective: item.objective.trim().slice(0, 240),
      strategy: item.strategy.trim().slice(0, 1200),
      execution: item.execution.trim().slice(0, 1200),
      resultsSummary: item.resultsSummary.trim().slice(0, 800),
      keyLearnings: item.keyLearnings.trim().slice(0, 800),
      primaryMetricLabel: item.primaryMetricLabel.trim().slice(0, 80),
      primaryMetricValue: item.primaryMetricValue.trim().slice(0, 60),
      sortOrder: Number(item.sortOrder) || 0,
      updatedAt: serverTimestamp(),
    };
    if (item.costPerResult?.trim()) cleanPayload.costPerResult = item.costPerResult.trim().slice(0, 60);
    if (item.totalReach?.trim()) cleanPayload.totalReach = item.totalReach.trim().slice(0, 60);
    if (item.totalSpend?.trim()) cleanPayload.totalSpend = item.totalSpend.trim().slice(0, 60);
    if (item.screenshotUrl?.trim()) cleanPayload.screenshotUrl = item.screenshotUrl.trim().slice(0, 800);

    try {
      if (existingId) {
        const ref = doc(db, path, existingId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, cleanPayload);
        } else {
          await setDoc(ref, { ...cleanPayload, createdAt: serverTimestamp() });
        }
      } else {
        await addDoc(collection(db, path), {
          ...cleanPayload,
          createdAt: serverTimestamp(),
        });
      }
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const removeMetaAdsCase = async (id: string) => {
    const path = `meta_ads_cases/${id}`;
    try {
      await deleteDoc(doc(db, 'meta_ads_cases', id));
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveTestimonial = async (
    item: Omit<TestimonialItem, 'id'>,
    existingId?: string
  ) => {
    const path = 'testimonials';
    const cleanPayload: Record<string, unknown> = {
      clientName: item.clientName.trim().slice(0, 100),
      businessName: item.businessName.trim().slice(0, 120),
      review: item.review.trim().slice(0, 1200),
      rating: Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5))),
      verified: Boolean(item.verified),
      updatedAt: serverTimestamp(),
    };
    if (item.role?.trim()) cleanPayload.role = item.role.trim().slice(0, 100);
    if (item.businessCategory?.trim()) {
      cleanPayload.businessCategory = item.businessCategory.trim().slice(0, 100);
    }
    if (Array.isArray(item.servicesUsed) && item.servicesUsed.length > 0) {
      cleanPayload.servicesUsed = item.servicesUsed
        .map((s) => s.trim().slice(0, 80))
        .filter(Boolean)
        .slice(0, 10);
    }
    if (item.websiteUrl?.trim()) cleanPayload.websiteUrl = item.websiteUrl.trim().slice(0, 300);
    if (item.socialProfileUrl?.trim()) {
      cleanPayload.socialProfileUrl = item.socialProfileUrl.trim().slice(0, 300);
    }
    if (item.videoUrl?.trim()) cleanPayload.videoUrl = item.videoUrl.trim().slice(0, 400);
    if (typeof item.wouldRecommend === 'boolean') {
      cleanPayload.wouldRecommend = item.wouldRecommend;
    }
    if (item.avatarUrl?.trim()) cleanPayload.avatarUrl = item.avatarUrl.trim().slice(0, 150000);
    if (typeof item.featured === 'boolean') cleanPayload.featured = item.featured;
    if (item.submissionId?.trim()) cleanPayload.submissionId = item.submissionId.trim().slice(0, 128);

    try {
      if (existingId) {
        await updateDoc(doc(db, path, existingId), cleanPayload);
      } else {
        await addDoc(collection(db, path), {
          ...cleanPayload,
          createdAt: serverTimestamp(),
        });
      }
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const removeTestimonial = async (id: string) => {
    const path = `testimonials/${id}`;
    try {
      await deleteDoc(doc(db, 'testimonials', id));
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const approveReviewSubmission = async (
    submission: ReviewSubmissionItem,
    options?: { verified?: boolean; featured?: boolean }
  ) => {
    const cleanServices = submission.servicesUsed
      .map((s) => s.trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 10);

    const publicPayload: Record<string, unknown> = {
      clientName: submission.clientName.trim().slice(0, 100),
      businessName: submission.businessName.trim().slice(0, 120),
      review: submission.review.trim().slice(0, 1200),
      rating: Math.min(5, Math.max(1, Math.round(Number(submission.rating) || 5))),
      verified: options?.verified ?? true,
      featured: options?.featured ?? false,
      submissionId: submission.id.slice(0, 128),
      updatedAt: serverTimestamp(),
    };
    if (submission.role?.trim()) publicPayload.role = submission.role.trim().slice(0, 100);
    if (submission.businessCategory?.trim()) {
      publicPayload.businessCategory = submission.businessCategory.trim().slice(0, 100);
    }
    if (cleanServices.length > 0) publicPayload.servicesUsed = cleanServices;
    if (submission.websiteUrl?.trim()) {
      publicPayload.websiteUrl = submission.websiteUrl.trim().slice(0, 300);
    }
    if (submission.socialProfileUrl?.trim()) {
      publicPayload.socialProfileUrl = submission.socialProfileUrl.trim().slice(0, 300);
    }
    if (submission.videoUrl?.trim()) publicPayload.videoUrl = submission.videoUrl.trim().slice(0, 400);
    if (typeof submission.wouldRecommend === 'boolean') {
      publicPayload.wouldRecommend = submission.wouldRecommend;
    }
    if (submission.avatarUrl?.trim()) {
      publicPayload.avatarUrl = submission.avatarUrl.trim().slice(0, 150000);
    }

    try {
      let publishedId = submission.publishedTestimonialId;
      if (publishedId) {
        const existingRef = doc(db, 'testimonials', publishedId);
        const snap = await getDoc(existingRef);
        if (snap.exists()) {
          await updateDoc(existingRef, publicPayload);
        } else {
          const created = await addDoc(collection(db, 'testimonials'), {
            ...publicPayload,
            createdAt: serverTimestamp(),
          });
          publishedId = created.id;
        }
      } else {
        const created = await addDoc(collection(db, 'testimonials'), {
          ...publicPayload,
          createdAt: serverTimestamp(),
        });
        publishedId = created.id;
      }

      await updateDoc(doc(db, 'review_submissions', submission.id), {
        status: 'approved',
        publishedTestimonialId: publishedId,
        updatedAt: serverTimestamp(),
      });

      setReviewSubmissions((prev) =>
        prev.map((item) =>
          item.id === submission.id
            ? { ...item, status: 'approved', publishedTestimonialId: publishedId }
            : item
        )
      );
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `review_submissions/${submission.id}`);
    }
  };

  const rejectReviewSubmission = async (id: string) => {
    const path = `review_submissions/${id}`;
    try {
      await updateDoc(doc(db, 'review_submissions', id), {
        status: 'rejected',
        updatedAt: serverTimestamp(),
      });
      setReviewSubmissions((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'rejected' } : item))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const removeReviewSubmission = async (id: string) => {
    const path = `review_submissions/${id}`;
    try {
      await deleteDoc(doc(db, 'review_submissions', id));
      setReviewSubmissions((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveService = async (service: ServiceOffering) => {
    const path = `services/${service.id}`;
    const payload = {
      slug: service.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 60),
      number: service.number.trim().slice(0, 8),
      title: service.title.trim().slice(0, 120),
      shortDescription: service.shortDescription.trim().slice(0, 500),
      detailedDescription: service.detailedDescription.trim().slice(0, 2000),
      includedItems: service.includedItems.filter(Boolean).slice(0, 16),
      benefits: service.benefits.filter(Boolean).slice(0, 12),
      deliverables: service.deliverables.filter(Boolean).slice(0, 12),
      sortOrder: Number(service.sortOrder) || 1,
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'services', service.id), payload);
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const saveIndustry = async (
    item: Omit<IndustryCategoryItem, 'id' | 'source'>,
    existingId?: string
  ) => {
    const path = 'industries';
    const cleanPayload: Record<string, unknown> = {
      title: item.title.trim().slice(0, 120),
      description: item.description.trim().slice(0, 600),
      iconKey: item.iconKey,
      logoUrl: (item.logoUrl || '').trim().slice(0, 150000),
      sortOrder: Math.max(0, Math.min(1000, Number(item.sortOrder) || 0)),
      updatedAt: serverTimestamp(),
    };

    try {
      if (existingId) {
        const ref = doc(db, path, existingId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, cleanPayload);
        } else {
          await setDoc(ref, { ...cleanPayload, createdAt: serverTimestamp() });
        }
      } else {
        await addDoc(collection(db, path), {
          ...cleanPayload,
          createdAt: serverTimestamp(),
        });
      }
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const removeIndustry = async (id: string) => {
    const path = `industries/${id}`;
    try {
      await deleteDoc(doc(db, 'industries', id));
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveProfile = async (profileData: SiteProfileData) => {
    const path = 'site_settings/profile';
    const payload: Record<string, unknown> = {
      name: profileData.name.trim().slice(0, 80),
      title: profileData.title.trim().slice(0, 140),
      headline: profileData.headline.trim().slice(0, 160),
      intro: profileData.intro.trim().slice(0, 1000),
      aboutBio: profileData.aboutBio.trim().slice(0, 2400),
      profilePhotoUrl: profileData.profilePhotoUrl.trim().slice(0, 150000),
      phone: profileData.phone.trim().slice(0, 30),
      email: profileData.email.trim().slice(0, 120),
      location: profileData.location.trim().slice(0, 120),
      instagramUrl: profileData.instagramUrl.trim().slice(0, 300),
      linkedinUrl: profileData.linkedinUrl.trim().slice(0, 300),
      facebookUrl: profileData.facebookUrl.trim().slice(0, 300),
      youtubeUrl: profileData.youtubeUrl.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'site_settings', 'profile'), payload);
      setProfile(profileData);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const updateInquiryStatus = async (
    id: string,
    status: ConsultationInquiryItem['status']
  ) => {
    const path = `inquiries/${id}`;
    try {
      await updateDoc(doc(db, 'inquiries', id), { status });
      setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const removeInquiry = async (id: string) => {
    const path = `inquiries/${id}`;
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      setInquiries((prev) => prev.filter((inq) => inq.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const savePerformanceConfig = async (
    nextConfig: Partial<PortfolioPerformanceConfig>
  ): Promise<PortfolioPerformanceConfig> => {
    const saved = await updatePortfolioPerformanceConfig(nextConfig);
    const normalized = sanitizePortfolioPerformanceConfig(saved);
    setPerformanceConfig(normalized);
    return normalized;
  };

  const resetPerformanceConfig = async (): Promise<PortfolioPerformanceConfig> => {
    const reset = await resetPortfolioPerformanceConfigApi();
    const normalized = sanitizePortfolioPerformanceConfig(reset);
    setPerformanceConfig(normalized);
    return normalized;
  };

  return (
    <PortfolioContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        loadingData,
        profile,
        services,
        projects,
        metaAdsCases,
        industries,
        testimonials,
        reviewSubmissions,
        inquiries,
        performanceConfig,
        performance,
        signInAdmin,
        signOutAdmin,
        refreshPublicData,
        loadInquiries,
        loadReviewSubmissions,
        savePerformanceConfig,
        resetPerformanceConfig,
        submitInquiry,
        submitClientReview,
        approveReviewSubmission,
        rejectReviewSubmission,
        removeReviewSubmission,
        saveProject,
        removeProject,
        saveMetaAdsCase,
        removeMetaAdsCase,
        saveTestimonial,
        removeTestimonial,
        saveService,
        saveIndustry,
        removeIndustry,
        saveProfile,
        updateInquiryStatus,
        removeInquiry,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within PortfolioProvider');
  }
  return ctx;
}
