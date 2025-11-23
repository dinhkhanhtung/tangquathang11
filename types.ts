export enum WebType {
  LANDING = 'Landing Page / Giới Thiệu',
  ECOMMERCE = 'Bán Hàng / E-commerce',
}

export interface FormData {
  webType: WebType;
  webName: string;
  description: string;
  address: string;
  phone: string;
  email: string; // Added as a suggestion
}

export interface NotionConfig {
  token: string;
  databaseId: string;
}
