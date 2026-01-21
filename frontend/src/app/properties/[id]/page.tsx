"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { MOCK_PROPERTIES } from "@/lib/mock-data";
import { formatPrice } from "@/lib/utils";
import {
  ArrowLeft,
  Heart,
  Share2,
  ExternalLink,
  MapPin,
  Bed,
  Bath,
  Maximize,
  Car,
  Building2,
  Calendar,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Check,
  Phone,
  Mail,
} from "lucide-react";

export default function PropertyDetailPage() {
  const params = useParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);

  // Loan calculator state
  const [loanAmount, setLoanAmount] = useState(80); // % of property price
  const [loanTerm, setLoanTerm] = useState(20); // years
  const [interestRate, setInterestRate] = useState(6.5); // %
  const [loanType, setLoanType] = useState<"bank" | "pagibig">("bank");

  // Find property
  const property = MOCK_PROPERTIES.find(p => p.id === params.id);

  if (!property) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Property Not Found</h1>
        <p className="text-muted-foreground mb-8">The property you're looking for doesn't exist.</p>
        <Link href="/properties">
          <Button>Back to Properties</Button>
        </Link>
      </div>
    );
  }

  const defaultImage = "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200";
  const images = property.images.length > 0 ? property.images : [defaultImage];

  // Calculate loan details
  const propertyPrice = property.price;
  const downPayment = propertyPrice * (1 - loanAmount / 100);
  const loanPrincipal = propertyPrice * (loanAmount / 100);
  const monthlyRate = interestRate / 100 / 12;
  const numPayments = loanTerm * 12;

  // Monthly amortization formula
  const monthlyPayment = monthlyRate > 0
    ? (loanPrincipal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
      (Math.pow(1 + monthlyRate, numPayments) - 1)
    : loanPrincipal / numPayments;

  const totalPayment = monthlyPayment * numPayments;
  const totalInterest = totalPayment - loanPrincipal;

  // Philippine closing costs
  const docStampTax = propertyPrice * 0.015;
  const transferTax = propertyPrice * 0.005;
  const registrationFee = propertyPrice * 0.01;
  const notarialFee = propertyPrice * 0.01;
  const totalClosingCosts = docStampTax + transferTax + registrationFee + notarialFee;

  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Back button */}
      <div className="bg-background border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/properties">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Properties
            </Button>
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <Card className="overflow-hidden">
              <div className="relative h-[400px] md:h-[500px]">
                <Image
                  src={images[currentImageIndex]}
                  alt={property.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                />

                {/* Navigation buttons */}
                {images.length > 1 && (
                  <>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="absolute left-4 top-1/2 -translate-y-1/2"
                      onClick={prevImage}
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="absolute right-4 top-1/2 -translate-y-1/2"
                      onClick={nextImage}
                    >
                      <ChevronRight className="h-5 w-5" />
                    </Button>

                    {/* Image counter */}
                    <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
                      {currentImageIndex + 1} / {images.length}
                    </div>
                  </>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                  <Badge variant={property.marketType === "Pre-selling" ? "default" : "success"}>
                    {property.marketType}
                  </Badge>
                  <Badge variant="secondary">{property.sourceSite}</Badge>
                </div>
              </div>

              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div className="flex gap-2 p-4 overflow-x-auto">
                  {images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`relative w-20 h-16 rounded-md overflow-hidden flex-shrink-0 border-2 transition-all ${
                        index === currentImageIndex ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image src={img} alt="" fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </Card>

            {/* Property Info */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <Building2 className="h-4 w-4" />
                      <span>{property.propertyType} • {property.propertyCategory}</span>
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold mb-2">{property.title}</h1>
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>{property.address || `${property.city}, ${property.province || property.region}`}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setIsFavorited(!isFavorited)}
                    >
                      <Heart className={`h-5 w-5 ${isFavorited ? "fill-red-500 text-red-500" : ""}`} />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                <div className="text-3xl font-bold text-primary mb-6">
                  {formatPrice(property.price)}
                  {property.pricePerSqm && (
                    <span className="text-lg font-normal text-muted-foreground ml-2">
                      ({formatPrice(property.pricePerSqm)}/sqm)
                    </span>
                  )}
                </div>

                {/* Property specs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg mb-6">
                  {property.bedrooms !== undefined && (
                    <div className="flex items-center gap-2">
                      <Bed className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{property.bedrooms}</p>
                        <p className="text-sm text-muted-foreground">Bedrooms</p>
                      </div>
                    </div>
                  )}
                  {property.bathrooms !== undefined && (
                    <div className="flex items-center gap-2">
                      <Bath className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{property.bathrooms}</p>
                        <p className="text-sm text-muted-foreground">Bathrooms</p>
                      </div>
                    </div>
                  )}
                  {property.floorAreaSqm && (
                    <div className="flex items-center gap-2">
                      <Maximize className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{property.floorAreaSqm} sqm</p>
                        <p className="text-sm text-muted-foreground">Floor Area</p>
                      </div>
                    </div>
                  )}
                  {property.parkingSlots !== undefined && (
                    <div className="flex items-center gap-2">
                      <Car className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{property.parkingSlots}</p>
                        <p className="text-sm text-muted-foreground">Parking</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-3">Description</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {property.description}
                  </p>
                </div>

                {/* Amenities */}
                {property.amenities && property.amenities.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-3">Amenities</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {property.amenities.map((amenity, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Developer info (for pre-selling) */}
                {property.developer && (
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="h-5 w-5 text-primary" />
                      <span className="font-semibold">Developer: {property.developer}</span>
                    </div>
                    {property.projectName && (
                      <p className="text-sm text-muted-foreground">Project: {property.projectName}</p>
                    )}
                    {property.turnoverDate && (
                      <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Expected Turnover: {property.turnoverDate}</span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <Button className="w-full gap-2" size="lg" asChild>
                  <a href={property.sourceUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    View on {property.sourceSite}
                  </a>
                </Button>
                <Button variant="outline" className="w-full gap-2" size="lg">
                  <Phone className="h-4 w-4" />
                  Contact Agent
                </Button>
                <Button variant="outline" className="w-full gap-2" size="lg">
                  <Mail className="h-4 w-4" />
                  Send Inquiry
                </Button>
              </CardContent>
            </Card>

            {/* Loan Calculator */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Loan Calculator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Loan Type */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Loan Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={loanType === "bank" ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setLoanType("bank");
                        setInterestRate(6.5);
                      }}
                    >
                      Bank Loan
                    </Button>
                    <Button
                      variant={loanType === "pagibig" ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setLoanType("pagibig");
                        setInterestRate(loanTerm <= 10 ? 5.5 : loanTerm <= 20 ? 6.25 : 7);
                      }}
                    >
                      Pag-IBIG
                    </Button>
                  </div>
                </div>

                {/* Loan Amount % */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium">Loan Amount</label>
                    <span className="text-sm font-semibold">{loanAmount}%</span>
                  </div>
                  <Slider
                    value={[loanAmount]}
                    onValueChange={(value) => setLoanAmount(value[0])}
                    max={90}
                    min={50}
                    step={5}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Down Payment: {formatPrice(downPayment)}</span>
                    <span>Loan: {formatPrice(loanPrincipal)}</span>
                  </div>
                </div>

                {/* Loan Term */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium">Loan Term</label>
                    <span className="text-sm font-semibold">{loanTerm} years</span>
                  </div>
                  <Slider
                    value={[loanTerm]}
                    onValueChange={(value) => {
                      setLoanTerm(value[0]);
                      if (loanType === "pagibig") {
                        setInterestRate(value[0] <= 10 ? 5.5 : value[0] <= 20 ? 6.25 : 7);
                      }
                    }}
                    max={30}
                    min={5}
                    step={5}
                  />
                </div>

                {/* Interest Rate */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Interest Rate</label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      step={0.25}
                      min={1}
                      max={20}
                      className="w-24"
                    />
                    <span className="text-muted-foreground">% per year</span>
                  </div>
                </div>

                {/* Results */}
                <div className="border-t pt-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Payment</span>
                    <span className="font-bold text-lg text-primary">{formatPrice(monthlyPayment)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Interest</span>
                    <span>{formatPrice(totalInterest)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Payment</span>
                    <span>{formatPrice(totalPayment)}</span>
                  </div>
                </div>

                {/* Closing Costs */}
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">Estimated Closing Costs</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Documentary Stamp Tax (1.5%)</span>
                      <span>{formatPrice(docStampTax)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Transfer Tax (0.5%)</span>
                      <span>{formatPrice(transferTax)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Registration Fee (1%)</span>
                      <span>{formatPrice(registrationFee)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Notarial Fee (1%)</span>
                      <span>{formatPrice(notarialFee)}</span>
                    </div>
                    <div className="flex justify-between font-semibold pt-2 border-t">
                      <span>Total Closing Costs</span>
                      <span>{formatPrice(totalClosingCosts)}</span>
                    </div>
                  </div>
                </div>

                <Link href="/calculator" className="block">
                  <Button variant="outline" className="w-full">
                    Full Calculator
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
