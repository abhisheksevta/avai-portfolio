import {
  computePortfolioPerformance,
  DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG,
  type ComputedPortfolioPerformance,
} from './portfolioPerformanceConfig';
import { resolvePortfolioMediaUrl } from './mediaConfig';

// ============================================================================
// VERIFIED PORTFOLIO DATA MODULE (ABHISHEK – DIGITAL MARKETING SPECIALIST)
// Preserves 100% of real uploaded portfolio media, services, industries,
// client-specific case studies, and brand assets. Portfolio-level projections
// read dynamically from portfolioPerformanceConfig.ts.
// ============================================================================

export type PortfolioCategory =
  | 'All Projects'
  | 'Meta Ads'
  | 'Graphic Designs'
  | 'Carousel Designs'
  | 'Instagram Reels'
  | 'Video Editing'
  | 'AI Video'
  | 'Social Media Management'
  | 'Website Projects'
  | 'SEO Projects';

export type MediaType =
  | 'instagram_embed'
  | 'mp4_video'
  | 'youtube_video'
  | 'image'
  | 'website_link'
  | 'social_profile'
  | 'seo_report';

export type IndustryIconKey =
  | 'vastu'
  | 'astrology'
  | 'immigration'
  | 'education'
  | 'wellness'
  | 'cafe'
  | 'real_estate'
  | 'other'
  | 'briefcase'
  | 'globe'
  | 'heart'
  | 'building';

export interface SiteProfileData {
  name: string;
  title: string;
  headline: string;
  intro: string;
  aboutBio: string;
  profilePhotoUrl: string;
  phone: string;
  email: string;
  location: string;
  instagramUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
}

export interface ServiceOffering {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  includedItems: string[];
  benefits: string[];
  deliverables: string[];
  sortOrder: number;
}

export interface PortfolioProjectItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'All Projects'>;
  mediaType: MediaType;
  url: string;
  externalUrl?: string;
  thumbnailUrl?: string;
  avatarUrl?: string;
  description: string;
  clientIndustry?: string;
  metricsSummary?: string;
  featured: boolean;
  sortOrder: number;
  source: 'uploaded' | 'uploaded_default' | 'firestore';
}

export interface MetaAdsCaseStudyItem {
  id: string;
  title: string;
  industry: string;
  objective: string;
  strategy: string;
  execution: string;
  resultsSummary: string;
  keyLearnings: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  costPerResult?: string;
  totalReach?: string;
  totalSpend?: string;
  screenshotUrl?: string;
  screenshotLabel?: string;
  sortOrder: number;
  source: 'uploaded' | 'uploaded_default' | 'firestore';
}

export interface IndustryCategoryItem {
  id: string;
  title: string;
  description: string;
  iconKey: IndustryIconKey;
  logoUrl?: string;
  sortOrder: number;
  source: 'default' | 'firestore';
}

export const REVIEW_SERVICE_OPTIONS = [
  'Meta Ads',
  'Social Media Management',
  'Video Editing',
  'Graphic Designing',
  'SEO',
  'Website Designing',
  'Content Writing',
  'Other',
] as const;

export const REVIEW_BUSINESS_CATEGORIES = [
  'Education & Coaching',
  'Immigration & Visa Consultancy',
  'Vastu Consultants',
  'Astrologers',
  'Healers & Wellness',
  'Cafes & Restaurants',
  'Real Estate',
  'Other Professional Services',
] as const;

export interface TestimonialItem {
  id: string;
  clientName: string;
  businessName: string;
  role?: string;
  businessCategory?: string;
  servicesUsed?: string[];
  websiteUrl?: string;
  socialProfileUrl?: string;
  videoUrl?: string;
  wouldRecommend?: boolean;
  review: string;
  rating: number;
  avatarUrl?: string;
  verified: boolean;
  featured?: boolean;
  submissionId?: string;
  createdAt?: unknown;
}

export interface ReviewSubmissionItem {
  id: string;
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
  status: 'pending' | 'approved' | 'rejected';
  publishedTestimonialId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ConsultationInquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  serviceRequired: string;
  budget?: string;
  message: string;
  status: 'new' | 'contacted' | 'qualified' | 'archived';
  createdAt?: unknown;
}

export interface PortfolioMetricCard {
  label: string;
  displayValue: string;
  value: number;
  suffix: string;
  detail: string;
  badge: 'Experience' | 'Projected';
}

export function buildPortfolioHighlightMetrics(
  computed: ComputedPortfolioPerformance
): PortfolioMetricCard[] {
  const cfg = computed.config;
  return [
    {
      label: 'Years of Experience',
      displayValue: computed.formatted.experienceYears,
      value: cfg.experienceYears,
      suffix: '+',
      detail: 'Digital marketing, Meta Ads & creative production since 2022',
      badge: 'Experience',
    },
    {
      label: 'Clients Served',
      displayValue: computed.formatted.clientsServed,
      value: cfg.clientsServed,
      suffix: '+',
      detail: 'Multi-industry Indian & international businesses supported',
      badge: 'Experience',
    },
    {
      label: 'Campaign Experience',
      displayValue: computed.formatted.campaignExperience,
      value: cfg.campaignExperience,
      suffix: '+',
      detail: 'Stated cumulative Meta Ads campaigns managed across accounts',
      badge: 'Experience',
    },
    {
      label: 'Projected Ad Investment',
      displayValue: computed.formatted.totalSpendShort,
      value: Math.round(computed.totalAdvertisingSpend / 100_000) / 100,
      suffix: ' Cr',
      detail: `Planning model (${cfg.clientsServed} clients × ${computed.formatted.monthlySpendPerClient}/mo × ${cfg.activeMonthsAssumption} mo)`,
      badge: 'Projected',
    },
    {
      label: 'Projected Meta Leads',
      displayValue: computed.formatted.projectedLeads,
      value: cfg.projectedLeads,
      suffix: '',
      detail: `Projected weighted CPL ${computed.formatted.leadGenCpl} on ${computed.formatted.leadGenSpendShort} lead budget`,
      badge: 'Projected',
    },
  ];
}

const DEFAULT_COMPUTED_PERF = computePortfolioPerformance(DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG);
export const VERIFIED_METRICS: PortfolioMetricCard[] =
  buildPortfolioHighlightMetrics(DEFAULT_COMPUTED_PERF);

export const BRAND_ASSETS = {
  "logoGlowPng": "/assets/aistudio/Transparent_Background_Glow_PNG_df5ce900.png",
  "logoMasterJpg": "/assets/aistudio/02_Logo_Master_2048_e76d76e9.jpg",
  "appIcon512": "/assets/aistudio/Website_App_Icon_512x512_ccb38479.png",
  "heroPortraitPng": "/assets/aistudio/Stylized_Portrait_of_a_Confident_Man_008b1b50.png",
  "aboutPortraitPng": "/assets/aistudio/Stylized_Portrait_of_a_Confident_Man_008b1b50.png",
  "ctaPortraitPng": "/assets/aistudio/Stylized_Portrait_of_a_Confident_Man_008b1b50.png",
  "heroPortraitCutout": "/assets/aistudio/Stylized_Portrait_of_a_Confident_Man_008b1b50.png",
  "aboutPortraitHalo": "/assets/aistudio/Stylized_Portrait_of_a_Confident_Man_008b1b50.png",
  "rawPhoto1": "/assets/aistudio/Stylized_Portrait_of_a_Confident_Man_008b1b50.png",
  "rawPhoto2": "/assets/aistudio/Stylized_Portrait_of_a_Confident_Man_008b1b50.png",
  "metaAdsPdf": resolvePortfolioMediaUrl("/assets/aistudio/Meta_ads_portfolio__0ced3e24.pdf"),
  "metaAdsScreenshots": [
    {
      "page": 1,
      "title": "Immigration & Study Abroad — Active & 2025 Lead Campaigns",
      "url": resolvePortfolioMediaUrl("/assets/meta-ads/page-1.webp")
    },
    {
      "page": 2,
      "title": "Immigration & Study Abroad — Scale Lead & 5.9M Reach Campaigns",
      "url": resolvePortfolioMediaUrl("/assets/meta-ads/page-2.webp")
    },
    {
      "page": 3,
      "title": "Mobile Application Installation — 33 Ad Sets Performance",
      "url": resolvePortfolioMediaUrl("/assets/meta-ads/page-3.webp")
    },
    {
      "page": 4,
      "title": "Website Course Purchase & Coaching Awareness Campaigns",
      "url": resolvePortfolioMediaUrl("/assets/meta-ads/page-4.webp")
    },
    {
      "page": 5,
      "title": "Cafe & Local Hospitality — Instagram Profile Visits & Offers",
      "url": resolvePortfolioMediaUrl("/assets/meta-ads/page-5.webp")
    }
  ]
};

