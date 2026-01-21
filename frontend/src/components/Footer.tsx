import Link from "next/link";
import { Building2, Facebook, Twitter, Instagram, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Building2 className="h-5 w-5" />
              </div>
              <span className="font-bold text-xl">
                PropFind<span className="text-primary">PH</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Find your perfect property in the Philippines. We aggregate listings from top real estate websites to help you make informed decisions.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/properties" className="hover:text-primary">Search Properties</Link></li>
              <li><Link href="/calculator" className="hover:text-primary">Loan Calculator</Link></li>
              <li><Link href="/favorites" className="hover:text-primary">Saved Properties</Link></li>
              <li><Link href="#" className="hover:text-primary">Property Guides</Link></li>
            </ul>
          </div>

          {/* Property Types */}
          <div>
            <h4 className="font-semibold mb-4">Property Types</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/properties?propertyType=Condo" className="hover:text-primary">Condominiums</Link></li>
              <li><Link href="/properties?propertyType=House+%26+Lot" className="hover:text-primary">House & Lot</Link></li>
              <li><Link href="/properties?propertyType=Townhouse" className="hover:text-primary">Townhouse</Link></li>
              <li><Link href="/properties?propertyCategory=Commercial" className="hover:text-primary">Commercial</Link></li>
              <li><Link href="/properties?propertyCategory=Land" className="hover:text-primary">Land</Link></li>
            </ul>
          </div>

          {/* Popular Locations */}
          <div>
            <h4 className="font-semibold mb-4">Popular Locations</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/properties?city=Makati" className="hover:text-primary">Makati City</Link></li>
              <li><Link href="/properties?city=Taguig" className="hover:text-primary">BGC, Taguig</Link></li>
              <li><Link href="/properties?city=Quezon+City" className="hover:text-primary">Quezon City</Link></li>
              <li><Link href="/properties?city=Pasig" className="hover:text-primary">Pasig City</Link></li>
              <li><Link href="/properties?province=Cavite" className="hover:text-primary">Cavite</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t pt-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} PropFindPH. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link href="#" className="hover:text-primary">Privacy Policy</Link>
              <Link href="#" className="hover:text-primary">Terms of Service</Link>
              <Link href="#" className="hover:text-primary">Contact Us</Link>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Disclaimer: Property information is aggregated from various sources. Please verify details directly with property owners or agents.
          </p>
        </div>
      </div>
    </footer>
  );
}
