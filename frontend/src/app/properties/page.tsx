"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SearchForm from "@/components/SearchForm";
import PropertyCard from "@/components/PropertyCard";
import { MOCK_PROPERTIES } from "@/lib/mock-data";
import { formatPrice } from "@/lib/utils";
import {
  Grid3X3,
  List,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { Property, SearchFilters } from "@/types";

export default function PropertiesPage() {
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Get filters from URL params
  const filters: SearchFilters = {
    region: searchParams.get("region") || undefined,
    province: searchParams.get("province") || undefined,
    city: searchParams.get("city") || undefined,
    budgetMin: searchParams.get("budgetMin") ? Number(searchParams.get("budgetMin")) : undefined,
    budgetMax: searchParams.get("budgetMax") ? Number(searchParams.get("budgetMax")) : undefined,
    propertyCategory: searchParams.get("propertyCategory") || undefined,
    propertyType: searchParams.get("propertyType") || undefined,
    marketType: searchParams.get("marketType") || undefined,
  };

  // Count active filters
  const activeFilterCount = Object.values(filters).filter(v => v !== undefined && v !== "").length;

  // Filter and sort properties
  const filteredProperties = useMemo(() => {
    let result = [...MOCK_PROPERTIES];

    // Apply filters
    if (filters.region) {
      result = result.filter(p => p.region === filters.region);
    }
    if (filters.province) {
      result = result.filter(p => p.province === filters.province);
    }
    if (filters.city) {
      result = result.filter(p => p.city === filters.city);
    }
    if (filters.budgetMin) {
      result = result.filter(p => p.price >= filters.budgetMin!);
    }
    if (filters.budgetMax) {
      result = result.filter(p => p.price <= filters.budgetMax!);
    }
    if (filters.propertyCategory) {
      result = result.filter(p => p.propertyCategory === filters.propertyCategory);
    }
    if (filters.propertyType) {
      result = result.filter(p => p.propertyType === filters.propertyType);
    }
    if (filters.marketType) {
      result = result.filter(p => p.marketType === filters.marketType);
    }

    // Apply sorting
    switch (sortBy) {
      case "price_asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        result.sort((a, b) => new Date(b.scrapedAt).getTime() - new Date(a.scrapedAt).getTime());
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.scrapedAt).getTime() - new Date(b.scrapedAt).getTime());
        break;
    }

    return result;
  }, [filters, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);
  const paginatedProperties = filteredProperties.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      return newFavorites;
    });
  };

  // Get price range for display
  const priceRange = useMemo(() => {
    if (filteredProperties.length === 0) return null;
    const prices = filteredProperties.map(p => p.price);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
    };
  }, [filteredProperties]);

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <div className="bg-background border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Property Search</h1>
              <p className="text-muted-foreground">
                {filteredProperties.length} properties found
                {priceRange && ` • ${formatPrice(priceRange.min)} - ${formatPrice(priceRange.max)}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Filter toggle (mobile) */}
              <Button
                variant="outline"
                className="md:hidden gap-2"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge variant="secondary" className="ml-1">{activeFilterCount}</Badge>
                )}
              </Button>

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>

              {/* View mode */}
              <div className="hidden sm:flex border rounded-lg">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="icon"
                  className="rounded-r-none"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  size="icon"
                  className="rounded-l-none"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Active filters */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {Object.entries(filters).map(([key, value]) => {
                if (!value) return null;
                return (
                  <Badge key={key} variant="secondary" className="gap-1">
                    {key}: {value}
                    <button className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                );
              })}
              <Button variant="ghost" size="sm" className="h-6 text-xs">
                Clear all
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Filters (Desktop) */}
          <aside className={`lg:w-80 flex-shrink-0 ${showFilters ? "block" : "hidden lg:block"}`}>
            <Card className="sticky top-20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold">Filters</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="lg:hidden"
                    onClick={() => setShowFilters(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <SearchForm variant="compact" initialFilters={filters} />
              </CardContent>
            </Card>
          </aside>

          {/* Results */}
          <div className="flex-1">
            {filteredProperties.length === 0 ? (
              <Card className="p-12 text-center">
                <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No properties found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search filters to find more properties
                </p>
                <Button variant="outline">Clear Filters</Button>
              </Card>
            ) : (
              <>
                {/* Grid/List View */}
                <div className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
                    : "space-y-4"
                }>
                  {paginatedProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onFavorite={toggleFavorite}
                      isFavorited={favorites.has(property.id)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="icon"
                        onClick={() => setCurrentPage(page)}
                        className={page === currentPage ? "" : "hidden sm:inline-flex"}
                      >
                        {page}
                      </Button>
                    ))}

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Results info */}
                <p className="text-center text-sm text-muted-foreground mt-4">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredProperties.length)} of {filteredProperties.length} properties
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