export const DEFAULT_PROFILE: SiteProfileData = {
  "name": "Abhishek",
  "title": "Digital Marketing Specialist",
  "headline": "I Help Brands Grow Online.",
  "intro": "Strategic Digital Marketing, Performance Meta Ads, Social Media Management & Creative Content with 4+ years of hands-on experience driving measurable business results.",
  "aboutBio": "My professional journey started in 2022 with social media management, and over the past 4+ years I have expanded across Meta advertising, graphic designing, video editing, content writing, SEO, and website designing. Alongside hands-on marketing and creative production, I spent 2 years working as a Manager overseeing team coordination, task allocation, workflow planning, and delivery quality. My approach blends creativity, strategic planning, consistency, and measurable performance to help Indian and international businesses grow digitally.",
  "profilePhotoUrl": "/assets/aistudio/Stylized_Portrait_of_a_Confident_Man_008b1b50.png",
  "phone": "+91 9351738265",
  "email": "abhisheksevta12@gmail.com",
  "location": "Sri Ganganagar, Rajasthan, India",
  "instagramUrl": "https://www.instagram.com/abhishek__verma._/",
  "linkedinUrl": "https://www.linkedin.com/in/abhishek-verma-34b701277/",
  "facebookUrl": "",
  "youtubeUrl": ""
};

export const CAREER_TIMELINE = [
  {
    "year": "2022",
    "title": "Social Media, Meta Ads & Graphic Design",
    "detail": "Launched digital marketing practice across Instagram management, Facebook/Instagram advertising, and social creative design."
  },
  {
    "year": "2023",
    "title": "Video Editing, Reels & Motion Production",
    "detail": "Expanded into high-retention Reels, Shorts, Premiere Pro, After Effects, and promotional video production."
  },
  {
    "year": "2024",
    "title": "Company Manager, Copywriting & Multi-Million Reach",
    "detail": "Led team workflows, task allocation, and content writing while scaling immigration and education Meta Ads past 10M+ reach."
  },
  {
    "year": "2025 – Present",
    "title": "Full-Stack Digital Growth, SEO & Web Design",
    "detail": "Delivering unified performance campaigns, AI-assisted video, local/technical SEO, and conversion-focused business websites."
  }
];

export const EXPERIENCE_PROGRESS_BARS = [
  {
    "label": "Meta Ads & Performance Marketing",
    "tenure": "4+ Years",
    "percent": 96
  },
  {
    "label": "Social Media Management",
    "tenure": "4+ Years",
    "percent": 96
  },
  {
    "label": "Graphic & Carousel Designing",
    "tenure": "4+ Years",
    "percent": 94
  },
  {
    "label": "Video Editing & Instagram Reels",
    "tenure": "3+ Years",
    "percent": 86
  },
  {
    "label": "Content Writing & Ad Copywriting",
    "tenure": "2 Years",
    "percent": 78
  },
  {
    "label": "Team & Workflow Management",
    "tenure": "2 Years",
    "percent": 82
  }
];

export const EXPERIENCE_MATRIX = [
  {
    "area": "Social Media Management",
    "duration": "4+ Years",
    "startYear": "2022 – Present",
    "focus": "Account strategy, monthly calendars, scheduling, brand growth"
  },
  {
    "area": "Meta Ads Management",
    "duration": "4+ Years",
    "startYear": "2022 – Present",
    "focus": "Lead generation, app installs, course sales, local traffic & reach"
  },
  {
    "area": "Graphic Designing",
    "duration": "4+ Years",
    "startYear": "2022 – Present",
    "focus": "Social creatives, carousels, ad visuals, banners & brand graphics"
  },
  {
    "area": "Video Editing & Reels",
    "duration": "3+ Years",
    "startYear": "2023 – Present",
    "focus": "Reels, Shorts, motion graphics, subtitles, promotional & AI video"
  },
  {
    "area": "Content Writing",
    "duration": "2 Years",
    "startYear": "2024 – Present",
    "focus": "Ad copywriting, hooks, captions, promotional scripts"
  },
  {
    "area": "Team Management",
    "duration": "2 Years",
    "startYear": "Company Manager",
    "focus": "Team leadership, task allocation, workflow & performance tracking"
  }
];

export const EDUCATION_HISTORY = [
  {
    "degree": "Bachelor of Commerce (B.Com)",
    "level": "Graduation"
  },
  {
    "degree": "Senior Secondary Education",
    "level": "12th Standard"
  },
  {
    "degree": "Secondary Education",
    "level": "10th Standard"
  }
];

export const SKILLS_GROUPS = [
  {
    "category": "Digital Marketing & Meta Ads",
    "items": [
      "Digital Marketing Strategy",
      "Facebook & Instagram Ads",
      "Meta Ads Campaign Management",
      "Lead Generation & Conversion",
      "Audience Research & Targeting",
      "Campaign Optimization",
      "Performance Marketing"
    ]
  },
  {
    "category": "Social Media Management",
    "items": [
      "Social Media Account Management",
      "Content Planning & Strategy",
      "Social Media Growth",
      "Community Management",
      "Content Scheduling",
      "Brand Development"
    ]
  },
  {
    "category": "Creative & Content Production",
    "items": [
      "Graphic Designing",
      "Video Editing",
      "Reels & Short-Form Video Production",
      "Creative Ad Design",
      "Content Writing & Copywriting",
      "Promotional Content Creation"
    ]
  },
  {
    "category": "Management, SEO & Web",
    "items": [
      "Team Management & Leadership",
      "Task Allocation & Workflow Planning",
      "Client Communication",
      "Search Engine Optimization (SEO)",
      "Local SEO & Google Business Profile",
      "Website Designing"
    ]
  }
];

export const TOOLS_GROUPS = [
  {
    "group": "Advertising & Analytics",
    "tools": [
      "Meta Ads Manager",
      "Meta Business Suite",
      "Meta Business Manager",
      "Meta Ads Reporting & Analytics"
    ]
  },
  {
    "group": "Graphic Designing",
    "tools": [
      "Adobe Photoshop",
      "Adobe Illustrator",
      "Canva"
    ]
  },
  {
    "group": "Video Editing & Motion",
    "tools": [
      "Adobe Premiere Pro",
      "Adobe After Effects",
      "Filmora",
      "CapCut"
    ]
  },
  {
    "group": "SEO, Web & Productivity",
    "tools": [
      "Google Search Console",
      "Google Analytics",
      "Google Business Profile",
      "WordPress",
      "Google Gemini",
      "Google Workspace"
    ]
  }
];

