# Real Estate Affordability Calculator - Action Plan

## Project Overview
A web application that helps users find available properties based on their preferences and budget, aggregating listings from various real estate websites.

---

## Phase 1: Project Setup & Architecture

### 1.1 Initialize Project Structure
- [ ] Set up project repository with Git
- [ ] Choose tech stack:
  - **Frontend**: React/Next.js or Vue.js (for responsive UI)
  - **Backend**: Python (FastAPI/Flask) or Node.js (Express)
  - **Database**: PostgreSQL or MongoDB (for property caching)
  - **Scraping**: Python (BeautifulSoup, Scrapy, or Playwright)

### 1.2 Define Data Models
- [ ] User preferences schema:
  ```
  - preferred_location: {
      region: string (NCR, Region III, Region IV-A, etc.)
      province: string (Metro Manila, Cavite, Laguna, etc.)
      city: string (Makati, Taguig, Quezon City, etc.)
      barangay: string (optional)
    }
  - budget_min: number (PHP)
  - budget_max: number (PHP)
  - property_type: enum [
      Residential > Condo, House & Lot, Townhouse, Apartment
      Commercial > Office, Retail, Warehouse
      Land > Residential Lot, Commercial Lot, Farm Lot
    ]
  - market_type: enum [Pre-selling, Secondary/RFO (Ready for Occupancy)]
  ```
- [ ] Property listing schema:
  ```
  - id, title, description
  - price, location, property_type
  - market_type, bedrooms, bathrooms, area_sqm
  - source_url, source_site, scraped_at
  - images[], amenities[]
  ```

---

## Phase 2: Data Collection (Web Scraping)

### 2.1 Target Philippine Real Estate Websites

| Priority | Website | Focus | Difficulty |
|----------|---------|-------|------------|
| 1 | **Lamudi.com.ph** | Largest PH property site | Medium |
| 2 | **Property24.com.ph** | Wide range of listings | Medium |
| 3 | **Hoppler.com.ph** | Quality listings, good data | Easy |
| 4 | **Carousell.ph** (Property) | Secondary market focus | Medium |
| 5 | **Presello.com** | Pre-selling specialists | Easy |
| 6 | **MyProperty.ph** | Developer listings | Easy |
| 7 | **Dot Property PH** | Regional coverage | Medium |
| 8 | **ZipMatch.com** | Condo-focused | Medium |

**Start with**: Lamudi + Hoppler (best data quality, good coverage)

### 2.2 Build Scraping Infrastructure
- [ ] Create scraper modules for each target site
- [ ] Implement rate limiting and respectful scraping practices
- [ ] Handle anti-bot measures (rotating proxies, headers, delays)
- [ ] Set up scheduled scraping jobs (daily/hourly updates)
- [ ] Store scraped data in database with deduplication

### 2.3 Legal & Ethical Considerations
- [ ] Review robots.txt for each target site
- [ ] Consider using official APIs where available
- [ ] Implement proper attribution for listings
- [ ] Add disclaimer about data accuracy

---

## Phase 3: Backend Development

### 3.1 API Endpoints
- [ ] `POST /api/search` - Search properties with filters
- [ ] `GET /api/properties/{id}` - Get property details
- [ ] `GET /api/locations` - Get available locations/regions
- [ ] `GET /api/property-types` - Get property type options

### 3.2 User Account System
- [ ] User registration/login (email + password)
- [ ] Social login (Google, Facebook)
- [ ] User profile management
- [ ] Saved searches (store filter preferences)
- [ ] Favorite/saved properties list
- [ ] Search history

### 3.3 Search & Filtering Logic
- [ ] Implement location-based search (city, region, barangay)
- [ ] Budget range filtering
- [ ] Property type filtering
- [ ] Market type filtering (pre-selling vs secondary)
- [ ] Sorting options (price, date listed, relevance)

### 3.5 Affordability Calculator (PH-specific)
- [ ] Monthly amortization calculator (Pag-IBIG, Bank loans)
- [ ] Down payment calculator (typically 10-20% in PH)
- [ ] Loan eligibility estimation based on income
- [ ] Total cost breakdown:
  - Documentary Stamp Tax (1.5% of selling price)
  - Transfer Tax (0.5-0.75% depending on LGU)
  - Registration Fee
  - Notarial Fee
  - Agent Commission (if applicable)
- [ ] Pag-IBIG vs Bank loan comparison
- [ ] Pre-selling payment scheme calculator (spot DP, installment DP)

---

## Phase 4: Frontend Development

