export interface AdListProps {
  adsetId: string;
  rightContent?: React.ReactNode;
  backBtn?: boolean;
}

export interface AdSetListProps {
  campaignId: string;
  rightContent?: React.ReactNode;
  backBtn?: boolean;
}

export interface CampaignListProps {
  accountId: string;
  rightContent?: React.ReactNode;
  backBtn?: boolean;
}

export interface CampaignStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (status: string) => void;
  isLoading?: boolean;
  currentStatus?: string;
}

export interface CreativePerformance {
  ad_id: string;
  name: string;
  image: string | null;
  spend: number;
  results: number;
  cost_per_result: number;
}

export interface CreativePerformanceTableProps {
  data?: CreativePerformance[];
  isLoading: boolean;
  currency?: string;
}

export interface DemographicData {
  age: string;
  gender: string;
  spend: number;
  reach: number;
  results: number;
  cpr: number;
}

export interface InsightsDemographicsChartProps {
  data?: DemographicData[];
  isLoading: boolean;
}

export interface PlatformData {
  platform: string;
  spend: number;
  reach: number;
  results: number;
}

export interface InsightsPlatformsChartProps {
  data?: PlatformData[];
  isLoading: boolean;
}

export interface InsightsSummary {
  total_spend: number;
  total_impressions: number;
  total_reach: number;
  total_clicks: number;
  total_conversions: number;
  cost_per_result: number;
}

export interface InsightsStatsGridProps {
  summary?: InsightsSummary;
  isLoading: boolean;
  currency?: string;
}

export interface ChartDataPoint {
  date: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  conversions: number;
}

export interface InsightsTrendChartProps {
  data?: ChartDataPoint[];
  isLoading: boolean;
  periodDays?: number;
  currency?: string;
}

export interface FacebookFeedPreviewProps {
  ad: any;
  videoUrl: string;
  imageUrl: string;
  isVideo: boolean;
}

export interface FacebookNotificationPreviewProps {
  ad: any;
}

export interface InstagramFeedPreviewProps {
  ad: any;
  videoUrl: string;
  imageUrl: string;
  isVideo: boolean;
}

export interface InstagramStoryPreviewProps {
  ad: any;
  videoUrl: string;
  imageUrl: string;
  isVideo: boolean;
}

export interface AdPreviewProps {
  ad: any;
  platform?: string[];
}

export interface AdCampaignWizardProps {
  adAccountId: string;
  campaignId?: string;
  adsetId?: string;
  initialData?: any;
}

/**
 * Meta's ad targeting geography. `key` values come from Meta's own
 * `adgeolocation` search and are the ONLY thing Meta accepts - a Google place
 * id or a lat/lng cannot be substituted. Countries are plain ISO-2 codes
 * because that is what Meta uses as the country key.
 */
export interface MetaGeoRegion {
  key: string;
  name: string;
  country_code?: string | null;
}

export interface MetaGeoCity {
  key: string;
  name: string;
  country_code?: string | null;
  region?: string | null;
  /** Meta accepts 17-80 km (or 10-50 miles) around a city centre. */
  radius?: number;
  distance_unit?: "kilometer" | "mile";
}

export interface MetaGeoLocations {
  countries: string[];
  regions?: MetaGeoRegion[];
  cities?: MetaGeoCity[];
}

export interface GeoLocationSelectorProps {
  value: MetaGeoLocations;
  onChange: (value: MetaGeoLocations) => void;
}

export interface MetaGeoSearchResult {
  key: string;
  name: string;
  type: "country" | "region" | "city" | "zip" | "geo_market" | string;
  country_code: string | null;
  country_name: string | null;
  region: string | null;
  region_id: number | null;
  supports_region: boolean | null;
  supports_city: boolean | null;
  label: string;
}