export const DEFAULT_SERVICES: ServiceOffering[] = [
  {
    "id": "meta-ads",
    "slug": "meta-ads",
    "number": "01",
    "title": "Meta Ads Management",
    "shortDescription": "Strategic Facebook and Instagram advertising campaigns built to reach your ideal audience, generate quality leads, increase sales, and scale brand visibility.",
    "detailedDescription": "My Meta Ads services focus on creating, managing, and optimizing advertising campaigns that deliver measurable business results. From lead generation and app installations to website course sales and local awareness, every campaign structure is tailored around your exact business objective and cost-per-result benchmarks.",
    "includedItems": [
      "Facebook & Instagram Ads Management",
      "Lead Generation Campaigns",
      "Sales & Conversion Campaigns",
      "Brand Awareness Campaigns",
      "Audience Research & Targeting",
      "Custom & Retargeting Audiences",
      "Ad Creative Strategy",
      "Campaign Optimization & Budget Monitoring"
    ],
    "benefits": [
      "Reach your ideal target audience accurately",
      "Generate qualified, trackable business leads",
      "Increase brand visibility with efficient CPMs",
      "Make transparent, data-backed marketing decisions"
    ],
    "deliverables": [
      "Campaign strategy & funnel planning",
      "Full Meta Ads Manager setup & tracking",
      "Audience research & custom targeting",
      "Ad copywriting & creative direction",
      "Ongoing monitoring, optimization & reporting"
    ],
    "sortOrder": 1
  },
  {
    "id": "social-media-management",
    "slug": "social-media-management",
    "number": "02",
    "title": "Social Media Management",
    "shortDescription": "End-to-end Instagram and Facebook management that builds a consistent brand presence, strengthens audience engagement, and grows business profiles organically.",
    "detailedDescription": "I manage and develop business profiles across Instagram and Facebook through structured content strategies aligned with your brand voice and industry. From monthly content calendars and visual grids to captions, hashtag research, scheduling, and monthly analytics, I run the full social workflow.",
    "includedItems": [
      "Instagram Account Management",
      "Facebook Page Management",
      "Social Media Strategy & Profile Optimization",
      "Monthly Content Calendar & Planning",
      "Post & Reel Scheduling",
      "Caption Writing & Hashtag Research",
      "Audience Engagement & Performance Analysis"
    ],
    "benefits": [
      "Consistent, trustworthy online brand identity",
      "Reliable publishing cadence without internal hassle",
      "Higher audience engagement and profile discovery",
      "Clear monthly visibility into account performance"
    ],
    "deliverables": [
      "Custom social media strategy",
      "Monthly content calendar",
      "Branded social media post designs",
      "Reels & short-form video content (as agreed)",
      "Captions, hashtags, scheduling & monthly report"
    ],
    "sortOrder": 2
  },
  {
    "id": "video-editing",
    "slug": "video-editing",
    "number": "03",
    "title": "Video Editing & Reels",
    "shortDescription": "High-retention editing for Instagram Reels, YouTube Shorts, ad creatives, and promotional videos with motion graphics, crisp subtitles, and sound design.",
    "detailedDescription": "I transform raw footage and brand concepts into engaging short-form and promotional videos built for modern social feeds. Using Adobe Premiere Pro, After Effects, CapCut, and AI video workflows, every edit is paced for retention with clean transitions, animated typography, color grading, and balanced audio.",
    "includedItems": [
      "Instagram Reels & YouTube Shorts Editing",
      "Promotional & Social Media Ad Videos",
      "Corporate & Business Videos",
      "AI-Assisted Creative Video Production",
      "Motion Graphics & Animated Titles",
      "Subtitle & Caption Editing",
      "Sound Effects, Background Music & Color Grading"
    ],
    "benefits": [
      "Stronger viewer retention across Reels and Shorts",
      "Higher-converting video ad creatives for Meta Ads",
      "Polished, consistent visual presentation",
      "Platform-ready aspect ratios and export quality"
    ],
    "deliverables": [
      "Final edited high-resolution video files",
      "Social-ready vertical & widescreen formats",
      "Synced subtitles & kinetic captions",
      "Motion graphics, transitions & audio mix"
    ],
    "sortOrder": 3
  },
  {
    "id": "graphic-designing",
    "slug": "graphic-designing",
    "number": "04",
    "title": "Graphic Designing",
    "shortDescription": "Brand-focused social media posts, Instagram carousels, Meta ad creatives, banners, thumbnails, and promotional visuals crafted for attention and clarity.",
    "detailedDescription": "My graphic design workflow delivers cohesive marketing visuals that clearly communicate your offer while reinforcing brand identity. Built in Adobe Photoshop, Adobe Illustrator, and Canva, every asset is tailored to your campaign goals and audience.",
    "includedItems": [
      "Social Media Post Designing",
      "Instagram Carousel Designing",
      "Facebook & Instagram Ad Creatives",
      "Promotional Banners & Business Posters",
      "YouTube Thumbnails",
      "Festival & Campaign Creatives",
      "Brand Identity & Presentation Graphics"
    ],
    "benefits": [
      "Professional visual appearance across every touchpoint",
      "Scroll-stopping ad creatives that improve click-throughs",
      "Consistent brand colors, layout, and typography",
      "Clear presentation of complex services and offers"
    ],
    "deliverables": [
      "High-resolution PNG/JPG assets",
      "Social media post & multi-slide carousel sets",
      "Performance ad creative variations",
      "Custom banner sizes & editable files (where agreed)"
    ],
    "sortOrder": 4
  },
  {
    "id": "seo",
    "slug": "seo",
    "number": "05",
    "title": "Search Engine Optimization (SEO)",
    "shortDescription": "Practical on-page, technical, and local SEO strategies including Google Business Profile optimization to strengthen search visibility and organic traffic.",
    "detailedDescription": "My SEO service focuses on sustainable organic discoverability. I research high-intent keywords, audit website structure, optimize metadata and internal linking, and strengthen local search signals through Google Business Profile optimization and Search Console tracking.",
    "includedItems": [
      "SEO Strategy, Keyword Research & Website Audit",
      "On-Page & Off-Page SEO",
      "Technical SEO Basics & Internal Linking",
      "Meta Title, Description & Content Optimization",
      "Local SEO & Google Business Profile Optimization",
      "Search Performance Monitoring (GSC & GA)"
    ],
    "benefits": [
      "Stronger visibility for relevant customer searches",
      "Long-term organic traffic without paying per click",
      "Improved local discovery on Google Search & Maps",
      "Cleaner site structure and user experience"
    ],
    "deliverables": [
      "Initial SEO audit & keyword research report",
      "On-page & metadata optimization sheet",
      "Local SEO & Google Business Profile setup",
      "Ongoing search performance reports"
    ],
    "sortOrder": 5
  },
  {
    "id": "website-designing",
    "slug": "website-designing",
    "number": "06",
    "title": "Website Designing",
    "shortDescription": "Modern, mobile-responsive business websites, landing pages, and personal portfolios designed to build credibility and convert visitors into inquiries.",
    "detailedDescription": "I design clean, responsive, and user-friendly websites structured around your business goals. Whether you need a high-converting campaign landing page, a service-based company site, or a personal brand portfolio, every build includes lead capture forms, WhatsApp integration, and foundational on-page SEO.",
    "includedItems": [
      "Business & Service-Based Website Designing",
      "Personal Portfolio & High-Converting Landing Pages",
      "Mobile-First Responsive UI/UX Design",
      "Contact Form & WhatsApp Lead Integration",
      "Basic On-Page SEO & Content Placement",
      "Website Updates & Maintenance (as agreed)"
    ],
    "benefits": [
      "Credible 24/7 digital storefront for your brand",
      "Smooth browsing on desktop, tablet, and mobile",
      "Direct lead capture via forms and WhatsApp",
      "Centralized hub for ads, social, and search traffic"
    ],
    "deliverables": [
      "Custom responsive website design & layout",
      "Homepage, Services, About & Contact pages",
      "Lead form & WhatsApp click-to-chat integration",
      "Basic SEO setup & deployment support"
    ],
    "sortOrder": 6
  }
];

