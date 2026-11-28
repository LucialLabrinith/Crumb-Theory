export type EnquiryStatus = 'new' | 'in-progress' | 'replied' | 'archived';

export interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  itemRef: string;
  preferredDate: string;
  message: string;
  status: EnquiryStatus;
  ownerNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomEbookItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  priceInr: number;
  priceUsd: string;
  description: string;
  highlights: string[];
  badge: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  announcement: string;
  onlineBatchStatus: string;
  offlineBatchStatus: string;
  nextWorkshopDate: string;
  contactNote: string;
}

export interface PublicStorefrontData {
  customEbooks: CustomEbookItem[];
  siteSettings: SiteSettings;
}

export interface OwnerDashboardData {
  enquiries: EnquiryRecord[];
  customEbooks: CustomEbookItem[];
  siteSettings: SiteSettings;
  envManaged: boolean;
  ownerSpecialId: string;
  stats: {
    totalEnquiries: number;
    newEnquiries: number;
    repliedEnquiries: number;
    activeCustomEbooks: number;
  };
}

export interface GoldenDetailItem {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  image?: string;
  modelType?:
    | 'croissant'
    | 'macarons'
    | 'cupcake'
    | 'basque-cheesecake'
    | 'lemon-tea-cake'
    | 'chocolate-walnut-cake'
    | 'cinnamon-apple-cake';
  priceOrMetric: string;
  specs: Array<{ label: string; value: string }>;
  description: string;
  highlights: string[];
  scienceNote?: string;
  voiceScript?: string;
  enquiryTopic: string;
}
