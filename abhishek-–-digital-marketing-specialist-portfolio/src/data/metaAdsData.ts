import {
  DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG,
  PROJECTION_DISCLOSURE_TEXT,
} from './portfolioPerformanceConfig.ts';

// ============================================================================
// HISTORICAL STORED META ADS CAMPAIGN RECORDS (65 BASELINE RECORDS)
// Strictly preserved from uploaded Meta Ads Manager exports — kept completely
// separate from stated 50,000+ campaign experience and illustrative projections.
// ============================================================================

export type MetaAdsBusinessCategory =
  | 'Immigration & Visa'
  | 'Educational Institutions & Courses'
  | 'Mobile App Promotion'
  | 'Cafes & Hospitality'
  | 'Brand Awareness & Local Campaigns'
  | (string & {});

export type MetaAdsObjectiveType =
  | 'Lead Generation'
  | 'Awareness'
  | 'Traffic'
  | 'Conversions'
  | 'App Installs'
  | 'Messages'
  | 'Video Views'
  | (string & {});

export interface VerifiedMetaCampaignRecord {
  id: string;
  campaignName: string;
  businessCategory: MetaAdsBusinessCategory;
  objective: MetaAdsObjectiveType;
  resultLabel: string;
  resultsCount: number;
  costPerResult: number;
  costPerResultUnit: string;
  amountSpent: number;
  reach: number;
  impressions: number | null;
  frequency: number;
  dailyBudget: number | null;
  budgetType: 'Daily Budget' | 'Ad Set Budget';
  status: 'Active' | 'Completed';
  attribution?: string;
  launchDateLabel: string;
  launchMonthKey: string | null;
  sourcePage: number;
  strategicNote: string;
}

export const STATED_EXPERIENCE_CAMPAIGNS_COUNT =
  DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG.campaignExperience;
export const STATED_EXPERIENCE_CAMPAIGNS_LABEL = `${STATED_EXPERIENCE_CAMPAIGNS_COUNT.toLocaleString('en-IN')}+ Campaigns Run`;
export const STATED_EXPERIENCE_SECTION_TITLE =
  `${STATED_EXPERIENCE_CAMPAIGNS_COUNT.toLocaleString('en-IN')}+ Campaigns. Extensive Performance Marketing Experience.`;
export const META_PROJECTION_DISCLOSURE = PROJECTION_DISCLOSURE_TEXT;

export const PAGE3_APP_ACCOUNT_TOTALS = {
  adSetCount: 33,
  totalAdSets: 33,
  totalResults: 32578,
  totalReach: 1703165,
  totalImpressions: 6072578,
  totalSpend: 109457.99,
};