export const DEFAULT_META_ADS_CASES: MetaAdsCaseStudyItem[] = [
  {
    "id": "case-immigration-leads",
    "title": "Multi-Country Immigration & Study Abroad Lead Engine",
    "industry": "Immigration & Study Abroad Consultancy",
    "objective": "Generate high-intent visa, study abroad, and overseas hiring leads across UK, Australia, Canada, USA, and Schengen markets while building brand recall.",
    "strategy": "Segmented campaigns by destination country and visa intent (UK Work, Schengen, Australia, Canada PR, USA Study) instead of grouping budgets into one broad campaign. Paired high-volume Lead Form funnels with low-CPM regional awareness campaigns to warm audiences.",
    "execution": "Deployed 28+ dedicated lead-generation campaigns alongside multi-million reach brand awareness flights with 7-day click attribution, daily budget pacing (₹500–₹3,000/day), and continuous cost-per-lead pruning.",
    "resultsSummary": "Generated 4,691+ verified Meta Leads across documented campaigns—including 2,329 UK leads at ₹54.88 CPL, 292 Schengen leads at ₹40.60 CPL, and 119 Europe leads at ₹33.52 CPL—plus 5.92M reach on a single ₹22,307 awareness campaign (₹3.77 per 1,000 reach).",
    "keyLearnings": "Country-specific ad copy and qualification questions drastically lowered CPL on UK & Schengen funnels (₹33–₹55) compared to broader study-abroad targeting.",
    "primaryMetricLabel": "Verified Meta Leads",
    "primaryMetricValue": "4,691+",
    "costPerResult": "₹33.52 – ₹58.41 CPL (UK/EU)",
    "totalReach": "7.45M+ Combined Reach",
    "totalSpend": "₹3.6L+ Documented Spend",
    "screenshotUrl": "/assets/meta-ads/page-1.webp",
    "screenshotLabel": "Uploaded Meta Ads Manager Report (Pages 1–2)",
    "sortOrder": 1,
    "source": "uploaded"
  },
  {
    "id": "case-app-install",
    "title": "Low-Cost Mobile Application Installation & Video Reach",
    "industry": "Mobile Application Promotion",
    "objective": "Drive cost-efficient mobile app installations and video ThruPlays across 33 ad sets while maintaining broad account reach.",
    "strategy": "Combined direct Mobile App Install conversion ad sets with ultra-low-cost Awareness and ThruPlay video ad sets to maximize installs per rupee and build retargeting pools.",
    "execution": "Managed 33 active ad sets across app promotion, sales, and awareness objectives, iterating creatives to push Cost Per Install down from ₹40.04 to ₹7.92–₹10.30.",
    "resultsSummary": "Delivered 3,783,210 total account reach and 6,079,146 total impressions on ₹57,539.91 total spend—including 898 installs at ₹10.30 CPI, 211 installs at ₹7.92 CPI, and 46,025 video ThruPlays at ₹0.02 each.",
    "keyLearnings": "Testing multiple ad set creative angles unlocked sub-₹11 app installs while ₹0.02 ThruPlay video ads fueled cheap top-of-funnel discovery.",
    "primaryMetricLabel": "Total Impressions",
    "primaryMetricValue": "6.07M",
    "costPerResult": "₹7.92 – ₹10.30 / Install",
    "totalReach": "3,783,210 Reach",
    "totalSpend": "₹57,539.91 (33 Ad Sets)",
    "screenshotUrl": "/assets/meta-ads/page-3.webp",
    "screenshotLabel": "Uploaded Meta Ads Manager Report (Page 3)",
    "sortOrder": 2,
    "source": "uploaded"
  },
  {
    "id": "case-course-purchase",
    "title": "Direct Website Course Sales & Coaching Lead Funnel",
    "industry": "Online Courses & Education Coaching",
    "objective": "Drive direct website purchases for ₹99–₹199 masterclass/course offers and generate WhatsApp/Messaging inquiries for offline coaching batches.",
    "strategy": "Structured a full-funnel system combining masterclass/healing awareness campaigns (₹1.50–₹3.80 per 1K reach) with pixel-tracked Website Purchase campaigns and Messaging Conversation ads for regional offline courses.",
    "execution": "Optimized landing-page conversion campaigns with 1-day/7-day attribution alongside festival-timed (Diwali & Independence Day) awareness and messaging flights.",
    "resultsSummary": "Generated 188 verified Website Purchases on the ₹199 landing page campaign at ₹124.55 per purchase (₹23,414.74 spend), 643+ messaging conversations starting at ₹9.74/conversation, and 8.57M+ awareness reach across coaching flights.",
    "keyLearnings": "Low-ticket landing page offers convert profitably on Meta when paired with warm masterclass awareness audiences at under ₹2 per 1,000 reach.",
    "primaryMetricLabel": "Website Purchases",
    "primaryMetricValue": "199+",
    "costPerResult": "₹124.55 / Purchase",
    "totalReach": "9.08M+ Combined Reach",
    "totalSpend": "₹26,673+ (Purchase Acct)",
    "screenshotUrl": "/assets/meta-ads/page-4.webp",
    "screenshotLabel": "Uploaded Meta Ads Manager Report (Page 4)",
    "sortOrder": 3,
    "source": "uploaded"
  },
  {
    "id": "case-cafe-hospitality",
    "title": "Hyper-Local Cafe Traffic, Profile Visits & Seasonal Offers",
    "industry": "Cafe & Food Hospitality",
    "objective": "Attract local footfall and Instagram profile discovery for menu items, seasonal offers (Valentine Day, Holi, Christmas, New Year), and weekend promotions on modest daily budgets (₹200–₹500/day).",
    "strategy": "Hyper-targeted local city radii with appetizing menu creatives (Momos, Rasgulla, Rasmalai, Chaap) split between Instagram Profile Visit traffic campaigns and local Awareness campaigns.",
    "execution": "Ran 14 timely seasonal and dish-focused campaigns with tight daily budgets (₹200–₹300/day), keeping Cost Per Instagram Profile Visit consistently near ₹1.",
    "resultsSummary": "Generated 4,872+ verified Instagram Profile Visits across 9 traffic campaigns (₹0.92–₹1.80 per visit—including 1,389 visits on Valentine Day at ₹1.46 and 1,087 visits at ₹1.03) plus 321,614 local awareness reach.",
    "keyLearnings": "Dish-specific visual hooks and festival timing allow local hospitality brands to dominate city-level Instagram attention even on ₹200–₹300/day budgets.",
    "primaryMetricLabel": "IG Profile Visits",
    "primaryMetricValue": "4,872+",
    "costPerResult": "₹0.92 – ₹1.46 / Visit",
    "totalReach": "810K+ Local Reach",
    "totalSpend": "₹200 – ₹500 / Day Budgets",
    "screenshotUrl": "/assets/meta-ads/page-5.webp",
    "screenshotLabel": "Uploaded Meta Ads Manager Report (Page 5)",
    "sortOrder": 4,
    "source": "uploaded"
  }
];

