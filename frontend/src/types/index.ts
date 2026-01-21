export interface Property {
  id: string;
  title: string;
  description?: string;
  price: number;
  pricePerSqm?: number;

  // Location
  region?: string;
  province?: string;
  city: string;
  barangay?: string;
  address?: string;

  // Property details
  propertyCategory: "Residential" | "Commercial" | "Land";
  propertyType: string;
  marketType: "Pre-selling" | "Ready for Occupancy (RFO)";

  bedrooms?: number;
  bathrooms?: number;
  floorAreaSqm?: number;
  lotAreaSqm?: number;
  parkingSlots?: number;

  // Media
  images: string[];
  amenities?: string[];

  // Source
  sourceSite: string;
  sourceUrl: string;
  scrapedAt: string;

  // Developer info (for pre-selling)
  developer?: string;
  projectName?: string;
  turnoverDate?: string;
}

export interface SearchFilters {
  region?: string;
  province?: string;
  city?: string;
  budgetMin?: number;
  budgetMax?: number;
  propertyCategory?: string;
  propertyType?: string;
  marketType?: string;
  bedroomsMin?: number;
  sortBy?: "price_asc" | "price_desc" | "newest";
  page?: number;
  limit?: number;
}

export interface LoanCalculation {
  propertyPrice: number;
  downPayment: number;
  loanAmount: number;
  monthlyAmortization: number;
  totalInterest: number;
  totalPayment: number;
  documentaryStampTax: number;
  transferTax: number;
  registrationFee: number;
  notarialFee: number;
  totalClosingCosts: number;
  grandTotal: number;
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilters;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
}
