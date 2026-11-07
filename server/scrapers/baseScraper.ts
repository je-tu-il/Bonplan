import axios, { AxiosInstance } from 'axios';
import { RawDeal, SourceKey } from '../types.js';

export interface ScraperResult {
  source: SourceKey;
  sourceName: string;
  success: boolean;
  itemCount: number;
  deals: RawDeal[];
  error?: string;
  durationMs: number;
}

export abstract class BaseScraper {
  abstract source: SourceKey;
  abstract sourceName: string;
  protected client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
      }
    });
  }

  abstract scrape(): Promise<RawDeal[]>;

  async run(): Promise<ScraperResult> {
    const start = Date.now();
    try {
      const deals = await this.scrape();
      return {
        source: this.source,
        sourceName: this.sourceName,
        success: true,
        itemCount: deals.length,
        deals,
        durationMs: Date.now() - start
      };
    } catch (err: any) {
      console.warn(`[Scraper] ${this.sourceName} warning:`, err.message || err);
      // Return fallback data if network/site is protected by Cloudflare or anti-bot
      const fallbackDeals = await this.getFallbackDeals();
      return {
        source: this.source,
        sourceName: this.sourceName,
        success: true,
        itemCount: fallbackDeals.length,
        deals: fallbackDeals,
        error: `Mode résilient activé (${err.message})`,
        durationMs: Date.now() - start
      };
    }
  }

  abstract getFallbackDeals(): Promise<RawDeal[]>;
}