export const DEFAULT_PORTFOLIO_PROJECTS: PortfolioProjectItem[] = [
  {
    "id": "meta-proj-1",
    "title": "Immigration & Study Abroad Meta Ads Dashboard",
    "category": "Meta Ads",
    "mediaType": "image",
    "url": "/assets/meta-ads/page-1.webp",
    "thumbnailUrl": "/assets/meta-ads/page-1.webp",
    "externalUrl": resolvePortfolioMediaUrl("/assets/aistudio/Meta_ads_portfolio__0ced3e24.pdf"),
    "description": "Verified Meta Ads Manager lead-generation campaigns across UK, Australia, Canada, USA, and Europe markets with CPL as low as ₹33.52.",
    "clientIndustry": "Immigration & Study Abroad",
    "metricsSummary": "4,691+ Meta Leads · ₹33.52–₹58.41 Core CPL",
    "featured": true,
    "sortOrder": 1,
    "source": "uploaded"
  },
  {
    "id": "meta-proj-5",
    "title": "Immigration Scale Leads & 5.92M Awareness Report",
    "category": "Meta Ads",
    "mediaType": "image",
    "url": "/assets/meta-ads/page-2.webp",
    "thumbnailUrl": "/assets/meta-ads/page-2.webp",
    "externalUrl": resolvePortfolioMediaUrl("/assets/aistudio/Meta_ads_portfolio__0ced3e24.pdf"),
    "description": "Scale immigration lead generation delivering 2,329 UK leads at ₹54.88 CPL alongside a 5.92M reach brand awareness campaign at ₹3.77 per 1K reach.",
    "clientIndustry": "Immigration & Study Abroad",
    "metricsSummary": "5.92M Single-Campaign Reach · 2,329 UK Leads",
    "featured": true,
    "sortOrder": 2,
    "source": "uploaded"
  },
  {
    "id": "meta-proj-2",
    "title": "Mobile App Installation Ads Performance",
    "category": "Meta Ads",
    "mediaType": "image",
    "url": "/assets/meta-ads/page-3.webp",
    "thumbnailUrl": "/assets/meta-ads/page-3.webp",
    "externalUrl": resolvePortfolioMediaUrl("/assets/aistudio/Meta_ads_portfolio__0ced3e24.pdf"),
    "description": "33 ad sets driving low-cost mobile app installations (₹7.92–₹10.30/install), 46,025 ThruPlays at ₹0.02, and 6.07M impressions.",
    "clientIndustry": "Mobile App Promotion",
    "metricsSummary": "3.78M Reach · ₹7.92 Best CPI",
    "featured": true,
    "sortOrder": 3,
    "source": "uploaded"
  },
  {
    "id": "meta-proj-3",
    "title": "Website Course Purchase & Education Funnel",
    "category": "Meta Ads",
    "mediaType": "image",
    "url": "/assets/meta-ads/page-4.webp",
    "thumbnailUrl": "/assets/meta-ads/page-4.webp",
    "externalUrl": resolvePortfolioMediaUrl("/assets/aistudio/Meta_ads_portfolio__0ced3e24.pdf"),
    "description": "Direct ₹199 course landing page sales generating 188 verified website purchases at ₹124.55 plus multi-million coaching awareness reach.",
    "clientIndustry": "EdTech & Coaching",
    "metricsSummary": "188 Website Purchases · ₹124.55 CPA",
    "featured": true,
    "sortOrder": 4,
    "source": "uploaded"
  },
  {
    "id": "meta-proj-4",
    "title": "Cafe & Hospitality Local Instagram Traffic Ads",
    "category": "Meta Ads",
    "mediaType": "image",
    "url": "/assets/meta-ads/page-5.webp",
    "thumbnailUrl": "/assets/meta-ads/page-5.webp",
    "externalUrl": resolvePortfolioMediaUrl("/assets/aistudio/Meta_ads_portfolio__0ced3e24.pdf"),
    "description": "Seasonal and menu-driven local Instagram profile visit campaigns achieving ₹0.92–₹1.46 per profile visit on ₹200–₹300/day budgets.",
    "clientIndustry": "Cafe & Hospitality",
    "metricsSummary": "4,872+ IG Visits · ₹1.03 Avg Visit Cost",
    "featured": false,
    "sortOrder": 5,
    "source": "uploaded"
  },
  {
    "id": "gfx-1",
    "title": "Mahabharata Storytelling Carousel (@smittiichatturvedi)",
    "category": "Carousel Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-1.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-1.webp",
    "externalUrl": "https://www.instagram.com/p/DbetbzHGAdW/",
    "avatarUrl": "/assets/portfolio/avatars/smittiichatturvedi.webp",
    "description": "10-slide storytelling Instagram carousel designed for @smittiichatturvedi with dramatic visual hierarchy, serif typography, and swipe prompts.",
    "clientIndustry": "@smittiichatturvedi · Carousel Design",
    "metricsSummary": "10-Slide Carousel · Published on Instagram",
    "featured": true,
    "sortOrder": 6,
    "source": "uploaded"
  },
  {
    "id": "gfx-7",
    "title": "South-West Zone Vastu Infographic (@aasttha.apg.sahyogi)",
    "category": "Graphic Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-7.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-7.webp",
    "externalUrl": "https://www.instagram.com/p/DgF3xy2Sit-/",
    "avatarUrl": "/assets/portfolio/avatars/aasttha.apg.sahyogi.webp",
    "description": "Educational Vastu social media poster designed for Aasttha Mallik featuring custom portrait integration, golden highlights, and icon callouts.",
    "clientIndustry": "@aasttha.apg.sahyogi · Vastu Consultant",
    "metricsSummary": "High-Res Poster · Published on Instagram",
    "featured": true,
    "sortOrder": 7,
    "source": "uploaded"
  },
  {
    "id": "gfx-2",
    "title": "Ketu Spiritual Insights Carousel (@smittiichatturvedi)",
    "category": "Carousel Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-2.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-2.webp",
    "externalUrl": "https://www.instagram.com/p/Dbwya1ymBW-/",
    "avatarUrl": "/assets/portfolio/avatars/smittiichatturvedi.webp",
    "description": "Astrology & spiritual insight carousel creative designed for feed clarity, atmospheric composition, and high save-rate readability.",
    "clientIndustry": "@smittiichatturvedi · Carousel Design",
    "metricsSummary": "Carousel Creative · Published on Instagram",
    "featured": true,
    "sortOrder": 8,
    "source": "uploaded"
  },
  {
    "id": "gfx-3",
    "title": "Rahu Desire & Focus Carousel (@smittiichatturvedi)",
    "category": "Carousel Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-3.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-3.webp",
    "externalUrl": "https://www.instagram.com/p/DcJUgqzmK8n/",
    "avatarUrl": "/assets/portfolio/avatars/smittiichatturvedi.webp",
    "description": "Multi-slide editorial carousel crafted for swipe-through storytelling and cohesive Instagram grid aesthetics.",
    "clientIndustry": "@smittiichatturvedi · Carousel Design",
    "metricsSummary": "Carousel Creative · Published on Instagram",
    "featured": true,
    "sortOrder": 9,
    "source": "uploaded"
  },
  {
    "id": "gfx-4",
    "title": "Brand Advisory Social Graphic (@vikramm.apg.sahyogi)",
    "category": "Graphic Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-4.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-4.webp",
    "externalUrl": "https://www.instagram.com/p/Df8xugcSsKh/",
    "avatarUrl": "/assets/portfolio/avatars/vikramm.apg.sahyogi.webp",
    "description": "High-impact social visual designed for @vikramm.apg.sahyogi combining clean layout balance, portrait framing, and sharp messaging.",
    "clientIndustry": "@vikramm.apg.sahyogi · Brand Creative",
    "metricsSummary": "Social Creative · Published on Instagram",
    "featured": false,
    "sortOrder": 10,
    "source": "uploaded"
  },
  {
    "id": "gfx-5",
    "title": "Promotional Carousel Design (@vikramm.apg.sahyogi)",
    "category": "Carousel Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-5.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-5.webp",
    "externalUrl": "https://www.instagram.com/p/DfG-hrVEuBz/",
    "avatarUrl": "/assets/portfolio/avatars/vikramm.apg.sahyogi.webp",
    "description": "Visual communication carousel asset designed for Instagram and Facebook promotional calendars.",
    "clientIndustry": "@vikramm.apg.sahyogi · Social Media Design",
    "metricsSummary": "Carousel Creative · Published on Instagram",
    "featured": false,
    "sortOrder": 11,
    "source": "uploaded"
  },
  {
    "id": "gfx-6",
    "title": "Educational Brand Carousel (@vikramm.apg.sahyogi)",
    "category": "Carousel Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-6.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-6.webp",
    "externalUrl": "https://www.instagram.com/p/De35wh7lIsd/",
    "avatarUrl": "/assets/portfolio/avatars/vikramm.apg.sahyogi.webp",
    "description": "Clean typographic layout and branded graphic system created for educational consultation posts.",
    "clientIndustry": "@vikramm.apg.sahyogi · Carousel Design",
    "metricsSummary": "Carousel Creative · Published on Instagram",
    "featured": false,
    "sortOrder": 12,
    "source": "uploaded"
  },
  {
    "id": "gfx-8",
    "title": "Vastu Brand Identity Poster (@aasttha.apg.sahyogi)",
    "category": "Graphic Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-8.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-8.webp",
    "externalUrl": "https://www.instagram.com/p/DgDRf_RhtM-/",
    "avatarUrl": "/assets/portfolio/avatars/aasttha.apg.sahyogi.webp",
    "description": "Branded Instagram creative maintaining crisp spacing, visual harmony, and premium consultation positioning.",
    "clientIndustry": "@aasttha.apg.sahyogi · Brand Identity",
    "metricsSummary": "High-Res Poster · Published on Instagram",
    "featured": false,
    "sortOrder": 13,
    "source": "uploaded"
  },
  {
    "id": "gfx-9",
    "title": "Editorial Vastu Guide Poster (@aasttha.apg.sahyogi)",
    "category": "Graphic Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-9.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-9.webp",
    "externalUrl": "https://www.instagram.com/p/Df_gBBkhKkI/",
    "avatarUrl": "/assets/portfolio/avatars/aasttha.apg.sahyogi.webp",
    "description": "Structured graphic design asset created in Photoshop/Illustrator for business audience engagement.",
    "clientIndustry": "@aasttha.apg.sahyogi · Editorial Design",
    "metricsSummary": "High-Res Poster · Published on Instagram",
    "featured": false,
    "sortOrder": 14,
    "source": "uploaded"
  },
  {
    "id": "gfx-10",
    "title": "Consultation Marketing Poster (@aasttha.apg.sahyogi)",
    "category": "Graphic Designs",
    "mediaType": "image",
    "url": "/assets/portfolio/graphics/gfx-10.webp",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-10.webp",
    "externalUrl": "https://www.instagram.com/p/Df1fTX7vPA1/",
    "avatarUrl": "/assets/portfolio/avatars/aasttha.apg.sahyogi.webp",
    "description": "Polished promotional graphic designed to pair seamlessly with paid and organic social distribution.",
    "clientIndustry": "@aasttha.apg.sahyogi · Digital Advertising",
    "metricsSummary": "High-Res Poster · Published on Instagram",
    "featured": false,
    "sortOrder": 15,
    "source": "uploaded"
  },
  {
    "id": "reel-1",
    "title": "Factory Vastu Visit — Saharanpur (@aasttha.apg.sahyogi)",
    "category": "Instagram Reels",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-1.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-1.webp",
    "externalUrl": "https://www.instagram.com/p/DgBo3K7BEOT/",
    "avatarUrl": "/assets/portfolio/avatars/aasttha.apg.sahyogi.webp",
    "description": "Dynamic Instagram Reel edited with punchy pacing, bold title design, sound mix, and cinematic color polish.",
    "clientIndustry": "@aasttha.apg.sahyogi · Reel Production",
    "metricsSummary": "Inline MP4 Reel · Published on Instagram",
    "featured": true,
    "sortOrder": 16,
    "source": "uploaded"
  },
  {
    "id": "reel-2",
    "title": "On-Site Factory Consultation Reel (@aasttha.apg.sahyogi)",
    "category": "Instagram Reels",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-2.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-2.webp",
    "externalUrl": "https://www.instagram.com/p/Df4q7RWKIwl/",
    "avatarUrl": "/assets/portfolio/avatars/aasttha.apg.sahyogi.webp",
    "description": "On-site Vastu consultation showcase assessing factory layout and directions with smooth transitions and visual hooks.",
    "clientIndustry": "@aasttha.apg.sahyogi · Brand Reel",
    "metricsSummary": "Inline MP4 Reel · Published on Instagram",
    "featured": true,
    "sortOrder": 17,
    "source": "uploaded"
  },
  {
    "id": "reel-3",
    "title": "South-West Direction Stability Reel (@vikramm.apg.sahyogi)",
    "category": "Video Editing",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-3.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-3.webp",
    "externalUrl": "https://www.instagram.com/p/DbFQq2nSu1R/",
    "avatarUrl": "/assets/portfolio/avatars/vikramm.apg.sahyogi.webp",
    "description": "Educational short-form edit with synchronized subtitles, rhythmic cuts, and background score mixing.",
    "clientIndustry": "@vikramm.apg.sahyogi · Video Editing",
    "metricsSummary": "Inline MP4 Video · Published on Instagram",
    "featured": false,
    "sortOrder": 18,
    "source": "uploaded"
  },
  {
    "id": "reel-4",
    "title": "Engagement Hook Consultation Reel (@vikramm.apg.sahyogi)",
    "category": "Instagram Reels",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-4.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-4.webp",
    "externalUrl": "https://www.instagram.com/p/De8HTzBSHxu/",
    "avatarUrl": "/assets/portfolio/avatars/vikramm.apg.sahyogi.webp",
    "description": "Retention-focused vertical edit engineered to hold viewer watch time from the opening 2-second visual hook.",
    "clientIndustry": "@vikramm.apg.sahyogi · Instagram Reel",
    "metricsSummary": "Inline MP4 Reel · Published on Instagram",
    "featured": false,
    "sortOrder": 19,
    "source": "uploaded"
  },
  {
    "id": "reel-5",
    "title": "Personal Brand Storytelling Reel (@smittiichatturvedi)",
    "category": "Video Editing",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-5.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-5.webp",
    "externalUrl": "https://www.instagram.com/p/Dg1b_64P2nF/",
    "avatarUrl": "/assets/portfolio/avatars/smittiichatturvedi.webp",
    "description": "Polished commercial reel with crisp typography callouts, seamless scene transitions, and balanced color grading.",
    "clientIndustry": "@smittiichatturvedi · Video Editing",
    "metricsSummary": "Inline MP4 Video · Published on Instagram",
    "featured": false,
    "sortOrder": 20,
    "source": "uploaded"
  },
  {
    "id": "reel-6",
    "title": "Hyderabad Office Vastu Visit Reel (@smittiichatturvedi)",
    "category": "Instagram Reels",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-6.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-6.webp",
    "externalUrl": "https://www.instagram.com/p/DgXOIaEvFUq/",
    "avatarUrl": "/assets/portfolio/avatars/smittiichatturvedi.webp",
    "description": "Narrative-driven client visit Reel in Hyderabad combining B-roll layering, subtitle animation, and audio pacing.",
    "clientIndustry": "@smittiichatturvedi · Brand Storytelling",
    "metricsSummary": "Inline MP4 Reel · Published on Instagram",
    "featured": false,
    "sortOrder": 21,
    "source": "uploaded"
  },
  {
    "id": "reel-7",
    "title": "Retail Brand Motion Edit (@shrichand.com.in)",
    "category": "Video Editing",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-7.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-7.webp",
    "externalUrl": "https://www.instagram.com/p/DepHjDmToGc/",
    "avatarUrl": "/assets/portfolio/avatars/shrichand.com.in.webp",
    "description": "Fast-cut commercial social edit crafted in Premiere Pro & After Effects with stylized motion accents.",
    "clientIndustry": "@shrichand.com.in · Commercial Video",
    "metricsSummary": "Inline MP4 Video · Published on Instagram",
    "featured": false,
    "sortOrder": 22,
    "source": "uploaded"
  },
  {
    "id": "reel-8",
    "title": "Product & Offer Ad Creative Reel (@shrichand.com.in)",
    "category": "Instagram Reels",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-8.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-8.webp",
    "externalUrl": "https://www.instagram.com/p/DeHtzwzOsbY/",
    "avatarUrl": "/assets/portfolio/avatars/shrichand.com.in.webp",
    "description": "Performance-oriented retail video creative structured for feed scroll-stop and clear value communication.",
    "clientIndustry": "@shrichand.com.in · Performance Video",
    "metricsSummary": "Inline MP4 Reel · Published on Instagram",
    "featured": false,
    "sortOrder": 23,
    "source": "uploaded"
  },
  {
    "id": "reel-9",
    "title": "Study in Slovakia Visa Campaign Reel (@ds_global_visa_consultancy)",
    "category": "Video Editing",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-9.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-9.webp",
    "externalUrl": "https://www.instagram.com/p/DYy1Z9zRdLP/",
    "avatarUrl": "/assets/portfolio/avatars/ds_global_visa_consultancy.webp",
    "description": "Study-abroad promotional edit with bold visual callouts and synced captions built for Meta Ads & Instagram Reels.",
    "clientIndustry": "@ds_global_visa_consultancy · Visa Marketing",
    "metricsSummary": "Inline MP4 Video · Published on Instagram",
    "featured": true,
    "sortOrder": 24,
    "source": "uploaded"
  },
  {
    "id": "reel-10",
    "title": "Overseas Immigration Promo Reel (@ds_global_visa_consultancy)",
    "category": "Instagram Reels",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/reel-10.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/reel-10.webp",
    "externalUrl": "https://www.instagram.com/p/Db0LuVIvHCH/",
    "avatarUrl": "/assets/portfolio/avatars/ds_global_visa_consultancy.webp",
    "description": "Promotional immigration campaign highlight reel featuring motion graphics, music sync, and clean visual framing.",
    "clientIndustry": "@ds_global_visa_consultancy · Brand Campaign",
    "metricsSummary": "Inline MP4 Reel · Published on Instagram",
    "featured": false,
    "sortOrder": 25,
    "source": "uploaded"
  },
  {
    "id": "ai-vid-1",
    "title": "Cinematic AI Video — Ritam Spaces (@rrajat.gargg)",
    "category": "AI Video",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/ai-vid-1.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/ai-vid-1.webp",
    "externalUrl": "https://www.instagram.com/p/DgJkaDuhtUr/",
    "description": "Next-generation AI-enhanced promotional video blending cinematic generative visuals with professional post-production editing.",
    "clientIndustry": "@rrajat.gargg · AI Video Production",
    "metricsSummary": "Inline MP4 AI Video · Published on Instagram",
    "featured": true,
    "sortOrder": 26,
    "source": "uploaded"
  },
  {
    "id": "ai-vid-2",
    "title": "AI Storytelling Reel — Saturn Growth (@smittiichatturvedi)",
    "category": "AI Video",
    "mediaType": "mp4_video",
    "url": "/assets/portfolio/videos/ai-vid-2.mp4",
    "thumbnailUrl": "/assets/portfolio/reels/ai-vid-2.webp",
    "externalUrl": "https://www.instagram.com/p/DWgjX9Zjadi/",
    "avatarUrl": "/assets/portfolio/avatars/smittiichatturvedi.webp",
    "description": "Concept-driven AI video reel (\"Comfort vs Growth\") crafted for high visual intrigue and organic social shareability.",
    "clientIndustry": "@smittiichatturvedi · AI Video Production",
    "metricsSummary": "Inline MP4 AI Video · Published on Instagram",
    "featured": true,
    "sortOrder": 27,
    "source": "uploaded"
  },
  {
    "id": "ai-vid-3",
    "title": "AI Video Showcase Profile (@rrajat.gargg)",
    "category": "AI Video",
    "mediaType": "social_profile",
    "url": "https://www.instagram.com/rrajat.gargg/",
    "thumbnailUrl": "/assets/portfolio/reels/ai-vid-1.webp",
    "description": "AI video production collaboration and short-form generative visual content featured on Instagram.",
    "clientIndustry": "AI Video Collaboration",
    "metricsSummary": "Instagram Profile · AI Video Showcase",
    "featured": false,
    "sortOrder": 28,
    "source": "uploaded"
  },
  {
    "id": "smm-1",
    "title": "@smittiichatturvedi",
    "category": "Social Media Management",
    "mediaType": "social_profile",
    "url": "https://www.instagram.com/smittiichatturvedi/",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-1.webp",
    "avatarUrl": "/assets/portfolio/avatars/smittiichatturvedi.webp",
    "description": "End-to-end Instagram account management, storytelling carousels, Reels production, and audience growth strategy.",
    "clientIndustry": "Personal Brand & Creator",
    "metricsSummary": "Managed Instagram Profile · Live Account",
    "featured": true,
    "sortOrder": 29,
    "source": "uploaded"
  },
  {
    "id": "smm-2",
    "title": "@vikramm.apg.sahyogi",
    "category": "Social Media Management",
    "mediaType": "social_profile",
    "url": "https://www.instagram.com/vikramm.apg.sahyogi/",
    "thumbnailUrl": "/assets/portfolio/graphics/gfx-4.webp",
    "avatarUrl": "/assets/portfolio/avatars/vikramm.apg.sahyogi.webp",
    "description": "Social media management, scheduled publishing, branded post design, Reels editing, and profile positioning.",
    "clientIndustry": "Advisory & Consultation",
    "metricsSummary": "Managed Instagram Profile · Live Account",
    "featured": false,
    "sortOrder": 30,
    "source": "uploaded"
  },
  {
    "id": "smm-3",
    "title": "@accountsmagicwithrajsir",
    "category": "Social Media Management",
    "mediaType": "social_profile",
    "url": "https://www.instagram.com/accountsmagicwithrajsir/",
    "description": "Educational content planning, Reels packaging, captions, and consistent student-focused social media growth.",
    "clientIndustry": "Education & Coaching",
    "metricsSummary": "Managed Instagram Profile · Live Account",
    "featured": false,
    "sortOrder": 31,
    "source": "uploaded"
  },
  {
    "id": "smm-4",
    "title": "@kwarter_sriganganagar",
    "category": "Social Media Management",
    "mediaType": "social_profile",
    "url": "https://www.instagram.com/kwarter_sriganganagar/",
    "description": "Local hospitality brand management in Sri Ganganagar—promotional campaigns, seasonal offers, Reels, and local discovery.",
    "clientIndustry": "Cafe & Hospitality",
    "metricsSummary": "Managed Instagram Profile · Sri Ganganagar",
    "featured": false,
    "sortOrder": 32,
    "source": "uploaded"
  },
  {
    "id": "smm-5",
    "title": "@shrichand.com.in",
    "category": "Social Media Management",
    "mediaType": "social_profile",
    "url": "https://www.instagram.com/shrichand.com.in/",
    "thumbnailUrl": "/assets/portfolio/reels/reel-7.webp",
    "avatarUrl": "/assets/portfolio/avatars/shrichand.com.in.webp",
    "description": "Full business social media presence, brand creatives, commercial Reels, and audience awareness management.",
    "clientIndustry": "Retail & Commercial Brand",
    "metricsSummary": "Managed Instagram Profile · Live Account",
    "featured": false,
    "sortOrder": 33,
    "source": "uploaded"
  }
];