export const FULL_META_ADS_CAMPAIGNS: VerifiedMetaCampaignRecord[] = [
  {
    "id": "imm-01",
    "campaignName": "Australia-leads-25-4-25-FC",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 104,
    "costPerResult": 48.89,
    "costPerResultUnit": "/ lead",
    "amountSpent": 5084.73,
    "reach": 7738,
    "impressions": 12505,
    "frequency": 1.49,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "attribution": "7-day click",
    "launchDateLabel": "25 Apr 2025",
    "launchMonthKey": "2025-04",
    "sourcePage": 1,
    "strategicNote": "Active Australia immigration lead funnel maintaining sub-₹50 CPL via ad-set budget pacing."
  },
  {
    "id": "imm-02",
    "campaignName": "UK Work Leads Campaign 05-04-2025",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 117,
    "costPerResult": 43.46,
    "costPerResultUnit": "/ lead",
    "amountSpent": 5084.5,
    "reach": 14750,
    "impressions": 20838,
    "frequency": 1.35,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "05 Apr 2025",
    "launchMonthKey": "2025-04",
    "sourcePage": 1,
    "strategicNote": "High-efficiency UK work visa lead campaign achieving ₹43.46 CPL with low audience fatigue (1.35 frequency)."
  },
  {
    "id": "imm-03",
    "campaignName": "Canada PR Leads Campaign",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 44,
    "costPerResult": 155.37,
    "costPerResultUnit": "/ lead",
    "amountSpent": 6836.37,
    "reach": 6693,
    "impressions": 11284,
    "frequency": 1.69,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 1,
    "strategicNote": "Targeted Canada Permanent Residency qualification lead generation campaign."
  },
  {
    "id": "imm-04",
    "campaignName": "Shreechand Awareness Campaign",
    "businessCategory": "Immigration & Visa",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 477419,
    "costPerResult": 1.34,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 641.99,
    "reach": 477419,
    "impressions": 626600,
    "frequency": 1.02,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 1,
    "strategicNote": "Ultra-low-cost regional brand awareness reaching 477K+ accounts at ₹1.34 per 1,000 people reached."
  },
  {
    "id": "imm-05",
    "campaignName": "HIRING-LEADS-16-3-25",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 49,
    "costPerResult": 158.7,
    "costPerResultUnit": "/ lead",
    "amountSpent": 7776.16,
    "reach": 27263,
    "impressions": 62560,
    "frequency": 2.27,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "16 Mar 2025",
    "launchMonthKey": "2025-03",
    "sourcePage": 1,
    "strategicNote": "Overseas recruitment lead generation campaign targeting skilled candidates."
  },
  {
    "id": "imm-06",
    "campaignName": "AUS-Germany-LEADS-4-3-25 - Copy",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 21,
    "costPerResult": 517.03,
    "costPerResultUnit": "/ lead",
    "amountSpent": 10857.72,
    "reach": 30837,
    "impressions": 41879,
    "frequency": 1.35,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "04 Mar 2025",
    "launchMonthKey": "2025-03",
    "sourcePage": 1,
    "strategicNote": "Split-test duplicate campaign targeting high-value Australia & Germany migration prospects."
  },
  {
    "id": "imm-07",
    "campaignName": "AUS-Germany-LEADS-4-3-25",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 28,
    "costPerResult": 485.23,
    "costPerResultUnit": "/ lead",
    "amountSpent": 13586.45,
    "reach": 51152,
    "impressions": 76274,
    "frequency": 1.47,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "04 Mar 2025",
    "launchMonthKey": "2025-03",
    "sourcePage": 1,
    "strategicNote": "Primary Australia & Germany dual-market lead campaign with higher lead yield than its test duplicate."
  },
  {
    "id": "imm-08",
    "campaignName": "Singapore-study-leads-8-2-25",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 14,
    "costPerResult": 448.64,
    "costPerResultUnit": "/ lead",
    "amountSpent": 6280.97,
    "reach": 18731,
    "impressions": 29891,
    "frequency": 1.61,
    "dailyBudget": 1500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "08 Feb 2025",
    "launchMonthKey": "2025-02",
    "sourcePage": 1,
    "strategicNote": "Niche Singapore overseas education inquiry campaign with ₹1,500/day budget."
  },
  {
    "id": "imm-09",
    "campaignName": "UK-Study-Leads-Campaign-8-2-25",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 27,
    "costPerResult": 237.76,
    "costPerResultUnit": "/ lead",
    "amountSpent": 6419.51,
    "reach": 23782,
    "impressions": 42166,
    "frequency": 1.69,
    "dailyBudget": 1500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "08 Feb 2025",
    "launchMonthKey": "2025-02",
    "sourcePage": 1,
    "strategicNote": "UK university admissions lead funnel outperforming parallel Singapore study test by ~47% lower CPL."
  },
  {
    "id": "imm-10",
    "campaignName": "30 Jan Leads Campaign",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 33,
    "costPerResult": 100.51,
    "costPerResultUnit": "/ lead",
    "amountSpent": 3316.95,
    "reach": 18831,
    "impressions": 35097,
    "frequency": 1.85,
    "dailyBudget": 1000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "30 Jan 2025",
    "launchMonthKey": "2025-01",
    "sourcePage": 1,
    "strategicNote": "January lead campaign pacing at ₹1,000/day with controlled ₹100.51 cost per lead."
  },
  {
    "id": "imm-11",
    "campaignName": "29 Jan Leads Campaign - UK -lottery",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 133,
    "costPerResult": 48.14,
    "costPerResultUnit": "/ lead",
    "amountSpent": 6401.96,
    "reach": 36935,
    "impressions": 57693,
    "frequency": 1.51,
    "dailyBudget": 1500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "29 Jan 2025",
    "launchMonthKey": "2025-01",
    "sourcePage": 1,
    "strategicNote": "High-volume UK Youth Mobility / Lottery campaign delivering 133 leads at ₹48.14 CPL."
  },
  {
    "id": "imm-12",
    "campaignName": "Uk-work-leads-23-1-25",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 297,
    "costPerResult": 49.86,
    "costPerResultUnit": "/ lead",
    "amountSpent": 14808.43,
    "reach": 31266,
    "impressions": 67163,
    "frequency": 2.13,
    "dailyBudget": 1500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "23 Jan 2025",
    "launchMonthKey": "2025-01",
    "sourcePage": 1,
    "strategicNote": "Scaled UK work permit funnel producing 297 leads at ₹49.86 CPL on ₹1,500 daily budget."
  },
  {
    "id": "imm-13",
    "campaignName": "22-Jan usa Leads Campaign",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 15,
    "costPerResult": 198.04,
    "costPerResultUnit": "/ lead",
    "amountSpent": 2970.58,
    "reach": 8106,
    "impressions": 10862,
    "frequency": 1.29,
    "dailyBudget": 2000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "22 Jan 2025",
    "launchMonthKey": "2025-01",
    "sourcePage": 1,
    "strategicNote": "Short-flight USA visa inquiry campaign tested at ₹2,000/day."
  },
  {
    "id": "imm-14",
    "campaignName": "Hiring-Leads-Campaign-KS-17-12-2024",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 380,
    "costPerResult": 58.41,
    "costPerResultUnit": "/ lead",
    "amountSpent": 22194.13,
    "reach": 119116,
    "impressions": 352000,
    "frequency": 2.94,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "17 Dec 2024",
    "launchMonthKey": "2024-12",
    "sourcePage": 1,
    "strategicNote": "Top-3 lead volume campaign generating 380 overseas hiring inquiries at ₹58.41 CPL."
  },
  {
    "id": "imm-15",
    "campaignName": "USA-STUDY-LEADS-12-12-24",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 288,
    "costPerResult": 274.92,
    "costPerResultUnit": "/ lead",
    "amountSpent": 79177.72,
    "reach": 127297,
    "impressions": 291200,
    "frequency": 2.21,
    "dailyBudget": 2000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "12 Dec 2024",
    "launchMonthKey": "2024-12",
    "sourcePage": 1,
    "strategicNote": "High-investment USA Study Abroad intake funnel generating 288 qualified student leads."
  },
  {
    "id": "imm-16",
    "campaignName": "Europe-KS-FC-25-11-2024-Leads-Campaign",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 119,
    "costPerResult": 33.52,
    "costPerResultUnit": "/ lead",
    "amountSpent": 3989.06,
    "reach": 47938,
    "impressions": 74760,
    "frequency": 1.49,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "25 Nov 2024",
    "launchMonthKey": "2024-11",
    "sourcePage": 2,
    "strategicNote": "Lowest CPL lead campaign in the entire portfolio — 119 Europe leads at just ₹33.52 per lead."
  },
  {
    "id": "imm-17",
    "campaignName": "Traffic-Campaign-Europe-23-11-2024-KS-FC",
    "businessCategory": "Immigration & Visa",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 671,
    "costPerResult": 1.1,
    "costPerResultUnit": "/ visit",
    "amountSpent": 737.37,
    "reach": 30527,
    "impressions": 40098,
    "frequency": 1.23,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "23 Nov 2024",
    "launchMonthKey": "2024-11",
    "sourcePage": 2,
    "strategicNote": "Warm-up Instagram profile traffic campaign driving 671 targeted visits at ₹1.10 each."
  },
  {
    "id": "imm-18",
    "campaignName": "1-Leads-Australia-KS-FC-20-11-2024",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 86,
    "costPerResult": 144,
    "costPerResultUnit": "/ lead",
    "amountSpent": 12383.97,
    "reach": 26365,
    "impressions": 53020,
    "frequency": 1.99,
    "dailyBudget": 1000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "20 Nov 2024",
    "launchMonthKey": "2024-11",
    "sourcePage": 2,
    "strategicNote": "Australia immigration lead generation flight delivering 86 inquiries on ₹1,000 daily budget."
  },
  {
    "id": "imm-19",
    "campaignName": "Leads-Campaign-Schengen-06-11-2024-KS-FC",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 292,
    "costPerResult": 40.6,
    "costPerResultUnit": "/ lead",
    "amountSpent": 11856.07,
    "reach": 33740,
    "impressions": 77026,
    "frequency": 2.28,
    "dailyBudget": 1500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "06 Nov 2024",
    "launchMonthKey": "2024-11",
    "sourcePage": 2,
    "strategicNote": "Standout Schengen visa campaign generating 292 leads at ₹40.60 CPL (#2 lowest CPL overall)."
  },
  {
    "id": "imm-20",
    "campaignName": "2-Leads-USA-28-10-2024-FC-RK",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 122,
    "costPerResult": 168.86,
    "costPerResultUnit": "/ lead",
    "amountSpent": 20600.63,
    "reach": 40798,
    "impressions": 85916,
    "frequency": 2.09,
    "dailyBudget": 1500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "28 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 2,
    "strategicNote": "USA visa inquiry campaign delivering 122 leads across 85.9K views."
  },
  {
    "id": "imm-21",
    "campaignName": "26-10-2024-Leads-Campaign-KS-FC",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 8,
    "costPerResult": 206.33,
    "costPerResultUnit": "/ lead",
    "amountSpent": 1650.62,
    "reach": 4105,
    "impressions": 6413,
    "frequency": 1.55,
    "dailyBudget": 800,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "26 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 2,
    "strategicNote": "Small-budget audience test paused early after evaluating ₹206.33 CPL against lower-cost winners."
  },
  {
    "id": "imm-22",
    "campaignName": "17-10-2024-Awareness-Campaign",
    "businessCategory": "Immigration & Visa",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 5921711,
    "costPerResult": 3.77,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 22307.9,
    "reach": 5921711,
    "impressions": 9604000,
    "frequency": 1.68,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "17 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 2,
    "strategicNote": "Highest single-campaign reach in the portfolio — 5.92M unique accounts and 9.60M views at ₹3.77 per 1K reach."
  },
  {
    "id": "imm-23",
    "campaignName": "17-10-2024-Canada-Leads-Campaign-FC",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 61,
    "costPerResult": 72.68,
    "costPerResultUnit": "/ lead",
    "amountSpent": 4433.61,
    "reach": 20498,
    "impressions": 27541,
    "frequency": 1.33,
    "dailyBudget": 1000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "17 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 2,
    "strategicNote": "Optimized Canada visa lead campaign bringing CPL down to ₹72.68 across 61 leads."
  },
  {
    "id": "imm-24",
    "campaignName": "15-10-2024-Canada-Leads-Campaign-FC",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 10,
    "costPerResult": 118.29,
    "costPerResultUnit": "/ lead",
    "amountSpent": 1182.88,
    "reach": 3132,
    "impressions": 3722,
    "frequency": 1.2,
    "dailyBudget": 1000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "15 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 2,
    "strategicNote": "Initial October Canada creative test that informed the lower-CPL follow-up flight two days later."
  },
  {
    "id": "imm-25",
    "campaignName": "USA-Leads-FC-02-10-2024-Campaign",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 12,
    "costPerResult": 121.6,
    "costPerResultUnit": "/ lead",
    "amountSpent": 1459.15,
    "reach": 4407,
    "impressions": 5672,
    "frequency": 1.25,
    "dailyBudget": 1000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "02 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 2,
    "strategicNote": "Short-duration USA lead campaign capturing 12 leads at ₹121.60 CPL."
  },
  {
    "id": "imm-26",
    "campaignName": "UK-RK-FC-19-09-2024-Leads-Campaign",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 2329,
    "costPerResult": 54.88,
    "costPerResultUnit": "/ lead",
    "amountSpent": 127819.11,
    "reach": 249707,
    "impressions": 663400,
    "frequency": 2.77,
    "dailyBudget": 2000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "19 Sep 2024",
    "launchMonthKey": "2024-09",
    "sourcePage": 2,
    "strategicNote": "Flagship scale campaign generating 2,329 Meta leads at ₹54.88 CPL across ₹1.27L total spend."
  },
  {
    "id": "imm-27",
    "campaignName": "1-Leads-Australia-RK-FC-05-09-2024",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 66,
    "costPerResult": 146.4,
    "costPerResultUnit": "/ lead",
    "amountSpent": 9662.69,
    "reach": 17794,
    "impressions": 13591,
    "frequency": 2.3,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "05 Sep 2024",
    "launchMonthKey": "2024-09",
    "sourcePage": 2,
    "strategicNote": "Sustained ₹500/day Australia lead campaign generating 66 leads over its flight."
  },
  {
    "id": "imm-28",
    "campaignName": "2-Leads-Canada-RK-FC-05-09-2024",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 37,
    "costPerResult": 225.58,
    "costPerResultUnit": "/ lead",
    "amountSpent": 8346.6,
    "reach": 19884,
    "impressions": null,
    "frequency": 1.3,
    "dailyBudget": 3000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "05 Sep 2024",
    "launchMonthKey": "2024-09",
    "sourcePage": 2,
    "strategicNote": "High-daily-budget Canada test paused early once higher CPL was detected compared to UK funnels."
  },
  {
    "id": "imm-29",
    "campaignName": "1-USA & Uk-Leads-FC-RK-09-07-2024",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 61,
    "costPerResult": 90.57,
    "costPerResultUnit": "/ lead",
    "amountSpent": 5524.62,
    "reach": 22795,
    "impressions": null,
    "frequency": 1.67,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "09 Jul 2024",
    "launchMonthKey": "2024-07",
    "sourcePage": 2,
    "strategicNote": "Combined USA & UK inquiry campaign achieving ₹90.57 CPL on a conservative ₹500/day budget."
  },
  {
    "id": "imm-30",
    "campaignName": "1-Leads-Canada-RK-FC-09-07-2024",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 64,
    "costPerResult": 178.51,
    "costPerResultUnit": "/ lead",
    "amountSpent": 11424.5,
    "reach": 24713,
    "impressions": null,
    "frequency": 1.71,
    "dailyBudget": 1000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "09 Jul 2024",
    "launchMonthKey": "2024-07",
    "sourcePage": 2,
    "strategicNote": "Mid-2024 Canada immigration lead campaign delivering 64 verified inquiries."
  },
  {
    "id": "imm-31",
    "campaignName": "1-Leads-Australia-RK-FC-28-06-2024",
    "businessCategory": "Immigration & Visa",
    "objective": "Lead Generation",
    "resultLabel": "Meta Leads",
    "resultsCount": 42,
    "costPerResult": 76.28,
    "costPerResultUnit": "/ lead",
    "amountSpent": 3203.86,
    "reach": 9361,
    "impressions": null,
    "frequency": 1.94,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "28 Jun 2024",
    "launchMonthKey": "2024-06",
    "sourcePage": 2,
    "strategicNote": "Baseline June 2024 Australia lead campaign validating sub-₹80 CPL on ₹500/day spend."
  },
  {
    "id": "app-01",
    "campaignName": "New Sales Ad Set (Mobile App Installs)",
    "businessCategory": "Mobile App Promotion",
    "objective": "App Installs",
    "resultLabel": "Mobile App Installs",
    "resultsCount": 898,
    "costPerResult": 10.3,
    "costPerResultUnit": "/ install",
    "amountSpent": 9250.18,
    "reach": 106522,
    "impressions": 154256,
    "frequency": 1.45,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 3,
    "strategicNote": "Primary app install driver delivering 898 installs at ₹10.30 CPI across 154K impressions."
  },
  {
    "id": "app-02",
    "campaignName": "New App Promotion Ad Set (High Efficiency)",
    "businessCategory": "Mobile App Promotion",
    "objective": "App Installs",
    "resultLabel": "Mobile App Installs",
    "resultsCount": 211,
    "costPerResult": 7.92,
    "costPerResultUnit": "/ install",
    "amountSpent": 1671.77,
    "reach": 15224,
    "impressions": 22148,
    "frequency": 1.45,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 3,
    "strategicNote": "Lowest Cost Per Install ad set — 211 verified mobile app installs at ₹7.92 each."
  },
  {
    "id": "app-03",
    "campaignName": "New App Promotion Ad Set (Initial Test)",
    "businessCategory": "Mobile App Promotion",
    "objective": "App Installs",
    "resultLabel": "Mobile App Installs",
    "resultsCount": 8,
    "costPerResult": 40.04,
    "costPerResultUnit": "/ install",
    "amountSpent": 320.32,
    "reach": 6617,
    "impressions": 7221,
    "frequency": 1.09,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 3,
    "strategicNote": "Early creative test ad set used as benchmark before cutting CPI by 80% down to ₹7.92."
  },
  {
    "id": "app-04",
    "campaignName": "New Awareness Ad Set (App Reach Scale)",
    "businessCategory": "Mobile App Promotion",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 196423,
    "costPerResult": 1.52,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 299.05,
    "reach": 196423,
    "impressions": 225108,
    "frequency": 1.15,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 3,
    "strategicNote": "Top-of-funnel app discovery ad set reaching 196K+ users at ₹1.52 per 1,000 reach."
  },
  {
    "id": "app-05",
    "campaignName": "New Leads Ad Set (App Reach Funnel)",
    "businessCategory": "Mobile App Promotion",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 130371,
    "costPerResult": 1.53,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 200,
    "reach": 130371,
    "impressions": 137106,
    "frequency": 1.05,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 3,
    "strategicNote": "Cost-capped ₹200 reach flight delivering 130K+ unique reach at ₹1.53 per 1K."
  },
  {
    "id": "app-06",
    "campaignName": "New Awareness Ad Set (App Core)",
    "businessCategory": "Mobile App Promotion",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 83967,
    "costPerResult": 3.53,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 296.3,
    "reach": 83967,
    "impressions": 90053,
    "frequency": 1.07,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 3,
    "strategicNote": "Core awareness ad set warming mobile retargeting audiences across 90K impressions."
  },
  {
    "id": "app-07",
    "campaignName": "20 Jan Video Ad Set (ThruPlays)",
    "businessCategory": "Mobile App Promotion",
    "objective": "Video Views",
    "resultLabel": "ThruPlays",
    "resultsCount": 46025,
    "costPerResult": 0.02,
    "costPerResultUnit": "/ ThruPlay",
    "amountSpent": 999.46,
    "reach": 125425,
    "impressions": 159703,
    "frequency": 1.27,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "launchDateLabel": "20 Jan 2025",
    "launchMonthKey": "2025-01",
    "sourcePage": 3,
    "strategicNote": "High-retention promo video driving 46,025 completed ThruPlays at ₹0.02 each."
  },
  {
    "id": "app-08",
    "campaignName": "04 Jan Video Ad Set (ThruPlays)",
    "businessCategory": "Mobile App Promotion",
    "objective": "Video Views",
    "resultLabel": "ThruPlays",
    "resultsCount": 13848,
    "costPerResult": 0.03,
    "costPerResultUnit": "/ ThruPlay",
    "amountSpent": 480.77,
    "reach": 40692,
    "impressions": 53819,
    "frequency": 1.32,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "launchDateLabel": "04 Jan 2025",
    "launchMonthKey": "2025-01",
    "sourcePage": 3,
    "strategicNote": "Video view engagement ad set building warm custom audiences at ₹0.03 per ThruPlay."
  },
  {
    "id": "edu-01",
    "campaignName": "landing page-199-sale-13-5-25",
    "businessCategory": "Education & Course Sales",
    "objective": "Conversions",
    "resultLabel": "Website Purchases",
    "resultsCount": 188,
    "costPerResult": 124.55,
    "costPerResultUnit": "/ purchase",
    "amountSpent": 23414.74,
    "reach": 58510,
    "impressions": 92687,
    "frequency": 1.58,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Active",
    "attribution": "7-day click, 1-day view",
    "launchDateLabel": "13 May 2025",
    "launchMonthKey": "2025-05",
    "sourcePage": 4,
    "strategicNote": "Flagship direct-response ₹199 course sales funnel generating 188 pixel-verified purchases at ₹124.55 CPA."
  },
  {
    "id": "edu-02",
    "campaignName": "Awareness-13 April-Masterclass",
    "businessCategory": "Education & Course Sales",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 157771,
    "costPerResult": 1.98,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 311.69,
    "reach": 157771,
    "impressions": 203785,
    "frequency": 1.29,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "launchDateLabel": "13 Apr 2025",
    "launchMonthKey": "2025-04",
    "sourcePage": 4,
    "strategicNote": "Masterclass pre-launch awareness warming 157K+ prospective students at ₹1.98 per 1K reach."
  },
  {
    "id": "edu-03",
    "campaignName": "landing page-99-sale-30-3-25",
    "businessCategory": "Education & Course Sales",
    "objective": "Conversions",
    "resultLabel": "Website Purchases",
    "resultsCount": 11,
    "costPerResult": 229.36,
    "costPerResultUnit": "/ purchase",
    "amountSpent": 2522.97,
    "reach": 7351,
    "impressions": 8438,
    "frequency": 1.15,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click, 1-day view",
    "launchDateLabel": "30 Mar 2025",
    "launchMonthKey": "2025-03",
    "sourcePage": 4,
    "strategicNote": "Initial ₹99 landing page conversion test whose learnings cut CPA by 45% in the scaled ₹199 campaign."
  },
  {
    "id": "edu-04",
    "campaignName": "Healing Awareness Campaign",
    "businessCategory": "Education & Course Sales",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 282845,
    "costPerResult": 1.5,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 423.72,
    "reach": 282845,
    "impressions": 284438,
    "frequency": 1.01,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 4,
    "strategicNote": "Holistic healing workshop awareness reaching 282K+ accounts at ₹1.50 per 1,000 reach."
  },
  {
    "id": "edu-05",
    "campaignName": "07-11-2024-New-Awareness-Campaign-FC",
    "businessCategory": "Education & Course Sales",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 1674616,
    "costPerResult": 3.8,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 6355.94,
    "reach": 1674616,
    "impressions": 1762481,
    "frequency": 1.09,
    "dailyBudget": 2000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "launchDateLabel": "07 Nov 2024",
    "launchMonthKey": "2024-11",
    "sourcePage": 4,
    "strategicNote": "State-wide coaching awareness flight delivering 1.67M unique reach on ₹6,355 spend."
  },
  {
    "id": "edu-06",
    "campaignName": "Diwali Offer-Awareness-25-10-2024-FC-RK",
    "businessCategory": "Education & Course Sales",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 2375576,
    "costPerResult": 3.53,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 8389.84,
    "reach": 2375576,
    "impressions": 2829174,
    "frequency": 1.23,
    "dailyBudget": 1000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "launchDateLabel": "25 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 4,
    "strategicNote": "Diwali festive course-offer blitz reaching 2.37M accounts and 2.82M impressions."
  },
  {
    "id": "edu-07",
    "campaignName": "16-10-2024-New-Awareness-Campaign-FC",
    "businessCategory": "Education & Course Sales",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 4527898,
    "costPerResult": 3.66,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 16554.74,
    "reach": 4527898,
    "impressions": 5804425,
    "frequency": 1.29,
    "dailyBudget": 3500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "launchDateLabel": "16 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 4,
    "strategicNote": "Mega coaching awareness campaign achieving 4.52M reach and 5.80M impressions at ₹3.66 per 1K."
  },
  {
    "id": "edu-08",
    "campaignName": "2-Eng-14-10-2024-FC-RK-Offline Course - REET",
    "businessCategory": "Education & Course Sales",
    "objective": "Messages",
    "resultLabel": "Messaging Conversations",
    "resultsCount": 340,
    "costPerResult": 9.74,
    "costPerResultUnit": "/ chat",
    "amountSpent": 3310.41,
    "reach": 99641,
    "impressions": 172110,
    "frequency": 1.78,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "launchDateLabel": "14 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 4,
    "strategicNote": "Highest-efficiency coaching inquiry campaign generating 340 direct student chats at ₹9.74 each."
  },
  {
    "id": "edu-09",
    "campaignName": "2-Book-Sankalp-Sales-FC-12-10-2024-All Book",
    "businessCategory": "Education & Course Sales",
    "objective": "Conversions",
    "resultLabel": "Book Page Orders",
    "resultsCount": 3,
    "costPerResult": 1287.89,
    "costPerResultUnit": "/ order",
    "amountSpent": 3863.66,
    "reach": 60763,
    "impressions": 105650,
    "frequency": 1.98,
    "dailyBudget": 1500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "launchDateLabel": "12 Oct 2024",
    "launchMonthKey": "2024-10",
    "sourcePage": 4,
    "strategicNote": "Direct book-sales conversion test evaluated and rotated into higher-ROI messaging & course funnels."
  },
  {
    "id": "edu-10",
    "campaignName": "1-Eng-11-09-2024-FC-RK-Offline Course",
    "businessCategory": "Education & Course Sales",
    "objective": "Messages",
    "resultLabel": "Messaging Conversations",
    "resultsCount": 178,
    "costPerResult": 18.07,
    "costPerResultUnit": "/ chat",
    "amountSpent": 3216.76,
    "reach": 121832,
    "impressions": null,
    "frequency": 1.85,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "launchDateLabel": "11 Sep 2024",
    "launchMonthKey": "2024-09",
    "sourcePage": 4,
    "strategicNote": "Offline coaching batch inquiry flight generating 178 student messaging conversations."
  },
  {
    "id": "edu-11",
    "campaignName": "1-Engagement Campaign-15 Aug-FC-RK",
    "businessCategory": "Education & Course Sales",
    "objective": "Messages",
    "resultLabel": "Messaging Conversations",
    "resultsCount": 125,
    "costPerResult": 13.68,
    "costPerResultUnit": "/ chat",
    "amountSpent": 1710.46,
    "reach": 73922,
    "impressions": null,
    "frequency": 1.49,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "launchDateLabel": "15 Aug 2024",
    "launchMonthKey": "2024-08",
    "sourcePage": 4,
    "strategicNote": "Independence Day special coaching offer generating 125 direct student conversations at ₹13.68 each."
  },
  {
    "id": "edu-12",
    "campaignName": "GK-SALES-FC-11-06-24",
    "businessCategory": "Education & Course Sales",
    "objective": "Conversions",
    "resultLabel": "Website Purchases",
    "resultsCount": 1,
    "costPerResult": 3277.99,
    "costPerResultUnit": "/ purchase",
    "amountSpent": 3277.99,
    "reach": 140678,
    "impressions": null,
    "frequency": 1.4,
    "dailyBudget": 1000,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "launchDateLabel": "11 Jun 2024",
    "launchMonthKey": "2024-06",
    "sourcePage": 4,
    "strategicNote": "Early broad-audience course test paused after data showed landing-page optimization was required."
  },
  {
    "id": "cafe-01",
    "campaignName": "Rasgulla Campaign 6-5-25",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 348,
    "costPerResult": 1.22,
    "costPerResultUnit": "/ visit",
    "amountSpent": 423.72,
    "reach": 26869,
    "impressions": 30514,
    "frequency": 1.14,
    "dailyBudget": 300,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "06 May 2025",
    "launchMonthKey": "2025-05",
    "sourcePage": 5,
    "strategicNote": "Signature dessert spotlight driving 348 local Instagram profile visits at ₹1.22 per visit."
  },
  {
    "id": "cafe-02",
    "campaignName": "Traffic-instagram-rasmalai-3-5-25",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 209,
    "costPerResult": 0.92,
    "costPerResultUnit": "/ visit",
    "amountSpent": 193.06,
    "reach": 8611,
    "impressions": 10175,
    "frequency": 1.18,
    "dailyBudget": 300,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "03 May 2025",
    "launchMonthKey": "2025-05",
    "sourcePage": 5,
    "strategicNote": "Lowest Cost Per Instagram Profile Visit across all accounts — ₹0.92 per visit."
  },
  {
    "id": "cafe-03",
    "campaignName": "26-04-25 Traffic Campaign",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 343,
    "costPerResult": 1.12,
    "costPerResultUnit": "/ visit",
    "amountSpent": 382.78,
    "reach": 22103,
    "impressions": 27642,
    "frequency": 1.25,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "26 Apr 2025",
    "launchMonthKey": "2025-04",
    "sourcePage": 5,
    "strategicNote": "Weekend cafe discovery traffic flight producing 343 profile visits at ₹1.12 each."
  },
  {
    "id": "cafe-04",
    "campaignName": "Insta Visit X-3-4-25",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 1087,
    "costPerResult": 1.03,
    "costPerResultUnit": "/ visit",
    "amountSpent": 1119.1,
    "reach": 87072,
    "impressions": 132757,
    "frequency": 1.52,
    "dailyBudget": 300,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "03 Apr 2025",
    "launchMonthKey": "2025-04",
    "sourcePage": 5,
    "strategicNote": "High-volume local traffic winner generating 1,087 Instagram profile visits at ₹1.03 each."
  },
  {
    "id": "cafe-05",
    "campaignName": "Offer Traffic Campaign 29-03-25",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 203,
    "costPerResult": 2.61,
    "costPerResultUnit": "/ visit",
    "amountSpent": 529.65,
    "reach": 30463,
    "impressions": 40530,
    "frequency": 1.33,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "29 Mar 2025",
    "launchMonthKey": "2025-03",
    "sourcePage": 5,
    "strategicNote": "Promotional menu offer campaign reaching 30K+ local foodies."
  },
  {
    "id": "cafe-06",
    "campaignName": "Phone Gabbar chaap",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 206,
    "costPerResult": 2.06,
    "costPerResultUnit": "/ visit",
    "amountSpent": 423.74,
    "reach": 48943,
    "impressions": 56145,
    "frequency": 1.15,
    "dailyBudget": 500,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 5,
    "strategicNote": "Local menu highlight campaign reaching 48.9K local viewers."
  },
  {
    "id": "cafe-07",
    "campaignName": "Holi ad 10-03-2025",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 472,
    "costPerResult": 1.8,
    "costPerResultUnit": "/ visit",
    "amountSpent": 847.46,
    "reach": 72118,
    "impressions": 92586,
    "frequency": 1.28,
    "dailyBudget": null,
    "budgetType": "Ad Set Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "10 Mar 2025",
    "launchMonthKey": "2025-03",
    "sourcePage": 5,
    "strategicNote": "Holi festival special driving 472 profile visits and 92.5K local impressions."
  },
  {
    "id": "cafe-08",
    "campaignName": "26-02-25 Traffic Campaign",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 615,
    "costPerResult": 1.1,
    "costPerResultUnit": "/ visit",
    "amountSpent": 677.97,
    "reach": 90327,
    "impressions": 117333,
    "frequency": 1.3,
    "dailyBudget": 300,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "26 Feb 2025",
    "launchMonthKey": "2025-02",
    "sourcePage": 5,
    "strategicNote": "Consistent ₹300/day local traffic campaign generating 615 visits at ₹1.10 each."
  },
  {
    "id": "cafe-09",
    "campaignName": "Awareness-momos-13-2-25",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 152814,
    "costPerResult": 3.37,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 514.97,
    "reach": 152814,
    "impressions": 189328,
    "frequency": 1.24,
    "dailyBudget": 200,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "13 Feb 2025",
    "launchMonthKey": "2025-02",
    "sourcePage": 5,
    "strategicNote": "Hyper-local Momos dish promo reaching 152K+ nearby users on a ₹200/day budget."
  },
  {
    "id": "cafe-10",
    "campaignName": "Traffic Campaign for Ig Visit - valentine day 7-2-25",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Traffic",
    "resultLabel": "IG Profile Visits",
    "resultsCount": 1389,
    "costPerResult": 1.46,
    "costPerResultUnit": "/ visit",
    "amountSpent": 2027.39,
    "reach": 96270,
    "impressions": 180298,
    "frequency": 1.87,
    "dailyBudget": 200,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "07 Feb 2025",
    "launchMonthKey": "2025-02",
    "sourcePage": 5,
    "strategicNote": "Highest-volume cafe traffic campaign — 1,389 Instagram profile visits for Valentine week."
  },
  {
    "id": "cafe-11",
    "campaignName": "20% off Awareness Campaign",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 91733,
    "costPerResult": 2.77,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 254.24,
    "reach": 91733,
    "impressions": 114808,
    "frequency": 1.25,
    "dailyBudget": 300,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "2025",
    "launchMonthKey": null,
    "sourcePage": 5,
    "strategicNote": "Local 20% discount awareness campaign achieving 91.7K reach at ₹2.77 per 1K."
  },
  {
    "id": "cafe-12",
    "campaignName": "weekend offer 11-1-25",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 28306,
    "costPerResult": 1.75,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 49.63,
    "reach": 28306,
    "impressions": 36392,
    "frequency": 1.29,
    "dailyBudget": 200,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "11 Jan 2025",
    "launchMonthKey": "2025-01",
    "sourcePage": 5,
    "strategicNote": "Micro-budget ₹49.63 weekend awareness boost reaching 28K+ local audiences."
  },
  {
    "id": "cafe-13",
    "campaignName": "New year offer",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 20482,
    "costPerResult": 2.11,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 43.28,
    "reach": 20482,
    "impressions": 23456,
    "frequency": 1.15,
    "dailyBudget": 200,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "Jan 2025",
    "launchMonthKey": "2025-01",
    "sourcePage": 5,
    "strategicNote": "New Year festive promo reaching 20.4K nearby residents on ₹43 spend."
  },
  {
    "id": "cafe-14",
    "campaignName": "25 Christmas Offer",
    "businessCategory": "Cafe & Hospitality",
    "objective": "Awareness",
    "resultLabel": "People Reached",
    "resultsCount": 28279,
    "costPerResult": 2.71,
    "costPerResultUnit": "/ 1K reach",
    "amountSpent": 76.58,
    "reach": 28279,
    "impressions": 34912,
    "frequency": 1.23,
    "dailyBudget": 200,
    "budgetType": "Daily Budget",
    "status": "Completed",
    "attribution": "7-day click",
    "launchDateLabel": "25 Dec 2024",
    "launchMonthKey": "2024-12",
    "sourcePage": 5,
    "strategicNote": "Christmas Eve & Day promotional awareness flight across 34.9K local impressions."
  }
];

