"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PropertyCard from "@/components/PropertyCard";
import { MOCK_PROPERTIES } from "@/lib/mock-data";
import { Heart, Search, LogIn } from "lucide-react";

export default function FavoritesPage() {
  // In a real app, this would come from auth state/database
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set(["1", "3", "5"])); // Mock favorites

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

  const favoriteProperties = MOCK_PROPERTIES.filter(p => favorites.has(p.id));

  // Not logged in state
  if (!isLoggedIn) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-muted/30">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
              <Heart className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Save Your Favorites</h1>
            <p className="text-muted-foreground mb-6">
              Sign in to save properties you love and access them from any device.
            </p>
            <div className="space-y-3">
              <Button className="w-full gap-2" size="lg" onClick={() => setIsLoggedIn(true)}>
                <LogIn className="h-4 w-4" />
                Sign In to Continue
              </Button>
              <p className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link href="/auth/login" className="text-primary hover:underline">
                  Sign up for free
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Logged in but no favorites
  if (favoriteProperties.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-muted/30">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <Heart className="h-8 w-8 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold mb-2">No Saved Properties</h1>
            <p className="text-muted-foreground mb-6">
              Start exploring and save properties you're interested in by clicking the heart icon.
            </p>
            <Link href="/properties">
              <Button className="gap-2" size="lg">
                <Search className="h-4 w-4" />
                Browse Properties
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Logged in with favorites
  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Saved Properties</h1>
            <p className="text-muted-foreground">
              {favoriteProperties.length} {favoriteProperties.length === 1 ? "property" : "properties"} saved
            </p>
          </div>
          <Link href="/properties">
            <Button variant="outline" className="gap-2">
              <Search className="h-4 w-4" />
              Find More
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favoriteProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onFavorite={toggleFavorite}
              isFavorited={true}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