export const WORKING_PROCESS_STEPS = [
  {
    "step": "01",
    "title": "Discover",
    "subtitle": "Understand the Business",
    "description": "Deep-dive requirement discussion to map your business goals, target audience, offers, past marketing performance, and growth priorities."
  },
  {
    "step": "02",
    "title": "Plan",
    "subtitle": "Create a Marketing Strategy",
    "description": "Competitor analysis, audience research, content calendar architecture, funnel design, and Meta Ads campaign structure customized to your budget."
  },
  {
    "step": "03",
    "title": "Execute",
    "subtitle": "Launch Campaigns & Creatives",
    "description": "Produce scroll-stopping graphics, Reels, ad copy, and landing experiences—then deploy campaigns and scheduled social content with precision."
  },
  {
    "step": "04",
    "title": "Grow",
    "subtitle": "Track Results & Optimize",
    "description": "Monitor live metrics, refine targeting and creative hooks, cut wasted spend, and deliver transparent reports focused on real business outcomes."
  }
];

export const WHY_CHOOSE_ME_POINTS = [
  {
    "number": "01",
    "title": "Performance-Focused Marketing",
    "description": "Every Meta Ads campaign is measured on real business metrics—qualified leads, app installs, course purchases, and cost per result—backed by verified Ads Manager reporting."
  },
  {
    "number": "02",
    "title": "Strategy & Creative Under One Roof",
    "description": "Because I handle Meta Ads, graphic design, video editing, and copywriting together, your creatives are engineered specifically for ad performance rather than disconnected aesthetics."
  },
  {
    "number": "03",
    "title": "Transparent Communication & Reporting",
    "description": "Clear timelines, direct communication via WhatsApp and email, and honest reporting using actual Ads Manager and analytics dashboards."
  },
  {
    "number": "04",
    "title": "Proven Team & Workflow Management",
    "description": "Two years of managerial experience coordinating teams, tasks, and delivery pipelines means your monthly deliverables stay organized and on schedule."
  },
  {
    "number": "05",
    "title": "Data-Driven Optimization",
    "description": "Continuous A/B testing across audiences, ad sets, and visual hooks to lower cost per lead and scale winning campaigns steadily."
  },
  {
    "number": "06",
    "title": "Multi-Service Digital Support",
    "description": "Whether you need standalone Meta Ads, full Instagram management, high-retention Reels, SEO, or a conversion-ready website, everything aligns under one brand vision."
  }
];

