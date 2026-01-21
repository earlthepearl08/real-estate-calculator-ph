from abc import ABC, abstractmethod
from typing import List, Dict, Optional
from playwright.async_api import async_playwright
import asyncio
import random
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class BaseScraper(ABC):
    def __init__(self):
        self.source_site = self.get_source_name()
        self.base_url = self.get_base_url()
        self.delay_range = (2, 5)  # Seconds between requests

    @abstractmethod
    def get_source_name(self) -> str:
        """Return the name of the source site"""
        pass

    @abstractmethod
    def get_base_url(self) -> str:
        """Return the base URL of the site"""
        pass

    @abstractmethod
    async def get_listing_urls(self, page: int = 1) -> List[str]:
        """Get list of property listing URLs from a search page"""
        pass

    @abstractmethod
    async def parse_listing(self, url: str) -> Optional[Dict]:
        """Parse a single property listing page"""
        pass

    async def random_delay(self):
        """Add random delay between requests"""
        delay = random.uniform(*self.delay_range)
        await asyncio.sleep(delay)

    async def scrape_all(self, max_pages: int = 10) -> List[Dict]:
        """Main scraping method"""
        all_properties = []

        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            self.page = await browser.new_page()

            # Set realistic headers
            await self.page.set_extra_http_headers({
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Accept-Language": "en-US,en;q=0.9"
            })

            try:
                for page_num in range(1, max_pages + 1):
                    logger.info(f"Scraping page {page_num} of {self.source_site}")

                    listing_urls = await self.get_listing_urls(page_num)

                    if not listing_urls:
                        logger.info(f"No more listings found on page {page_num}")
                        break

                    for url in listing_urls:
                        try:
                            await self.random_delay()
                            property_data = await self.parse_listing(url)

                            if property_data:
                                property_data["source_site"] = self.source_site
                                property_data["source_url"] = url
                                all_properties.append(property_data)
                                logger.info(f"Scraped: {property_data.get('title', 'Unknown')[:50]}")

                        except Exception as e:
                            logger.error(f"Error scraping {url}: {e}")
                            continue

            finally:
                await browser.close()

        return all_properties
