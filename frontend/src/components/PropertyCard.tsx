"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Bed, Bath, Maximize, MapPin, Building2, ExternalLink } from "lucide-react";
import { Property } from "@/types";
import { formatPrice, formatPriceShort } from "@/lib/utils";

interface PropertyCardProps {
  property: Property;
  onFavorite?: (id: string) => void;
  isFavorited?: boolean;
}

export default function PropertyCard({ property, onFavorite, isFavorited = false }: PropertyCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const defaultImage = "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop";

  return (
    <Card
      className="property-card overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative h-52 overflow-hidden">
        <Image
          src={imageError ? defaultImage : (property.images?.[0] || defaultImage)}
          alt={property.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          onError={() => setImageError(true)}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge
            variant={property.marketType === "Pre-selling" ? "default" : "success"}
            className="shadow-md"
          >
            {property.marketType === "Pre-selling" ? "Pre-selling" : "RFO"}
          </Badge>
          {property.developer && (
            <Badge variant="secondary" className="shadow-md">
              {property.developer}
            </Badge>
          )}
        </div>

        {/* Favorite button */}
        <Button
          variant="ghost"
          size="icon"
          className={`absolute top-3 right-3 bg-white/90 hover:bg-white shadow-md transition-all ${
            isFavorited ? "text-red-500" : "text-gray-600"
          }`}
          onClick={(e) => {
            e.preventDefault();
            onFavorite?.(property.id);
          }}
        >
          <Heart className={`h-5 w-5 ${isFavorited ? "fill-current" : ""}`} />
        </Button>

        {/* Price on image */}
        <div className="absolute bottom-3 left-3">
          <p className="text-2xl font-bold text-white drop-shadow-lg">
            {formatPrice(property.price)}
          </p>
          {property.pricePerSqm && (
            <p className="text-sm text-white/80">
              {formatPriceShort(property.pricePerSqm)}/sqm
            </p>
          )}
        </div>

        {/* Source badge */}
        <div className="absolute bottom-3 right-3">
          <Badge variant="outline" className="bg-white/90 text-xs">
            {property.sourceSite}
          </Badge>
        </div>
      </div>

      <CardContent className="p-4">
        {/* Property Type */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Building2 className="h-4 w-4" />
          <span>{property.propertyType}</span>
          <span className="text-muted-foreground/50">•</span>
          <span>{property.propertyCategory}</span>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-lg line-clamp-2 mb-2 group-hover:text-primary transition-colors">
          {property.title}
        </h3>

        {/* Location */}
        <div className="flex items-center text-muted-foreground mb-3">
          <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
          <span className="text-sm truncate">{property.city}, {property.province || property.region}</span>
        </div>

        {/* Property specs */}
        <div className="flex gap-4 text-sm text-muted-foreground mb-4">
          {property.bedrooms !== undefined && property.bedrooms > 0 && (
            <div className="flex items-center gap-1">
              <Bed className="h-4 w-4" />
              <span>{property.bedrooms} {property.bedrooms === 1 ? "Bed" : "Beds"}</span>
            </div>
          )}
          {property.bathrooms !== undefined && property.bathrooms > 0 && (
            <div className="flex items-center gap-1">
              <Bath className="h-4 w-4" />
              <span>{property.bathrooms} {property.bathrooms === 1 ? "Bath" : "Baths"}</span>
            </div>
          )}
          {property.floorAreaSqm && (
            <div className="flex items-center gap-1">
              <Maximize className="h-4 w-4" />
              <span>{property.floorAreaSqm} sqm</span>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <Link href={`/properties/${property.id}`} className="flex-1">
            <Button variant="default" className="w-full">
              View Details
            </Button>
          </Link>
          <Button variant="outline" size="icon" asChild>
            <a href={property.sourceUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