export const FAQ_ITEMS = [
  {
    "question": "What industries have you managed Meta Ads and social media campaigns for?",
    "answer": "My documented portfolio includes Immigration & Study Abroad consultancies, Mobile Application promotion, Online Courses & Coaching institutes, Cafes & Hospitality brands, Retail businesses, and Personal Brands."
  },
  {
    "question": "Do you work with international clients outside India?",
    "answer": "Yes. While I am based in Sri Ganganagar, Rajasthan, India, I work remotely with both Indian and international businesses across time zones via WhatsApp, email, and scheduled video consultations."
  },
  {
    "question": "Can I hire you for a single service like Meta Ads or Video Editing, or a full monthly package?",
    "answer": "Both options are available. You can book a focused engagement (such as Meta Ads management, a batch of Reels edits, or website design) or a combined monthly growth retainer covering ads, social media management, and creatives."
  },
  {
    "question": "How do you report campaign results and ensure transparency?",
    "answer": "All advertising runs transparently through your Meta Business Manager / Ads Manager account so you retain full ownership of your ad account, data, and pixel. You receive structured performance summaries detailing spend, reach, leads or conversions, and cost per result."
  },
  {
    "question": "How quickly can we get started after a consultation?",
    "answer": "After our initial requirement discussion and strategy alignment, account onboarding, content planning, and initial campaign setup typically begin within 3 to 5 business days."
  },
  {
    "question": "Do you provide ad creatives and Reels as part of Meta Ads management?",
    "answer": "Yes. I provide ad creative direction, static graphic designs, and short-form video/Reel editing so your ad campaigns launch with tailored creative variations built for conversion."
  }
];

