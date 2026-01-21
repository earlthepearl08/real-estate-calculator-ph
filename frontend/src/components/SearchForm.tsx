"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, MapPin, Home, Building2, Landmark } from "lucide-react";
import { LOCATIONS, PROPERTY_TYPES, MARKET_TYPES, REGIONS } from "@/lib/mock-data";
import { SearchFilters } from "@/types";

interface SearchFormProps {
  variant?: "hero" | "compact";
  initialFilters?: SearchFilters;
}

export default function SearchForm({ variant = "hero", initialFilters }: SearchFormProps) {
  const router = useRouter();

  const [filters, setFilters] = useState<SearchFilters>({
    region: initialFilters?.region || "",
    province: initialFilters?.province || "",
    city: initialFilters?.city || "",
    budgetMin: initialFilters?.budgetMin,
    budgetMax: initialFilters?.budgetMax,
    propertyCategory: initialFilters?.propertyCategory || "",
    propertyType: initialFilters?.propertyType || "",
    marketType: initialFilters?.marketType || "",
  });

  const [provinces, setProvinces] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);

  // Update provinces when region changes
  useEffect(() => {
    if (filters.region && LOCATIONS[filters.region]) {
      setProvinces(Object.keys(LOCATIONS[filters.region]));
      setFilters(prev => ({ ...prev, province: "", city: "" }));
      setCities([]);
    } else {
      setProvinces([]);
      setCities([]);
    }
  }, [filters.region]);

  // Update cities when province changes
  useEffect(() => {
    if (filters.region && filters.province && LOCATIONS[filters.region]?.[filters.province]) {
      setCities(LOCATIONS[filters.region][filters.province]);
      setFilters(prev => ({ ...prev, city: "" }));
    } else {
      setCities([]);
    }
  }, [filters.province, filters.region]);

  // Reset property type when category changes
  useEffect(() => {
    setFilters(prev => ({ ...prev, propertyType: "" }));
  }, [filters.propertyCategory]);

  const handleSearch = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    });
    router.push(`/properties?${params.toString()}`);
  };

  const isCompact = variant === "compact";

  return (
    <Card className={isCompact ? "border-0 shadow-none" : "shadow-2xl"}>
      <CardContent className={isCompact ? "p-0" : "p-6"}>
        {!isCompact && (
          <Tabs defaultValue="buy" className="mb-6">
            <TabsList className="grid w-full max-w-xs grid-cols-2">
              <TabsTrigger value="buy">Buy</TabsTrigger>
              <TabsTrigger value="rent" disabled>Rent (Soon)</TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        <div className={`grid gap-4 ${isCompact ? "grid-cols-1 md:grid-cols-6" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"}`}>
          {/* Location - Region */}
          <div className="space-y-2">
            {!isCompact && <label className="text-sm font-medium flex items-center gap-1"><MapPin className="h-4 w-4" /> Region</label>}
            <Select
              value={filters.region}
              onValueChange={(value) => setFilters({ ...filters, region: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Region" />
              </SelectTrigger>
              <SelectContent>
                {REGIONS.map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Location - City */}
          <div className="space-y-2">
            {!isCompact && <label className="text-sm font-medium">City</label>}
            <Select
              value={filters.city}
              onValueChange={(value) => setFilters({ ...filters, city: value })}
              disabled={cities.length === 0}
            >
              <SelectTrigger>
                <SelectValue placeholder={provinces.length === 0 ? "Select region first" : "Select City"} />
              </SelectTrigger>
              <SelectContent>
                {cities.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Budget Range */}
          <div className="space-y-2">
            {!isCompact && <label className="text-sm font-medium">Min Budget (₱)</label>}
            <Input
              type="number"
              placeholder="Min Budget"
              value={filters.budgetMin || ""}
              onChange={(e) =>
                setFilters({ ...filters, budgetMin: e.target.value ? Number(e.target.value) : undefined })
              }
            />
          </div>

          <div className="space-y-2">
            {!isCompact && <label className="text-sm font-medium">Max Budget (₱)</label>}
            <Input
              type="number"
              placeholder="Max Budget"
              value={filters.budgetMax || ""}
              onChange={(e) =>
                setFilters({ ...filters, budgetMax: e.target.value ? Number(e.target.value) : undefined })
              }
            />
          </div>

          {/* Property Type */}
          <div className="space-y-2">
            {!isCompact && <label className="text-sm font-medium flex items-center gap-1"><Home className="h-4 w-4" /> Property Type</label>}
            <Select
              value={filters.propertyCategory}
              onValueChange={(value) => setFilters({ ...filters, propertyCategory: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Property Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Residential">
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4" /> Residential
                  </div>
                </SelectItem>
                <SelectItem value="Commercial">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" /> Commercial
                  </div>
                </SelectItem>
                <SelectItem value="Land">
                  <div className="flex items-center gap-2">
                    <Landmark className="h-4 w-4" /> Land
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Market Type */}
          <div className="space-y-2">
            {!isCompact && <label className="text-sm font-medium">Market Type</label>}
            <Select
              value={filters.marketType}
              onValueChange={(value) => setFilters({ ...filters, marketType: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pre-selling / RFO" />
              </SelectTrigger>
              <SelectContent>
                {MARKET_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Sub-type selector (only in hero mode) */}
        {!isCompact && filters.propertyCategory && (
          <div className="mt-4">
            <label className="text-sm font-medium mb-2 block">Specific Type</label>
            <div className="flex flex-wrap gap-2">
              {PROPERTY_TYPES[filters.propertyCategory]?.map((type) => (
                <Button
                  key={type}
                  variant={filters.propertyType === type ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilters({ ...filters, propertyType: type })}
                >
                  {type}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Search Button */}
        <div className={`mt-6 ${isCompact ? "" : "flex justify-center"}`}>
          <Button onClick={handleSearch} size={isCompact ? "default" : "xl"} className={isCompact ? "w-full" : "px-12"}>
            <Search className="mr-2 h-5 w-5" />
            Search Properties
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
