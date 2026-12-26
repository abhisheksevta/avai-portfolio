import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  FolderPlus,
  Inbox,
  LogIn,
  LogOut,
  Megaphone,
  MessageSquareQuote,
  Pencil,
  Plus,
  ShieldAlert,
  Sliders,
  Sparkles,
  Star,
  ThumbsUp,
  Trash2,
  Upload,
  UserCircle2,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  INDUSTRY_ICON_OPTIONS,
  IndustryCategoryItem,
  IndustryIconKey,
  MediaType,
  PortfolioCategory,
  REVIEW_BUSINESS_CATEGORIES,
  REVIEW_SERVICE_OPTIONS,
  ReviewSubmissionItem,
  ServiceOffering,
  SiteProfileData,
  TestimonialItem,
  getInstagramEmbedUrl,
  getYouTubeEmbedUrl,
  isDirectVideoUrl,
} from '../data/portfolioData';
import { ADMIN_EMAIL } from '../firebase';
import { usePortfolio } from '../context/PortfolioContext';
import { SafeMediaImage } from './Interactive3DPrimitives';
import { IndustryIcon3D } from './IndustriesSection';
import { AdminPerformanceConfigPanel } from './AdminPerformanceConfigPanel';

type AdminTab =
  | 'inquiries'
  | 'performance'
  | 'projects'
  | 'meta_ads'
  | 'industries'
  | 'testimonials'
  | 'services'
  | 'profile';

const PROJECT_CATEGORIES: Exclude<PortfolioCategory, 'All Projects'>[] = [
  'Meta Ads',
  'Instagram Reels',
  'Video Editing',
  'AI Video',
  'Graphic Designs',
  'Carousel Designs',
  'Social Media Management',
  'Website Projects',
  'SEO Projects',
];

const MEDIA_TYPES: { value: MediaType; label: string }[] = [
  { value: 'instagram_embed', label: 'Instagram Reel / Post Embed' },
  { value: 'mp4_video', label: 'MP4 Video URL' },
  { value: 'youtube_video', label: 'YouTube Video / Short URL' },
  { value: 'image', label: 'Graphic / Screenshot Image URL' },
  { value: 'website_link', label: 'Live Website Link' },
  { value: 'social_profile', label: 'Social Media Account Link' },
  { value: 'seo_report', label: 'SEO Report / Case Link' },
];

