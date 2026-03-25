export interface CultureMessage {
  title: string;
  content: string;
}

export interface CultureMission {
  mission: string;
  vision: string;
}

export interface CultureValueItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  order: number;
}

export interface CultureBehavior {
  id: string;
  title: string;
  description: string;
  category: string;
  order: number;
}

export interface CultureCampaign {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: "active" | "upcoming" | "ended";
  imageUrl: string;
  featured: boolean;
}

export interface CultureContent {
  id: string;
  title: string;
  shortDescription: string;
  category: string;
  fullText: string;
}

export interface CultureHighlight {
  id: string;
  employeeName: string;
  departmentName: string;
  message: string;
  period: string;
}

export interface CultureData {
  message: CultureMessage;
  mission: CultureMission;
  values: CultureValueItem[];
  behaviors: CultureBehavior[];
  campaigns: CultureCampaign[];
  contents: CultureContent[];
  highlights: CultureHighlight[];
}