### 4.1 User Interface Components
- [ ] **Search Form**:
  - Location input (with autocomplete)
  - Budget range slider/inputs
  - Property type dropdown
  - Market type toggle (Pre-selling / Secondary)
  - Search button

- [ ] **Results Display**:
  - Property cards with image, price, location, key details
  - List/Grid view toggle
  - Pagination or infinite scroll
  - Sort dropdown

- [ ] **Property Detail View**:
  - Full property information
  - Image gallery
  - Affordability calculator widget
  - Link to original listing
  - Map integration

### 4.2 UX Enhancements
- [ ] Loading states and skeletons
- [ ] Empty state handling
- [ ] Error handling and messages
- [ ] Mobile-responsive design
- [ ] Save/favorite properties (optional)

---

## Phase 5: Deployment & Infrastructure

### 5.1 Deployment Setup
- [ ] Backend: Deploy to Railway, Render, or AWS
- [ ] Frontend: Deploy to Vercel or Netlify
- [ ] Database: Managed PostgreSQL (Supabase, Railway, or AWS RDS)
- [ ] Set up environment variables and secrets

### 5.2 Monitoring & Maintenance
- [ ] Set up error logging (Sentry)
- [ ] Monitor scraper health and success rates
- [ ] Database backup strategy
- [ ] Performance monitoring

---

## Phase 6: Testing & Launch

### 6.1 Testing
- [ ] Unit tests for scraper modules
- [ ] API integration tests
- [ ] Frontend component tests
- [ ] End-to-end user flow testing

### 6.2 Launch Checklist
- [ ] Beta testing with sample users
- [ ] Performance optimization
- [ ] SEO setup (if public-facing)
- [ ] Analytics integration

---

## Recommended Tech Stack (Final)

| Layer | Technology | Reason |
|-------|------------|--------|
| **Frontend** | Next.js 14 + Tailwind CSS + shadcn/ui | Fast, SEO-friendly, beautiful components |
| **Backend** | Python FastAPI | Async support, perfect for scraping integration |
| **Database** | PostgreSQL + Supabase | Auth built-in, real-time, generous free tier |
| **Scraping** | Playwright + BeautifulSoup | Handles JS-rendered pages |
| **Job Scheduler** | Celery + Redis (or APScheduler) | For batch scraping jobs |
| **Hosting** | Vercel (FE) + Railway (BE + DB) | Easy deployment, free/cheap tiers |
| **Auth** | Supabase Auth (or NextAuth.js) | Easy user management, social logins |

### Why This Stack?

1. **Next.js** - Server-side rendering helps with SEO (people searching "properties in Makati"), plus great developer experience

2. **FastAPI** - Python is the best language for web scraping (BeautifulSoup, Playwright, Scrapy all Python-native). FastAPI is modern and fast.

3. **Supabase** - Gives you PostgreSQL + Authentication + Real-time subscriptions in one. Perfect for user accounts and saved searches. Free tier is generous.

4. **Playwright** - Many PH real estate sites use JavaScript rendering. Playwright handles this better than simple HTTP requests.

5. **Celery/Redis** - Industry standard for scheduled background jobs (your batch scraping)

---

## Timeline Estimate

| Phase | Tasks |
|-------|-------|
| Phase 1 | Project setup, architecture decisions |
| Phase 2 | Scraper development for 2-3 sites |
| Phase 3 | Core API and search functionality |
| Phase 4 | Frontend UI implementation |
| Phase 5 | Deployment and integration |
| Phase 6 | Testing and launch |

---

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Websites blocking scrapers | Use rotating proxies, respectful delays |
| Data accuracy issues | Regular scraping, timestamp display |
| Legal concerns | Clear attribution, check ToS, use APIs when available |
| Performance with large datasets | Implement caching, pagination, indexing |

---

## Next Steps

1. **Decide on tech stack** - Confirm the technologies you want to use
2. **Start with one scraper** - Pick one site (e.g., Lamudi) and build a working scraper
3. **Build basic API** - Create search endpoint that queries scraped data
4. **Create simple UI** - Build the search form and results display
5. **Iterate and expand** - Add more sources and features incrementally

---

## Project Decisions (Confirmed)

| Question | Decision |
|----------|----------|
| Target Market | **Philippines only** |
| User Accounts | **Yes** - saved searches, favorites |
| Scraping Strategy | **Batch scraping** (scheduled daily/hourly) |
| Tech Stack | See recommended stack below |

---

## Future Considerations

- Property comparison feature
- Price history tracking
- Email alerts for new listings matching saved searches
- Mobile app version