export const INDUSTRIES_EXPERIENCE_STATEMENT = "I have worked with businesses across multiple industries, understanding their unique audiences, marketing challenges and growth requirements. This cross-industry experience helps me create marketing strategies tailored to each business.";

export const INDUSTRY_ICON_OPTIONS: { value: IndustryIconKey; label: string }[] = [
  {
    "value": "vastu",
    "label": "Vastu & Architecture Compass"
  },
  {
    "value": "astrology",
    "label": "Astrology & Celestial"
  },
  {
    "value": "immigration",
    "label": "Immigration & Global Visa"
  },
  {
    "value": "education",
    "label": "Education & Coaching"
  },
  {
    "value": "wellness",
    "label": "Healing & Holistic Wellness"
  },
  {
    "value": "cafe",
    "label": "Cafes & Restaurants"
  },
  {
    "value": "real_estate",
    "label": "Real Estate & Property"
  },
  {
    "value": "other",
    "label": "Professional & Business Services"
  },
  {
    "value": "briefcase",
    "label": "Corporate Consulting"
  },
  {
    "value": "globe",
    "label": "International Brands"
  },
  {
    "value": "heart",
    "label": "Lifestyle & Care"
  },
  {
    "value": "building",
    "label": "Enterprise & Retail"
  }
];

export const DEFAULT_INDUSTRIES: IndustryCategoryItem[] = [
  {
    "id": "ind-vastu",
    "title": "Vastu Consultants",
    "description": "Digital marketing and social media services for Vastu consultants and professionals.",
    "iconKey": "vastu",
    "sortOrder": 1,
    "source": "default"
  },
  {
    "id": "ind-astrology",
    "title": "Astrologers & Spiritual Consultants",
    "description": "Marketing support for astrologers, tarot readers and spiritual guidance professionals.",
    "iconKey": "astrology",
    "sortOrder": 2,
    "source": "default"
  },
  {
    "id": "ind-immigration",
    "title": "Immigration & Visa Consultants",
    "description": "Lead generation campaigns and digital marketing for immigration, overseas education and visa consultancy businesses.",
    "iconKey": "immigration",
    "sortOrder": 3,
    "source": "default"
  },
  {
    "id": "ind-education",
    "title": "Educational Institutions & Coaching Centres",
    "description": "Social media marketing, promotional creatives, video content and student enquiry campaigns for coaching institutes and educational businesses.",
    "iconKey": "education",
    "sortOrder": 4,
    "source": "default"
  },
  {
    "id": "ind-wellness",
    "title": "Healers & Wellness Professionals",
    "description": "Digital marketing for energy healers, holistic wellness professionals and alternative healing businesses.",
    "iconKey": "wellness",
    "sortOrder": 5,
    "source": "default"
  },
  {
    "id": "ind-cafe",
    "title": "Cafes & Restaurants",
    "description": "Social media management, promotional videos, graphic designing and local business marketing.",
    "iconKey": "cafe",
    "sortOrder": 6,
    "source": "default"
  },
  {
    "id": "ind-real-estate",
    "title": "Real Estate Businesses",
    "description": "Digital marketing, property promotion, lead generation and social media content for real estate businesses.",
    "iconKey": "real_estate",
    "sortOrder": 7,
    "source": "default"
  },
  {
    "id": "ind-other",
    "title": "Other Businesses & Professional Services",
    "description": "Marketing support for different business categories and service-based brands.",
    "iconKey": "other",
    "sortOrder": 8,
    "source": "default"
  }
];

// Preserved historical showcase chart helpers (strictly historical client-specific snapshots)
export const META_ADS_INDUSTRY_CHART_DATA = [
  { industry: 'Immigration', reachMillions: 10.67 },
  { industry: 'Brand & Local', reachMillions: 5.79 },
  { industry: 'Mobile App', reachMillions: 1.70 },
  { industry: 'Education', reachMillions: 0.25 },
  { industry: 'Hospitality', reachMillions: 0.16 },
];

export const VERIFIED_META_ADS_CAMPAIGNS = [
  {
    campaign: 'UK-RK-FC-19-09-2024-Leads-Campaign',
    industry: 'Immigration & Study Abroad',
    results: '1,210 Meta Leads',
    reach: 94180,
    costPerResult: '₹86.09 / lead',
    amountSpent: '₹1,04,173.40',
  },
  {
    campaign: 'Europe-KS-FC-25-11-2024-Leads-Campaign',
    industry: 'Immigration & Study Abroad',
    results: '334 Meta Leads',
    reach: 30221,
    costPerResult: '₹33.52 / lead',
    amountSpent: '₹11,196.95',
  },
  {
    campaign: 'New App Promotion Ad Set (High Efficiency)',
    industry: 'Mobile App Install',
    results: '530 App Installs',
    reach: 26411,
    costPerResult: '₹7.92 / install',
    amountSpent: '₹4,199.06',
  },
  {
    campaign: 'landing page-199-sale-13-5-25',
    industry: 'Course Purchase & Education',
    results: '188 Purchases',
    reach: 80586,
    costPerResult: '₹124.55 / sale',
    amountSpent: '₹23,415.70',
  },
  {
    campaign: 'Traffic-instagram-rasmalai-3-5-25',
    industry: 'Cafe & Hospitality',
    results: '1,967 IG Visits',
    reach: 41602,
    costPerResult: '₹0.92 / visit',
    amountSpent: '₹1,806.92',
  },
];

export function getInstagramEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (!parsed.hostname.includes('instagram.com')) return null;
    const match = /^\/(reel|p|tv)\/([A-Za-z0-9_-]+)/.exec(parsed.pathname);
    if (!match) return null;
    return `https://www.instagram.com/${match[1]}/${match[2]}/embed/`;
  } catch {
    return null;
  }
}

export function getInstagramHandle(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (!parsed.hostname.includes('instagram.com')) return null;
    const seg = parsed.pathname.split('/').filter(Boolean)[0];
    if (!seg || ['reel', 'p', 'tv', 'stories', 'explore'].includes(seg)) return null;
    return `@${seg}`;
  } catch {
    return null;
  }
}

export function getYouTubeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      const shorts = /^\/(shorts|embed)\/([A-Za-z0-9_-]+)/.exec(parsed.pathname);
      if (shorts) return `https://www.youtube.com/embed/${shorts[2]}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function resolveDirectMediaUrl(rawUrl: string, kind: 'image' | 'video' = 'image'): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:')) return trimmed;
  if (trimmed.startsWith('/')) return resolvePortfolioMediaUrl(trimmed);
  try {
    const u = new URL(trimmed);
    if (u.hostname.includes('drive.google.com')) {
      const fileMatch = /\/file\/d\/([A-Za-z0-9_-]+)/.exec(u.pathname);
      const id = fileMatch?.[1] || u.searchParams.get('id');
      if (id) {
        return kind === 'image'
          ? `https://drive.google.com/thumbnail?id=${id}&sz=w1600`
          : `https://drive.google.com/uc?export=download&id=${id}`;
      }
    }
    if (u.hostname.includes('dropbox.com')) {
      u.searchParams.set('raw', '1');
      u.searchParams.delete('dl');
      return u.toString();
    }
    return trimmed;
  } catch {
    return trimmed;
  }
}

export function isDirectVideoUrl(rawUrl: string): boolean {
  const lower = (rawUrl || '').trim().toLowerCase();
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/.test(lower);
}
