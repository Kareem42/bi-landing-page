export interface Sale {
  id: number;
  product: string;
  category: string;
  revenue: number;
  date: string;
}

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export type SalesApiResponse = ApiResponse<Sale[]>;
