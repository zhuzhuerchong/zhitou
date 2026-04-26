export type RiskLevel = '低' | '中' | '高';
export type MarketSentiment = '晴' | '阴' | '雨';

export interface Stock {
  id: string;
  code: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  recommendReason: string;
  riskLevel: RiskLevel;
  marketSentiment: MarketSentiment;
  industry: string;
  tags: string[];
  volume: string;
  turnover: string;
  pe: number;
  pb: number;
}

export interface User {
  id: string;
  deviceId?: string;
  name: string;
  mobile: string;
  avatar: string;
  isLoggedIn: boolean;
  isGuest: boolean;
  riskProfile: string;
  riskScore?: number;
  riskStatus: '未测评' | '测评中' | '已完成';
  watchList: string[];
  lastLogin?: string;
  sessionToken?: string;
  syncStatus: '已同步' | '同步中' | '异常';
  version: string;
  recommendationEnabled: boolean;
  pushSettings: {
    globalEnabled: boolean;
    items: {
      type: string;
      label: string;
      enabled: boolean;
      config: {
        price_change_pct?: number;
        amplitude?: 'low' | 'medium' | 'high';
        options?: string[];
      };
    }[];
  };
  behavioralData?: {
    recentStocks: string[];
    tempTags: string[];
  };
}

export interface EduContent {
  id: string;
  title: string;
  desc: string;
  category: string;
  icon: string;
  content: string;
  tags?: string[];
  coreConcept?: string;
  example?: string;
  attention?: string;
  terms?: { term: string; definition: string }[];
  relatedContentIds?: string[];
}

export interface Alert {
  id: string;
  stockId: string;
  type: '涨跌' | '异动' | '资讯';
  title: string;
  desc: string;
  time: string;
  analysis?: string;
}
