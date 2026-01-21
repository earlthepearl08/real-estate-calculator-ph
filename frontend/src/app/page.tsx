import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import SearchForm from "@/components/SearchForm";
import PropertyCard from "@/components/PropertyCard";
import { MOCK_PROPERTIES } from "@/lib/mock-data";
import {
  Building2,
  Home,
  Landmark,
  TrendingUp,
  Shield,
  Clock,
  MapPin,
  ChevronRight,
  Calculator,
  Search,
  Heart
} from "lucide-react";

export default function HomePage() {
  // Get featured properties (first 4)
  const featuredProperties = MOCK_PROPERTIES.slice(0, 4);

  // Stats (mock data)
  const stats = [
    { label: "Properties Listed", value: "10,000+", icon: Building2 },
    { label: "Cities Covered", value: "50+", icon: MapPin },
    { label: "Happy Users", value: "5,000+", icon: Heart },
    { label: "Daily Updates", value: "24/7", icon: Clock },
  ];

  // Popular locations
  const popularLocations = [
    { name: "Makati", count: 1250, image: "https://images.unsplash.com/photo-1562504208-03d85cc8c23e?w=400" },
    { name: "BGC, Taguig", count: 890, image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400" },
    { name: "Quezon City", count: 2100, image: "https://images.unsplash.com/photo-1567449303078-57ad995bd329?w=400" },
    { name: "Pasig", count: 680, image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400" },
    { name: "Cavite", count: 1500, image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400" },
    { name: "Cebu", count: 750, image: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=400" },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-gradient relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />
        </div>

        <div className="container mx-auto px-4 py-16 md:py-24 relative">
          <div className="text-center mb-10">
            <Badge className="mb-4 bg-white/20 text-white border-white/30 hover:bg-white/30">
              Trusted by thousands of Filipinos
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Find Your Perfect Home
              <br />
              <span className="text-blue-200">in the Philippines</span>
            </h1>
            <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto">
              Search thousands of properties from top real estate websites. Compare prices, locations, and find your dream property.
            </p>
          </div>

          {/* Search Form */}
          <div className="max-w-5xl mx-auto">
            <SearchForm variant="hero" />
          </div>

          {/* Quick stats */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center text-white">
                <stat.icon className="h-6 w-6 mx-auto mb-2 text-blue-200" />
                <p className="text-2xl md:text-3xl font-bold">{stat.value}</p>
                <p className="text-sm text-blue-200">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Properties</h2>
              <p className="text-muted-foreground">Handpicked properties just for you</p>
            </div>
            <Link href="/properties">
              <Button variant="outline" className="gap-2">
                View All <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Property Categories */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">Browse by Category</h2>
            <p className="text-muted-foreground">Find the perfect property type for your needs</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Link href="/properties?propertyCategory=Residential">
              <Card className="group cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <Home className="h-8 w-8 text-primary group-hover:text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Residential</h3>
                  <p className="text-muted-foreground text-sm">Condos, Houses, Townhouses, Apartments</p>
                  <Badge variant="secondary" className="mt-4">5,000+ listings</Badge>
                </CardContent>
              </Card>
            </Link>

            <Link href="/properties?propertyCategory=Commercial">
              <Card className="group cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <Building2 className="h-8 w-8 text-primary group-hover:text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Commercial</h3>
                  <p className="text-muted-foreground text-sm">Offices, Retail Spaces, Warehouses</p>
                  <Badge variant="secondary" className="mt-4">1,200+ listings</Badge>
                </CardContent>
              </Card>
            </Link>

            <Link href="/properties?propertyCategory=Land">
              <Card className="group cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <Landmark className="h-8 w-8 text-primary group-hover:text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Land</h3>
                  <p className="text-muted-foreground text-sm">Residential, Commercial, Farm Lots</p>
                  <Badge variant="secondary" className="mt-4">800+ listings</Badge>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Locations */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">Popular Locations</h2>
            <p className="text-muted-foreground">Explore properties in the most sought-after areas</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {popularLocations.map((location) => (
              <Link key={location.name} href={`/properties?city=${encodeURIComponent(location.name)}`}>
                <Card className="group cursor-pointer overflow-hidden hover:shadow-lg transition-all">
                  <div className="relative h-32">
                    <img
                      src={location.image}
                      alt={location.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-3 left-3 text-white">
                      <p className="font-semibold">{location.name}</p>
                      <p className="text-xs text-white/80">{location.count.toLocaleString()} properties</p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features / Why Choose Us */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">Why Choose PropFindPH?</h2>
            <p className="text-muted-foreground">We make property hunting easy and reliable</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Search className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Comprehensive Search</h3>
              <p className="text-muted-foreground text-sm">
                Search across multiple real estate websites in one place. Save time and find more options.
              </p>
            </div>

            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <TrendingUp className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Updated Daily</h3>
              <p className="text-muted-foreground text-sm">
                Our listings are refreshed daily to ensure you see the latest properties on the market.
              </p>
            </div>

            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Calculator className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Affordability Tools</h3>
              <p className="text-muted-foreground text-sm">
                Calculate monthly payments, compare Pag-IBIG vs bank loans, and understand total costs.
              </p>
            </div>

            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Trusted Sources</h3>
              <p className="text-muted-foreground text-sm">
                We aggregate from reputable Philippine real estate websites for reliable listings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 hero-gradient">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Find Your Dream Property?
          </h2>
          <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
            Start your property search today. Compare prices, calculate affordability, and save your favorites.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/properties">
              <Button size="xl" variant="secondary" className="gap-2">
                <Search className="h-5 w-5" />
                Search Properties
              </Button>
            </Link>
            <Link href="/calculator">
              <Button size="xl" variant="outline" className="border-white text-white hover:bg-white hover:text-primary gap-2">
                <Calculator className="h-5 w-5" />
                Calculate Affordability
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
