# PropFindPH - Real Estate Property Search

A modern web application to search and compare properties across the Philippines.

## Features

- **Property Search** - Filter by location, budget, property type, and market type
- **Property Listings** - Grid/list view with pagination
- **Property Details** - Full information with image gallery
- **Affordability Calculator** - Compare Bank vs Pag-IBIG loans, calculate monthly payments
- **Pre-selling Calculator** - Breakdown of reservation, spot DP, and installment payments
- **Favorites** - Save properties you're interested in
- **User Authentication** - Sign up/login with email or social accounts

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx           # Home page
│   │   ├── properties/        # Property search & details
│   │   ├── calculator/        # Loan calculator
│   │   ├── favorites/         # Saved properties
│   │   └── auth/              # Authentication
│   ├── components/            # React components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── SearchForm.tsx
│   │   └── PropertyCard.tsx
│   ├── lib/                   # Utilities
│   │   ├── utils.ts
│   │   └── mock-data.ts      # Sample property data
│   └── types/                 # TypeScript definitions
│       └── index.ts
├── public/                    # Static assets
├── tailwind.config.ts
├── next.config.js
└── package.json
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home page with hero search, featured properties, categories |
| `/properties` | Property search with filters and results |
| `/properties/[id]` | Property detail page with images, specs, calculator |
| `/calculator` | Full affordability calculator |
| `/favorites` | Saved properties (requires login) |
| `/auth/login` | Sign in / Sign up page |

## Configuration

To connect to a real backend API, update the API base URL:

```typescript
// src/lib/api.ts
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
```

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-key
```

## Building for Production

```bash
npm run build
npm start
```

## Deployment

The app is ready to deploy to Vercel:

```bash
npx vercel
```

## License

MIT