export function formatINR(amount: number, decimals = 0): string {
  if (!Number.isFinite(amount)) return '₹0';
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatCompactNumber(val: number): string {
  if (!Number.isFinite(val)) return '0';
  const abs = Math.abs(val);
  if (abs >= 10_000_000) return `${(val / 10_000_000).toFixed(2)} Cr`;
  if (abs >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (abs >= 100_000) return `${(val / 100_000).toFixed(2)}L`;
  if (abs >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return Math.round(val).toLocaleString('en-IN');
}

export interface ExecutiveMetaKpis {
  campaignCount: number;
  totalCampaigns: number;
  totalSpend: number;
  totalLeads: number;
  totalLeadSpend: number;
  avgCpl: number;
  weightedAvgCpl: number;
  derivedAvgCpm: number;
  minCpl: number;
  totalReach: number;
  totalImpressions: number;
  avgFrequency: number;
  totalPurchases: number;
  totalWebsiteConversions: number;
  totalAppInstalls: number;
  totalMessages: number;
  totalProfileVisits: number;
  totalThruPlays: number;
}

export function computeExecutiveKpis(
  rows: VerifiedMetaCampaignRecord[] = FULL_META_ADS_CAMPAIGNS
): ExecutiveMetaKpis {
  let totalSpend = 0;
  let totalLeads = 0;
  let totalLeadSpend = 0;
  let minCpl = Infinity;
  let totalReach = 0;
  let totalImpressions = 0;
  let imprEligibleSpend = 0;
  let freqValidImpressions = 0;
  let freqValidReach = 0;
  let totalPurchases = 0;
  let totalWebsiteConversions = 0;
  let totalAppInstalls = 0;
  let totalMessages = 0;
  let totalProfileVisits = 0;
  let totalThruPlays = 0;

  for (const r of rows) {
    totalSpend += r.amountSpent;
    totalReach += r.reach;
    if (r.impressions !== null && r.impressions > 0) {
      totalImpressions += r.impressions;
      imprEligibleSpend += r.amountSpent;
      if (r.reach > 0 && r.impressions >= r.reach) {
        freqValidImpressions += r.impressions;
        freqValidReach += r.reach;
      }
    }
    if (r.objective === 'Lead Generation') {
      totalLeads += r.resultsCount;
      totalLeadSpend += r.amountSpent;
      if (r.resultsCount > 0 && r.costPerResult > 0 && r.costPerResult < minCpl) {
        minCpl = r.costPerResult;
      }
    } else if (r.objective === 'Conversions') {
      totalWebsiteConversions += r.resultsCount;
      if (r.resultLabel.toLowerCase().includes('purchase')) {
        totalPurchases += r.resultsCount;
      }
    } else if (r.objective === 'App Installs') {
      totalAppInstalls += r.resultsCount;
    } else if (r.objective === 'Messages') {
      totalMessages += r.resultsCount;
    } else if (r.objective === 'Traffic') {
      totalProfileVisits += r.resultsCount;
    } else if (r.objective === 'Video Views') {
      totalThruPlays += r.resultsCount;
    }
  }

  const weightedAvgCpl = totalLeads > 0 ? totalLeadSpend / totalLeads : 0;
  const derivedAvgCpm = totalImpressions > 0 ? (imprEligibleSpend / totalImpressions) * 1000 : 0;

  return {
    campaignCount: rows.length,
    totalCampaigns: rows.length,
    totalSpend,
    totalLeads,
    totalLeadSpend,
    avgCpl: weightedAvgCpl,
    weightedAvgCpl,
    derivedAvgCpm,
    minCpl: Number.isFinite(minCpl) ? minCpl : 0,
    totalReach,
    totalImpressions,
    avgFrequency: freqValidReach > 0 ? freqValidImpressions / freqValidReach : 0,
    totalPurchases,
    totalWebsiteConversions,
    totalAppInstalls,
    totalMessages,
    totalProfileVisits,
    totalThruPlays,
  };
}

export interface MonthlyCohortPoint {
  monthKey: string;
  monthLabel: string;
  spend: number;
  leads: number;
  avgCpl: number;
  reachMillions: number;
  impressionsMillions: number;
  campaignsLaunched: number;
}

export function computeMonthlyLaunchCohorts(
  rows: VerifiedMetaCampaignRecord[] = FULL_META_ADS_CAMPAIGNS
): MonthlyCohortPoint[] {
  const byMonth = new Map<
    string,
    {
      spend: number;
      leads: number;
      leadSpend: number;
      reach: number;
      impressions: number;
      count: number;
    }
  >();

  for (const r of rows) {
    if (!r.launchMonthKey) continue;
    const cur = byMonth.get(r.launchMonthKey) || {
      spend: 0,
      leads: 0,
      leadSpend: 0,
      reach: 0,
      impressions: 0,
      count: 0,
    };
    cur.spend += r.amountSpent;
    cur.reach += r.reach;
    cur.impressions += r.impressions || 0;
    cur.count += 1;
    if (r.objective === 'Lead Generation') {
      cur.leads += r.resultsCount;
      cur.leadSpend += r.amountSpent;
    }
    byMonth.set(r.launchMonthKey, cur);
  }

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, val]) => {
      const [yr, mo] = monthKey.split('-');
      const idx = Math.max(0, Math.min(11, Number(mo) - 1));
      return {
        monthKey,
        monthLabel: `${monthNames[idx] || mo} ${yr}`,
        spend: Number(val.spend.toFixed(2)),
        leads: val.leads,
        avgCpl: val.leads > 0 ? Number((val.leadSpend / val.leads).toFixed(2)) : 0,
        reachMillions: Number((val.reach / 1_000_000).toFixed(2)),
        impressionsMillions: Number((val.impressions / 1_000_000).toFixed(2)),
        campaignsLaunched: val.count,
      };
    });
}

export interface ObjectiveDistributionPoint {
  objective: string;
  count: number;
  spend: number;
  color: string;
}

const OBJECTIVE_COLORS: Record<string, string> = {
  'Lead Generation': '#A855F7',
  Awareness: '#7C3AED',
  Traffic: '#38BDF8',
  Conversions: '#F472B6',
  'App Installs': '#34D399',
  Messages: '#FBBF24',
  'Video Views': '#818CF8',
};

export function computeObjectiveDistribution(
  rows: VerifiedMetaCampaignRecord[] = FULL_META_ADS_CAMPAIGNS
): ObjectiveDistributionPoint[] {
  const byObj = new Map<string, { count: number; spend: number }>();
  for (const r of rows) {
    const cur = byObj.get(r.objective) || { count: 0, spend: 0 };
    cur.count += 1;
    cur.spend += r.amountSpent;
    byObj.set(r.objective, cur);
  }

  return Array.from(byObj.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([objective, val]) => ({
      objective,
      count: val.count,
      spend: Number(val.spend.toFixed(2)),
      color: OBJECTIVE_COLORS[objective] || '#A855F7',
    }));
}
