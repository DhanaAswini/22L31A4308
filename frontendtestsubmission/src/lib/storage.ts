import { ShortenedUrl, ClickData } from '@/types/url-shortener';
import { logger } from './logger';

const STORAGE_KEY = 'url_shortener_data';

export class StorageService {
  private data: ShortenedUrl[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.data = parsed.map((item: any) => ({
          ...item,
          createdAt: new Date(item.createdAt),
          expiresAt: new Date(item.expiresAt),
          clicks: item.clicks.map((click: any) => ({
            ...click,
            timestamp: new Date(click.timestamp),
          })),
        }));
        logger.info('Data loaded from storage', { count: this.data.length });
      }
    } catch (error) {
      logger.error('Failed to load data from storage', error);
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      logger.info('Data saved to storage', { count: this.data.length });
    } catch (error) {
      logger.error('Failed to save data to storage', error);
    }
  }

  getAllUrls(): ShortenedUrl[] {
    return [...this.data];
  }

  getUrlByShortCode(shortCode: string): ShortenedUrl | undefined {
    return this.data.find(url => url.shortCode === shortCode);
  }

  addUrl(url: ShortenedUrl): void {
    this.data.push(url);
    this.saveToStorage();
    logger.info('URL added to storage', { shortCode: url.shortCode });
  }

  addClick(shortCode: string, clickData: ClickData): void {
    const url = this.data.find(u => u.shortCode === shortCode);
    if (url) {
      url.clicks.push(clickData);
      this.saveToStorage();
      logger.info('Click recorded', { shortCode, clickId: clickData.id });
    }
  }

  isShortCodeTaken(shortCode: string): boolean {
    return this.data.some(url => url.shortCode === shortCode);
  }

  clearExpiredUrls(): void {
    const now = new Date();
    const initialCount = this.data.length;
    this.data = this.data.filter(url => url.expiresAt > now);
    const removedCount = initialCount - this.data.length;
    
    if (removedCount > 0) {
      this.saveToStorage();
      logger.info('Expired URLs cleaned up', { removedCount });
    }
  }
}

export const storage = new StorageService();