export function AdminDashboard({ onClose }: { onClose: () => void }) {
  const {
    authReady,
    user,
    isAdmin,
    profile,
    services,
    projects,
    metaAdsCases,
    industries,
    testimonials,
    reviewSubmissions,
    inquiries,
    signInAdmin,
    signOutAdmin,
    loadInquiries,
    loadReviewSubmissions,
    saveProject,
    removeProject,
    saveMetaAdsCase,
    removeMetaAdsCase,
    saveTestimonial,
    removeTestimonial,
    approveReviewSubmission,
    rejectReviewSubmission,
    removeReviewSubmission,
    saveService,
    saveIndustry,
    removeIndustry,
    saveProfile,
    updateInquiryStatus,
    removeInquiry,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Project form state
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] =
    useState<Exclude<PortfolioCategory, 'All Projects'>>('Instagram Reels');
  const [projMediaType, setProjMediaType] = useState<MediaType>('instagram_embed');
  const [projUrl, setProjUrl] = useState('');
  const [projThumb, setProjThumb] = useState('');
  const [projIndustry, setProjIndustry] = useState('');
  const [projMetrics, setProjMetrics] = useState('');
  const [projDesc, setProjDesc] = useState('');

  // Meta Ads Case form state
  const [csTitle, setCsTitle] = useState('');
  const [csIndustry, setCsIndustry] = useState('');
  const [csObjective, setCsObjective] = useState('');
  const [csStrategy, setCsStrategy] = useState('');
  const [csExecution, setCsExecution] = useState('');
  const [csResults, setCsResults] = useState('');
  const [csLearnings, setCsLearnings] = useState('');
  const [csMetricLabel, setCsMetricLabel] = useState('Verified Meta Leads');
  const [csMetricValue, setCsMetricValue] = useState('');
  const [csCpl, setCsCpl] = useState('');
  const [csReach, setCsReach] = useState('');
  const [csSpend, setCsSpend] = useState('');
  const [csScreenshot, setCsScreenshot] = useState('');

  // Testimonial add / edit form state
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [tClient, setTClient] = useState('');
  const [tBusiness, setTBusiness] = useState('');
  const [tRole, setTRole] = useState('');
  const [tCategory, setTCategory] = useState('');
  const [tServices, setTServices] = useState<string[]>(['Meta Ads']);
  const [tWebsite, setTWebsite] = useState('');
  const [tSocial, setTSocial] = useState('');
  const [tAvatarUrl, setTAvatarUrl] = useState('');
  const [tVideoUrl, setTVideoUrl] = useState('');
  const [tRecommend, setTRecommend] = useState<boolean>(true);
  const [tFeatured, setTFeatured] = useState<boolean>(false);
  const [tReview, setTReview] = useState('');
  const [tRating, setTRating] = useState(5);
  const [submissionFilter, setSubmissionFilter] = useState<
    'all' | 'pending' | 'approved' | 'rejected'
  >('all');

  // Profile form state
  const [profileForm, setProfileForm] = useState<SiteProfileData>(profile);

  // Service editing state
  const [editingService, setEditingService] = useState<ServiceOffering | null>(null);

  // Industry add / edit form state
  const [editingIndustryId, setEditingIndustryId] = useState<string | null>(null);
  const [indTitle, setIndTitle] = useState('');
  const [indDesc, setIndDesc] = useState('');
  const [indIcon, setIndIcon] = useState<IndustryIconKey>('other');
  const [indLogoUrl, setIndLogoUrl] = useState('');
  const [indSortOrder, setIndSortOrder] = useState<number>(9);

  useEffect(() => {
    setProfileForm(profile);
  }, [profile]);

  useEffect(() => {
    if (isAdmin) {
      loadInquiries();
      loadReviewSubmissions();
    }
  }, [isAdmin, loadInquiries, loadReviewSubmissions]);

  const showToast = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 4000);
  };

  // Compress uploaded profile photo cleanly into a small JPEG data URL (< 120KB) for Firestore storage
  const handleProfilePhotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 540;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        if (compressed.length > 145000) {
          showToast('Image is too large even after compression. Please pick a smaller photo.');
          return;
        }
        setProfileForm((prev) => ({ ...prev, profilePhotoUrl: compressed }));
        showToast('Photo prepared! Click "Save Profile Changes" to publish it live.');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Smart auto-detection when pasting a portfolio media URL (MP4, Instagram, YouTube, Image/Drive)
  const handleProjectUrlChange = (raw: string) => {
    setProjUrl(raw);
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (isDirectVideoUrl(trimmed)) {
      setProjMediaType('mp4_video');
    } else if (getInstagramEmbedUrl(trimmed)) {
      setProjMediaType('instagram_embed');
    } else if (getYouTubeEmbedUrl(trimmed)) {
      setProjMediaType('youtube_video');
    } else if (/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(trimmed) || /drive\.google\.com/i.test(trimmed)) {
      setProjMediaType('image');
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projUrl.trim() || !projDesc.trim()) return;
    setBusy(true);
    try {
      await saveProject({
        title: projTitle,
        category: projCategory,
        mediaType: projMediaType,
        url: projUrl,
        thumbnailUrl: projThumb || undefined,
        clientIndustry: projIndustry || undefined,
        metricsSummary: projMetrics || undefined,
        description: projDesc,
        featured: true,
        sortOrder: 0,
      });
      setProjTitle('');
      setProjUrl('');
      setProjThumb('');
      setProjIndustry('');
      setProjMetrics('');
      setProjDesc('');
      showToast('Portfolio project published live.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddCaseStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csTitle.trim() || !csIndustry.trim() || !csResults.trim()) return;
    setBusy(true);
    try {
      await saveMetaAdsCase({
        title: csTitle,
        industry: csIndustry,
        objective: csObjective || 'Lead Generation & Performance Marketing',
        strategy: csStrategy || 'Targeted Meta Ads campaign structure.',
        execution: csExecution || 'Executed and optimized in Meta Ads Manager.',
        resultsSummary: csResults,
        keyLearnings: csLearnings || 'Data-driven creative and audience testing.',
        primaryMetricLabel: csMetricLabel || 'Results',
        primaryMetricValue: csMetricValue || 'Verified',
        costPerResult: csCpl || undefined,
        totalReach: csReach || undefined,
        totalSpend: csSpend || undefined,
        screenshotUrl: csScreenshot || undefined,
        sortOrder: 0,
      });
      setCsTitle('');
      setCsIndustry('');
      setCsObjective('');
      setCsStrategy('');
      setCsExecution('');
      setCsResults('');
      setCsLearnings('');
      setCsMetricValue('');
      setCsCpl('');
      setCsReach('');
      setCsSpend('');
      setCsScreenshot('');
      showToast('Meta Ads case study published live.');
    } finally {
      setBusy(false);
    }
  };

  const resetTestimonialForm = () => {
    setEditingTestimonialId(null);
    setTClient('');
    setTBusiness('');
    setTRole('');
    setTCategory('');
    setTServices(['Meta Ads']);
    setTWebsite('');
    setTSocial('');
    setTAvatarUrl('');
    setTVideoUrl('');
    setTRecommend(true);
    setTFeatured(false);
    setTReview('');
    setTRating(5);
  };

  const handleEditTestimonial = (item: TestimonialItem) => {
    setEditingTestimonialId(item.id);
    setTClient(item.clientName);
    setTBusiness(item.businessName);
    setTRole(item.role || '');
    setTCategory(item.businessCategory || '');
    setTServices(
      item.servicesUsed && item.servicesUsed.length > 0 ? item.servicesUsed : ['Meta Ads']
    );
    setTWebsite(item.websiteUrl || '');
    setTSocial(item.socialProfileUrl || '');
    setTAvatarUrl(item.avatarUrl || '');
    setTVideoUrl(item.videoUrl || '');
    setTRecommend(item.wouldRecommend ?? true);
    setTFeatured(Boolean(item.featured));
    setTReview(item.review);
    setTRating(item.rating);
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tClient.trim() || !tBusiness.trim() || tReview.trim().length < 10) return;
    setBusy(true);
    try {
      await saveTestimonial(
        {
          clientName: tClient,
          businessName: tBusiness,
          role: tRole || undefined,
          businessCategory: tCategory || undefined,
          servicesUsed: tServices.length > 0 ? tServices : undefined,
          websiteUrl: tWebsite || undefined,
          socialProfileUrl: tSocial || undefined,
          avatarUrl: tAvatarUrl || undefined,
          videoUrl: tVideoUrl || undefined,
          wouldRecommend: tRecommend,
          featured: tFeatured,
          review: tReview,
          rating: tRating,
          verified: true,
        },
        editingTestimonialId || undefined
      );
      showToast(
        editingTestimonialId
          ? 'Published testimonial updated live.'
          : 'Verified client testimonial added.'
      );
      resetTestimonialForm();
    } finally {
      setBusy(false);
    }
  };

  const handleApproveSubmission = async (
    sub: ReviewSubmissionItem,
    featured = false
  ) => {
    setBusy(true);
    try {
      await approveReviewSubmission(sub, { verified: true, featured });
      showToast(
        featured
          ? `Approved & featured review from ${sub.clientName}.`
          : `Approved & published review from ${sub.clientName}.`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRejectSubmission = async (sub: ReviewSubmissionItem) => {
    setBusy(true);
    try {
      await rejectReviewSubmission(sub.id);
      showToast(`Marked review from ${sub.clientName} as rejected.`);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleTestimonialFlag = async (
    item: TestimonialItem,
    field: 'verified' | 'featured'
  ) => {
    setBusy(true);
    try {
      await saveTestimonial(
        {
          ...item,
          [field]: !item[field],
        },
        item.id
      );
      showToast('Testimonial updated live.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveProfile(profileForm);
      showToast('Profile information updated live.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setBusy(true);
    try {
      await saveService(editingService);
      setEditingService(null);
      showToast('Service updated live.');
    } finally {
      setBusy(false);
    }
  };

  const resetIndustryForm = () => {
    setEditingIndustryId(null);
    setIndTitle('');
    setIndDesc('');
    setIndIcon('other');
    setIndLogoUrl('');
    setIndSortOrder(industries.length + 1);
  };

  const handleEditIndustry = (item: IndustryCategoryItem) => {
    setEditingIndustryId(item.id);
    setIndTitle(item.title);
    setIndDesc(item.description);
    setIndIcon(item.iconKey);
    setIndLogoUrl(item.logoUrl || '');
    setIndSortOrder(item.sortOrder);
  };

  const handleIndustryLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 280;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/png');
        const finalData =
          compressed.length > 140000 ? canvas.toDataURL('image/jpeg', 0.82) : compressed;
        if (finalData.length > 145000) {
          showToast('Logo image is too large even after compression. Please pick a smaller image.');
          return;
        }
        setIndLogoUrl(finalData);
        showToast('Logo prepared! Click Save to publish it on the industry card.');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveIndustry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (indTitle.trim().length < 2 || indDesc.trim().length < 10) {
      showToast('Please enter a title (2+ chars) and description (10+ chars).');
      return;
    }
    setBusy(true);
    try {
      await saveIndustry(
        {
          title: indTitle,
          description: indDesc,
          iconKey: indIcon,
          logoUrl: indLogoUrl,
          sortOrder: indSortOrder,
        },
        editingIndustryId || undefined
      );
      showToast(editingIndustryId ? 'Industry card updated live.' : 'New industry category added live.');
      resetIndustryForm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05050A] text-white">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 bg-[#080A16]/95 border-b border-purple-500/20 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 hover:border-purple-400 text-xs font-medium text-slate-200 hover:text-white cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio</span>
          </button>
          <span className="text-sm font-display font-semibold text-white truncate">
            Portfolio Admin Dashboard
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-400 truncate max-w-[200px]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={signOutAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 hover:border-red-400/60 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </header>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
        {!authReady ? (
          <div className="glass-surface rounded-2xl p-10 text-center text-sm text-slate-300">
            Checking authentication status...
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto glass-surface rounded-2xl p-8 text-center">
            <img
              src={BRAND_ASSETS.logoGlowPng}
              alt="Abhishek Logo"
              className="w-16 h-16 mx-auto mb-5 object-contain"
            />
            <h1 className="text-2xl font-display font-bold text-white mb-2">
              Admin Sign In
            </h1>
            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              Sign in with your authorized Google account ({ADMIN_EMAIL}) to manage consultation leads, add portfolio projects, upload your profile photo, and update services.
            </p>
            <button
              type="button"
              onClick={signInAdmin}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#9333EA] text-white text-sm font-semibold cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Google</span>
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="max-w-lg mx-auto glass-surface rounded-2xl p-8 text-center">
            <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto mb-4" />
            <h1 className="text-xl font-display font-bold text-white mb-2">
              Administrator Access Required
            </h1>
            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              You are signed in as <strong>{user.email}</strong>, which does not have administrator privileges for this portfolio. Please sign in with <strong>{ADMIN_EMAIL}</strong>.
            </p>
            <button
              type="button"
              onClick={signOutAdmin}
              className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-medium text-white cursor-pointer"
            >
              Switch Account
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {statusNotice && (
              <div
                role="status"
                className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/35 flex items-center gap-2.5 text-sm text-emerald-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{statusNotice}</span>
              </div>
            )}

            {/* Admin Section Tabs */}
            {(() => {
              const pendingReviewsCount = reviewSubmissions.filter(
                (s) => s.status === 'pending'
              ).length;
              const tabs = [
                { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: Inbox },
                { id: 'performance', label: 'Performance Model', icon: Sliders },
                { id: 'projects', label: `Portfolio (${projects.length})`, icon: FolderPlus },
                { id: 'meta_ads', label: `Meta Ads (${metaAdsCases.length})`, icon: Megaphone },
                { id: 'industries', label: `Industries (${industries.length})`, icon: Building2 },
                {
                  id: 'testimonials',
                  label:
                    pendingReviewsCount > 0
                      ? `Reviews (${testimonials.length} · ${pendingReviewsCount} pending)`
                      : `Reviews (${testimonials.length})`,
                  icon: MessageSquareQuote,
                },
                { id: 'services', label: `Services (${services.length})`, icon: Briefcase },
                { id: 'profile', label: 'Profile & Photo', icon: UserCircle2 },
              ] as const;

              return (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          activeTab === tab.id
                            ? 'bg-[#7C3AED] text-white'
                            : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })()}

            {/* TAB 1: CONSULTATION INQUIRIES */}
            {activeTab === 'inquiries' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-display font-semibold">Client Consultation Leads</h2>
                  <button
                    type="button"
                    onClick={loadInquiries}
                    className="text-xs text-[#D8B4FE] hover:text-white cursor-pointer"
                  >
                    Refresh Leads
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <div className="glass-surface rounded-2xl p-8 text-center text-sm text-slate-400">
                    No consultation inquiries yet. Submissions from the website contact form appear here immediately.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div key={inq.id} className="glass-surface rounded-xl p-5 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-base font-semibold text-white">
                              {inq.name}{' '}
                              <span className="text-xs font-normal text-slate-400">
                                · {inq.businessName}
                              </span>
                            </p>
                            <p className="text-xs text-[#D8B4FE] mt-0.5">
                              {inq.serviceRequired}
                              {inq.budget ? ` · Budget: ${inq.budget}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              aria-label="Inquiry status"
                              value={inq.status}
                              onChange={(e) =>
                                updateInquiryStatus(
                                  inq.id,
                                  e.target.value as 'new' | 'contacted' | 'qualified' | 'archived'
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="qualified">Qualified</option>
                              <option value="archived">Archived</option>
                            </select>
                            <button
                              type="button"
                              aria-label="Delete inquiry"
                              onClick={() => removeInquiry(inq.id)}
                              className="p-2 rounded-lg border border-white/10 hover:border-red-400/60 text-slate-400 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed">{inq.message}</p>
                        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/10 text-xs text-slate-400">
                          <a href={`mailto:${inq.email}`} className="hover:text-white">
                            Email: {inq.email}
                          </a>
                          <a
                            href={`https://wa.me/${inq.phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-400 hover:underline"
                          >
                            WhatsApp: {inq.phone}
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 1B: CENTRALIZED PERFORMANCE MODEL CONFIG */}
            {activeTab === 'performance' && (
              <AdminPerformanceConfigPanel onNotice={showToast} />
            )}

            {/* TAB 2: PORTFOLIO PROJECTS */}
            {activeTab === 'projects' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleAddProject}
                  className="lg:col-span-5 glass-surface rounded-2xl p-6 space-y-4"
                >
                  <h2 className="text-base font-display font-semibold flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#A855F7]" />
                    <span>Add New Portfolio Project</span>
                  </h2>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Project Title *</label>
                    <input
                      required
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      placeholder="e.g. Real Estate Lead Gen Reel or Client Website"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Category *</label>
                      <select
                        value={projCategory}
                        onChange={(e) =>
                          setProjCategory(
                            e.target.value as Exclude<PortfolioCategory, 'All Projects'>
                          )
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      >
                        {PROJECT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Media Type *</label>
                      <select
                        value={projMediaType}
                        onChange={(e) => setProjMediaType(e.target.value as MediaType)}
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      >
                        {MEDIA_TYPES.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      URL (Instagram Reel/Post, Direct MP4, YouTube, Google Drive / Image URL) *
                    </label>
                    <input
                      required
                      value={projUrl}
                      onChange={(e) => handleProjectUrlChange(e.target.value)}
                      placeholder="https://... (auto-detects MP4, Instagram, YouTube, or Image)"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Supports direct MP4 links, Instagram Reels/Posts, YouTube, Google Drive &amp; Dropbox share links inline.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Thumbnail / Cover Image URL (Optional — Google Drive or direct PNG/JPG)
                    </label>
                    <input
                      value={projThumb}
                      onChange={(e) => setProjThumb(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>

                  {(projThumb.trim() || (projMediaType === 'image' && projUrl.trim())) && (
                    <div className="rounded-xl overflow-hidden border border-purple-500/30 bg-[#080A16] aspect-[16/9]">
                      <SafeMediaImage
                        src={projThumb.trim() || projUrl.trim()}
                        alt="Live media preview"
                        fallbackTitle="Preview loading"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Client Industry</label>
                      <input
                        value={projIndustry}
                        onChange={(e) => setProjIndustry(e.target.value)}
                        placeholder="e.g. Hospitality"
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Result / Tagline</label>
                      <input
                        value={projMetrics}
                        onChange={(e) => setProjMetrics(e.target.value)}
                        placeholder="e.g. 500+ Leads"
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Description *</label>
                    <textarea
                      required
                      rows={3}
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                      placeholder="Short summary of your work on this project..."
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#9333EA] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {busy ? 'Saving...' : 'Publish Portfolio Project'}
                  </button>
                </form>

                <div className="lg:col-span-7 glass-surface rounded-2xl p-6 space-y-3 max-h-[680px] overflow-y-auto">
                  <h2 className="text-base font-display font-semibold mb-2">
                    Published Projects ({projects.length})
                  </h2>
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{p.title}</p>
                        <p className="text-xs text-slate-400 truncate">
                          {p.category} · {p.mediaType} ·{' '}
                          {p.source === 'firestore' ? 'Added via Admin' : 'Uploaded File Default'}
                        </p>
                      </div>
                      {p.source === 'firestore' && (
                        <button
                          type="button"
                          onClick={() => removeProject(p.id)}
                          aria-label={`Delete ${p.title}`}
                          className="p-2 rounded-lg border border-white/10 hover:border-red-400/60 text-slate-400 hover:text-red-300 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: META ADS CASE STUDIES */}
            {activeTab === 'meta_ads' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleAddCaseStudy}
                  className="lg:col-span-6 glass-surface rounded-2xl p-6 space-y-3"
                >
                  <h2 className="text-base font-display font-semibold">Add Meta Ads Case Study</h2>
                  <input
                    required
                    value={csTitle}
                    onChange={(e) => setCsTitle(e.target.value)}
                    placeholder="Case Study Title *"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      value={csIndustry}
                      onChange={(e) => setCsIndustry(e.target.value)}
                      placeholder="Client Industry *"
                      className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                    <input
                      required
                      value={csMetricValue}
                      onChange={(e) => setCsMetricValue(e.target.value)}
                      placeholder="Headline Metric (e.g. 850 Leads) *"
                      className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={csCpl}
                      onChange={(e) => setCsCpl(e.target.value)}
                      placeholder="Cost / Result"
                      className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                    <input
                      value={csReach}
                      onChange={(e) => setCsReach(e.target.value)}
                      placeholder="Total Reach"
                      className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                    <input
                      value={csSpend}
                      onChange={(e) => setCsSpend(e.target.value)}
                      placeholder="Ad Spend"
                      className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                  </div>
                  <input
                    value={csObjective}
                    onChange={(e) => setCsObjective(e.target.value)}
                    placeholder="Campaign Objective"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    value={csStrategy}
                    onChange={(e) => setCsStrategy(e.target.value)}
                    placeholder="Strategy"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    value={csExecution}
                    onChange={(e) => setCsExecution(e.target.value)}
                    placeholder="Campaign Execution"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                  />
                  <textarea
                    required
                    rows={2}
                    value={csResults}
                    onChange={(e) => setCsResults(e.target.value)}
                    placeholder="Actual Verified Results *"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                  />
                  <input
                    value={csLearnings}
                    onChange={(e) => setCsLearnings(e.target.value)}
                    placeholder="Key Learnings"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                  />
                  <input
                    value={csScreenshot}
                    onChange={(e) => setCsScreenshot(e.target.value)}
                    placeholder="Ads Manager Screenshot URL (Optional)"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#9333EA] text-white text-sm font-semibold cursor-pointer"
                  >
                    Publish Case Study
                  </button>
                </form>

                <div className="lg:col-span-6 glass-surface rounded-2xl p-6 space-y-3">
                  <h2 className="text-base font-display font-semibold">Active Case Studies</h2>
                  {metaAdsCases.map((cs) => (
                    <div
                      key={cs.id}
                      className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{cs.title}</p>
                        <p className="text-xs text-slate-400">
                          {cs.industry} · {cs.primaryMetricValue} ({cs.source})
                        </p>
                      </div>
                      {cs.source === 'firestore' && (
                        <button
                          type="button"
                          onClick={() => removeMetaAdsCase(cs.id)}
                          className="p-2 rounded-lg border border-white/10 hover:border-red-400/60 text-slate-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: TESTIMONIALS & CLIENT REVIEW MODERATION */}
            {activeTab === 'testimonials' && (
              <div className="space-y-6">
                {/* Moderation Queue from Public "Share Your Experience" Modal */}
                <div className="glass-surface rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-display font-semibold text-white">
                        Submitted Client Reviews ({reviewSubmissions.length})
                      </h2>
                      <p className="text-xs text-slate-400">
                        Approve authentic reviews to publish them publicly without exposing submitter emails.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {(['all', 'pending', 'approved', 'rejected'] as const).map((statusKey) => (
                        <button
                          key={statusKey}
                          type="button"
                          onClick={() => setSubmissionFilter(statusKey)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                            submissionFilter === statusKey
                              ? 'bg-[#7C3AED] text-white'
                              : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                          }`}
                        >
                          {statusKey}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={loadReviewSubmissions}
                        className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-[#D8B4FE] hover:text-white cursor-pointer"
                      >
                        Refresh
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const filteredSubs =
                      submissionFilter === 'all'
                        ? reviewSubmissions
                        : reviewSubmissions.filter((s) => s.status === submissionFilter);

                    if (filteredSubs.length === 0) {
                      return (
                        <p className="text-sm text-slate-400 py-2">
                          No {submissionFilter === 'all' ? '' : `${submissionFilter} `}client review submissions yet. Submissions from the &ldquo;Share Your Experience&rdquo; modal appear here immediately.
                        </p>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {filteredSubs.map((sub) => (
                          <div
                            key={sub.id}
                            className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                {sub.avatarUrl ? (
                                  <img
                                    src={sub.avatarUrl}
                                    alt={sub.clientName}
                                    className="w-10 h-10 rounded-full object-cover border border-purple-400/40 shrink-0"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-[#7C3AED]/25 border border-purple-400/40 flex items-center justify-center text-sm font-semibold text-white shrink-0">
                                    {sub.clientName.slice(0, 1).toUpperCase()}
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-white truncate">
                                    {sub.clientName}{' '}
                                    <span className="text-xs font-normal text-slate-400">
                                      · {sub.role ? `${sub.role}, ` : ''}
                                      {sub.businessName}
                                    </span>
                                  </p>
                                  <p className="text-xs text-[#D8B4FE] truncate">
                                    {sub.servicesUsed.join(', ')}
                                    {sub.businessCategory ? ` · ${sub.businessCategory}` : ''}
                                  </p>
                                </div>
                              </div>

                              <span
                                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase tracking-wide shrink-0 ${
                                  sub.status === 'approved'
                                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                    : sub.status === 'rejected'
                                    ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                                    : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                }`}
                              >
                                {sub.status}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-xs">
                              <span className="inline-flex items-center gap-1 text-[#D8B4FE]">
                                <Star className="w-3.5 h-3.5 fill-[#A855F7]" />
                                <span>{sub.rating} / 5</span>
                              </span>
                              <span className="text-slate-400">
                                Private Email: <strong className="text-slate-200">{sub.email}</strong>
                              </span>
                              {typeof sub.wouldRecommend === 'boolean' && (
                                <span
                                  className={
                                    sub.wouldRecommend ? 'text-emerald-300' : 'text-amber-300'
                                  }
                                >
                                  Recommends: {sub.wouldRecommend ? 'Yes' : 'No'}
                                </span>
                              )}
                            </div>

                            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-[#070812] p-3 rounded-lg border border-white/5">
                              &ldquo;{sub.review}&rdquo;
                            </p>

                            {(sub.websiteUrl || sub.socialProfileUrl || sub.videoUrl) && (
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                                {sub.websiteUrl && (
                                  <a
                                    href={sub.websiteUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 hover:text-[#D8B4FE]"
                                  >
                                    <span>Website</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                                {sub.socialProfileUrl && (
                                  <a
                                    href={sub.socialProfileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 hover:text-[#D8B4FE]"
                                  >
                                    <span>Social Profile</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                                {sub.videoUrl && (
                                  <a
                                    href={sub.videoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[#D8B4FE] hover:underline"
                                  >
                                    <Video className="w-3.5 h-3.5" />
                                    <span>Video Testimonial</span>
                                  </a>
                                )}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleApproveSubmission(sub, false)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{sub.status === 'approved' ? 'Re-Publish' : 'Approve & Publish'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleApproveSubmission(sub, true)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#9333EA] text-xs font-semibold text-white cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Approve &amp; Feature</span>
                              </button>
                              {sub.status !== 'rejected' && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleRejectSubmission(sub)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/40 hover:border-amber-300 text-xs text-amber-200 cursor-pointer"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>Reject</span>
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={busy}
                                aria-label="Delete submission"
                                onClick={() => removeReviewSubmission(sub.id)}
                                className="ml-auto p-1.5 rounded-lg border border-white/10 hover:border-red-400/60 text-slate-400 hover:text-red-300 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Add / Edit Verified Testimonial + Published Testimonials List */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={handleAddTestimonial}
                    className="lg:col-span-5 glass-surface rounded-2xl p-6 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-display font-semibold">
                        {editingTestimonialId ? 'Edit Published Review' : 'Add Verified Testimonial'}
                      </h2>
                      {editingTestimonialId && (
                        <button
                          type="button"
                          onClick={resetTestimonialForm}
                          className="text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <input
                      required
                      value={tClient}
                      onChange={(e) => setTClient(e.target.value)}
                      placeholder="Client Full Name *"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                    <input
                      required
                      value={tBusiness}
                      onChange={(e) => setTBusiness(e.target.value)}
                      placeholder="Business / Brand Name *"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={tRole}
                        onChange={(e) => setTRole(e.target.value)}
                        placeholder="Designation (e.g. Founder)"
                        className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                      />
                      <select
                        value={tCategory}
                        onChange={(e) => setTCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      >
                        <option value="">Business Category (Optional)</option>
                        {REVIEW_BUSINESS_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <p className="text-xs text-slate-300 mb-1.5">Services Used</p>
                      <div className="flex flex-wrap gap-1.5">
                        {REVIEW_SERVICE_OPTIONS.map((svc) => {
                          const active = tServices.includes(svc);
                          return (
                            <button
                              key={svc}
                              type="button"
                              onClick={() =>
                                setTServices((prev) =>
                                  prev.includes(svc)
                                    ? prev.filter((item) => item !== svc)
                                    : [...prev, svc]
                                )
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                                active
                                  ? 'bg-[#7C3AED]/30 border-[#A855F7] text-white'
                                  : 'bg-[#070812] border-white/15 text-slate-400'
                              }`}
                            >
                              {active && <Check className="w-3 h-3" />}
                              <span>{svc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 items-center">
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Rating (1–5)</label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={tRating}
                          onChange={(e) => setTRating(Number(e.target.value))}
                          className="w-24 px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                        />
                      </div>
                      <div className="space-y-1.5 pt-3">
                        <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tFeatured}
                            onChange={(e) => setTFeatured(e.target.checked)}
                          />
                          <span>Featured Testimonial</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tRecommend}
                            onChange={(e) => setTRecommend(e.target.checked)}
                          />
                          <span>Recommends Services</span>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={tWebsite}
                        onChange={(e) => setTWebsite(e.target.value)}
                        placeholder="Website URL (Optional)"
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      />
                      <input
                        value={tSocial}
                        onChange={(e) => setTSocial(e.target.value)}
                        placeholder="Instagram / LinkedIn URL"
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={tAvatarUrl}
                        onChange={(e) => setTAvatarUrl(e.target.value)}
                        placeholder="Client Photo URL (Optional)"
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      />
                      <input
                        value={tVideoUrl}
                        onChange={(e) => setTVideoUrl(e.target.value)}
                        placeholder="Video Testimonial URL"
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      />
                    </div>
                    <textarea
                      required
                      rows={4}
                      value={tReview}
                      onChange={(e) => setTReview(e.target.value)}
                      placeholder="Client's genuine review (min 10 characters) *"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#9333EA] text-white text-sm font-semibold cursor-pointer"
                    >
                      {editingTestimonialId ? 'Update Published Review' : 'Publish Verified Review'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 glass-surface rounded-2xl p-6 space-y-3">
                    <h2 className="text-base font-display font-semibold">
                      Published Reviews ({testimonials.length})
                    </h2>
                    {testimonials.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        No published testimonials yet. Approve client review submissions above or add a verified review on the left.
                      </p>
                    ) : (
                      testimonials.map((t) => (
                        <div
                          key={t.id}
                          className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-white flex flex-wrap items-center gap-2">
                                <span>
                                  {t.clientName} · <span className="text-slate-400">{t.businessName}</span>
                                </span>
                                {t.featured && (
                                  <span className="text-[10px] font-mono text-[#D8B4FE] bg-[#7C3AED]/25 px-2 py-0.5 rounded">
                                    FEATURED
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-[#D8B4FE]/90 mt-0.5">
                                {t.rating}/5 ★
                                {t.businessCategory ? ` · ${t.businessCategory}` : ''}
                                {t.servicesUsed && t.servicesUsed.length > 0
                                  ? ` · ${t.servicesUsed.join(', ')}`
                                  : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                title="Toggle Featured"
                                onClick={() => handleToggleTestimonialFlag(t, 'featured')}
                                className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                                  t.featured
                                    ? 'border-[#A855F7] text-[#D8B4FE] bg-[#7C3AED]/20'
                                    : 'border-white/10 text-slate-400 hover:text-white'
                                }`}
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Toggle Verified"
                                onClick={() => handleToggleTestimonialFlag(t, 'verified')}
                                className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                                  t.verified
                                    ? 'border-emerald-400/50 text-emerald-300 bg-emerald-500/15'
                                    : 'border-white/10 text-slate-400 hover:text-white'
                                }`}
                              >
                                <BadgeCheck className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Edit testimonial"
                                onClick={() => handleEditTestimonial(t)}
                                className="p-1.5 rounded-lg border border-white/10 hover:border-purple-400 text-slate-400 hover:text-white cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Delete testimonial"
                                onClick={() => removeTestimonial(t.id)}
                                className="p-1.5 rounded-lg border border-white/10 hover:border-red-400/60 text-slate-400 hover:text-red-300 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-300">{t.review}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: SERVICES */}
            {activeTab === 'services' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 glass-surface rounded-2xl p-6 space-y-2.5">
                  <h2 className="text-base font-display font-semibold mb-3">
                    Select a Service to Edit
                  </h2>
                  {services.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => setEditingService({ ...svc })}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        editingService?.id === svc.id
                          ? 'bg-[#7C3AED]/20 border-[#A855F7]'
                          : 'bg-white/[0.02] border-white/10 hover:border-purple-400/40'
                      }`}
                    >
                      <p className="text-xs font-mono text-[#D8B4FE]">{svc.number}</p>
                      <p className="text-sm font-semibold text-white">{svc.title}</p>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-7 glass-surface rounded-2xl p-6">
                  {editingService ? (
                    <form onSubmit={handleSaveService} className="space-y-4">
                      <h3 className="text-base font-display font-semibold">
                        Edit: {editingService.title}
                      </h3>
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Service Title</label>
                        <input
                          required
                          value={editingService.title}
                          onChange={(e) =>
                            setEditingService({ ...editingService, title: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Short Description</label>
                        <textarea
                          required
                          rows={2}
                          value={editingService.shortDescription}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              shortDescription: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          Detailed Description
                        </label>
                        <textarea
                          required
                          rows={4}
                          value={editingService.detailedDescription}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              detailedDescription: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          Key Deliverables (one per line)
                        </label>
                        <textarea
                          rows={4}
                          value={editingService.deliverables.join('\n')}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              deliverables: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#9333EA] text-white text-sm font-semibold cursor-pointer"
                      >
                        Save Service Changes
                      </button>
                    </form>
                  ) : (
                    <p className="text-sm text-slate-400">
                      Choose any service on the left to update its description or deliverables live.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5B: INDUSTRIES & BUSINESS CATEGORIES */}
            {activeTab === 'industries' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveIndustry}
                  className="lg:col-span-5 glass-surface rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-display font-semibold flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[#A855F7]" />
                      <span>
                        {editingIndustryId ? 'Edit Industry Category' : 'Add New Industry Category'}
                      </span>
                    </h2>
                    {editingIndustryId && (
                      <button
                        type="button"
                        onClick={resetIndustryForm}
                        className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Cancel Edit</span>
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Industry Title *</label>
                    <input
                      required
                      minLength={2}
                      maxLength={120}
                      value={indTitle}
                      onChange={(e) => setIndTitle(e.target.value)}
                      placeholder="e.g. Healthcare & Clinics"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Description *</label>
                    <textarea
                      required
                      minLength={10}
                      maxLength={600}
                      rows={3}
                      value={indDesc}
                      onChange={(e) => setIndDesc(e.target.value)}
                      placeholder="Describe the marketing support provided for this industry..."
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">3D Icon Style</label>
                      <select
                        value={indIcon}
                        onChange={(e) => setIndIcon(e.target.value as IndustryIconKey)}
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      >
                        {INDUSTRY_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Display Order</label>
                      <input
                        type="number"
                        min={0}
                        max={1000}
                        value={indSortOrder}
                        onChange={(e) => setIndSortOrder(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl neon-medallion flex items-center justify-center shrink-0 overflow-hidden">
                        {indLogoUrl.trim() ? (
                          <SafeMediaImage
                            src={indLogoUrl}
                            alt="Industry logo preview"
                            fallbackTitle="Logo"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <IndustryIcon3D iconKey={indIcon} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-white">
                          Optional Real Logo / Visual
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Upload a brand logo or leave empty to show the glowing 3D industry icon.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleIndustryLogoFile}
                          className="sr-only"
                        />
                      </label>
                      {indLogoUrl.trim() && (
                        <button
                          type="button"
                          onClick={() => setIndLogoUrl('')}
                          className="px-3 py-1.5 rounded-lg border border-white/15 hover:border-red-400/50 text-xs text-slate-300 hover:text-red-300 cursor-pointer"
                        >
                          Remove Logo
                        </button>
                      )}
                    </div>

                    <input
                      value={indLogoUrl.startsWith('data:') ? '' : indLogoUrl}
                      onChange={(e) => setIndLogoUrl(e.target.value)}
                      placeholder="Or paste a direct image URL (https://...)"
                      className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#9333EA] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {busy
                      ? 'Saving...'
                      : editingIndustryId
                        ? 'Save Industry Changes'
                        : 'Add Industry Category'}
                  </button>
                </form>

                <div className="lg:col-span-7 glass-surface rounded-2xl p-6 space-y-3 max-h-[680px] overflow-y-auto">
                  <h2 className="text-base font-display font-semibold mb-2">
                    Manage Industry Cards ({industries.length})
                  </h2>
                  {industries.map((ind) => (
                    <div
                      key={ind.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                        editingIndustryId === ind.id
                          ? 'bg-[#7C3AED]/15 border-[#A855F7]'
                          : 'bg-white/[0.02] border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg neon-medallion flex items-center justify-center shrink-0 overflow-hidden">
                          {ind.logoUrl?.trim() ? (
                            <SafeMediaImage
                              src={ind.logoUrl}
                              alt={ind.title}
                              fallbackTitle={ind.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <IndustryIcon3D iconKey={ind.iconKey} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{ind.title}</p>
                          <p className="text-xs text-slate-400 line-clamp-1">{ind.description}</p>
                          <p className="text-[11px] text-[#D8B4FE]/80 mt-0.5">
                            Order #{ind.sortOrder} ·{' '}
                            {ind.source === 'firestore' ? 'Saved in Cloud' : 'Default Category'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditIndustry(ind)}
                          aria-label={`Edit ${ind.title}`}
                          className="p-2 rounded-lg border border-white/10 hover:border-purple-400/60 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {ind.source === 'firestore' && (
                          <button
                            type="button"
                            onClick={() => {
                              if (editingIndustryId === ind.id) resetIndustryForm();
                              removeIndustry(ind.id);
                              showToast('Industry entry removed.');
                            }}
                            aria-label={`Delete ${ind.title}`}
                            className="p-2 rounded-lg border border-white/10 hover:border-red-400/60 text-slate-400 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: PROFILE & REAL PHOTOGRAPH UPLOAD */}
            {activeTab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="glass-surface rounded-2xl p-6 sm:p-8 max-w-3xl space-y-5"
              >
                <h2 className="text-lg font-display font-semibold">
                  Profile Information &amp; Headshot Upload
                </h2>

                <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-4 rounded-xl bg-white/[0.02] border border-white/10">
                  {profileForm.profilePhotoUrl ? (
                    <img
                      src={profileForm.profilePhotoUrl}
                      alt="Profile Preview"
                      className="w-20 h-20 rounded-xl object-cover border border-purple-400/40 shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-[#0B0D1D] border border-dashed border-purple-400/40 flex items-center justify-center text-xs text-slate-400 text-center p-2 shrink-0">
                      No Photo
                    </div>
                  )}
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-white">
                      Upload Your Professional Profile Photograph
                    </p>
                    <p className="text-xs text-slate-400">
                      Automatically resized and saved directly so your real photo appears in the Hero and About sections.
                    </p>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose Image File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePhotoFile}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Display Name</label>
                    <input
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Professional Title</label>
                    <input
                      value={profileForm.title}
                      onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">Hero Headline</label>
                  <input
                    value={profileForm.headline}
                    onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">Hero Short Introduction</label>
                  <textarea
                    rows={3}
                    value={profileForm.intro}
                    onChange={(e) => setProfileForm({ ...profileForm, intro: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">About Me Bio</label>
                  <textarea
                    rows={4}
                    value={profileForm.aboutBio}
                    onChange={(e) => setProfileForm({ ...profileForm, aboutBio: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Phone / WhatsApp</label>
                    <input
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Email</label>
                    <input
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Location</label>
                    <input
                      value={profileForm.location}
                      onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Instagram URL</label>
                    <input
                      value={profileForm.instagramUrl}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, instagramUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">LinkedIn URL</label>
                    <input
                      value={profileForm.linkedinUrl}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, linkedinUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Facebook URL (Optional)</label>
                    <input
                      value={profileForm.facebookUrl}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, facebookUrl: e.target.value })
                      }
                      placeholder="https://facebook.com/..."
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">YouTube URL (Optional)</label>
                    <input
                      value={profileForm.youtubeUrl}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, youtubeUrl: e.target.value })
                      }
                      placeholder="https://youtube.com/..."
                      className="w-full px-3.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#9333EA] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
