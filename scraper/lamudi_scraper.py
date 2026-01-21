from .base_scraper import BaseScraper
from typing import List, Dict, Optional
from bs4 import BeautifulSoup
import re

class LamudiScraper(BaseScraper):
    def get_source_name(self) -> str:
        return "Lamudi"

    def get_base_url(self) -> str:
        return "https://www.lamudi.com.ph"

    async def get_listing_urls(self, page: int = 1) -> List[str]:
        """Get listing URLs from Lamudi search results"""
        search_url = f"{self.base_url}/buy/?page={page}"

        await self.page.goto(search_url, wait_until="networkidle")
        await self.page.wait_for_selector("[data-listing-id]", timeout=10000)

        content = await self.page.content()
        soup = BeautifulSoup(content, "html.parser")

        urls = []
        for listing in soup.select("[data-listing-id] a[href*='/buy/']"):
            href = listing.get("href")
            if href and "/buy/" in href:
                full_url = href if href.startswith("http") else self.base_url + href
                if full_url not in urls:
                    urls.append(full_url)

        return urls

    async def parse_listing(self, url: str) -> Optional[Dict]:
        """Parse a Lamudi property listing"""
        await self.page.goto(url, wait_until="networkidle")

        content = await self.page.content()
        soup = BeautifulSoup(content, "html.parser")

        try:
            # Title
            title_elem = soup.select_one("h1")
            title = title_elem.text.strip() if title_elem else None

            # Price
            price_elem = soup.select_one("[class*='Price']")
            price_text = price_elem.text.strip() if price_elem else "0"
            price = self.parse_price(price_text)

            # Location
            location_elem = soup.select_one("[class*='Location']")
            location = location_elem.text.strip() if location_elem else ""
            city = self.extract_city(location)

            # Property details
            bedrooms = self.extract_number(soup, "bedroom")
            bathrooms = self.extract_number(soup, "bathroom")
            floor_area = self.extract_area(soup, "floor")
            lot_area = self.extract_area(soup, "lot")

            # Property type detection
            property_type = self.detect_property_type(title, soup)
            market_type = self.detect_market_type(soup)

            # Images
            images = []
            for img in soup.select("[class*='Gallery'] img, [class*='carousel'] img"):
                src = img.get("src") or img.get("data-src")
                if src and "placeholder" not in src:
                    images.append(src)

            # Description
            desc_elem = soup.select_one("[class*='Description']")
            description = desc_elem.text.strip() if desc_elem else None

            return {
                "title": title,
                "description": description,
                "price": price,
                "city": city,
                "region": "NCR",  # Default, should be parsed
                "property_category": "Residential",
                "property_type": property_type,
                "market_type": market_type,
                "bedrooms": bedrooms,
                "bathrooms": bathrooms,
                "floor_area_sqm": floor_area,
                "lot_area_sqm": lot_area,
                "images": images[:10]  # Limit to 10 images
            }

        except Exception as e:
            print(f"Error parsing listing: {e}")
            return None

    def parse_price(self, price_text: str) -> float:
        """Extract numeric price from text like '₱ 5,500,000'"""
        numbers = re.findall(r'[\d,]+', price_text.replace(",", ""))
        if numbers:
            return float(numbers[0].replace(",", ""))
        return 0

    def extract_city(self, location: str) -> str:
        """Extract city from location string"""
        known_cities = ["Makati", "Taguig", "BGC", "Quezon City", "Pasig", "Mandaluyong"]
        for city in known_cities:
            if city.lower() in location.lower():
                return city
        return location.split(",")[0].strip() if location else "Unknown"

    def extract_number(self, soup, keyword: str) -> Optional[int]:
        """Extract number associated with keyword (bedrooms, bathrooms)"""
        for elem in soup.find_all(text=re.compile(keyword, re.I)):
            parent = elem.parent
            numbers = re.findall(r'\d+', parent.text if parent else elem)
            if numbers:
                return int(numbers[0])
        return None

    def extract_area(self, soup, keyword: str) -> Optional[float]:
        """Extract area in sqm"""
        for elem in soup.find_all(text=re.compile(f'{keyword}.*sqm|sqm.*{keyword}', re.I)):
            numbers = re.findall(r'[\d,]+(?:\.\d+)?', elem)
            if numbers:
                return float(numbers[0].replace(",", ""))
        return None

    def detect_property_type(self, title: str, soup) -> str:
        """Detect property type from title/content"""
        title_lower = (title or "").lower()

        if "condo" in title_lower or "condominium" in title_lower:
            return "Condo"
        elif "house" in title_lower and "lot" in title_lower:
            return "House & Lot"
        elif "townhouse" in title_lower:
            return "Townhouse"
        elif "apartment" in title_lower:
            return "Apartment"
        elif "lot" in title_lower:
            return "Residential Lot"
        elif "office" in title_lower:
            return "Office Space"

        return "Condo"  # Default

    def detect_market_type(self, soup) -> str:
        """Detect market type (Pre-selling or RFO) from content"""
        content_lower = soup.text.lower()
        if "pre-selling" in content_lower or "preselling" in content_lower:
            return "Pre-selling"
        return "Ready for Occupancy (RFO)"
