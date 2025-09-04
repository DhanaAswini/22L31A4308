import { ShortenedUrl, UrlForm, ClickData } from '@/types/url-shortener';
import { storage } from './storage';
import { logger } from './logger';

export class UrlShortenerService {
  private readonly baseUrl = 'http://localhost:3000';
  private readonly defaultValidityMinutes = 30;

  generateShortCode(length: number = 6): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    
    let attempts = 0;
    const maxAttempts = 100;
    
    do {
      result = '';
      for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      attempts++;
    } while (storage.isShortCodeTaken(result) && attempts < maxAttempts);
    
    if (attempts >= maxAttempts) {
      throw new Error('Unable to generate unique short code');
    }
    
    return result;
  }

  validateUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  validateShortCode(shortCode: string): boolean {
    // Allow alphanumeric characters, 3-20 characters long
    const regex = /^[a-zA-Z0-9]{3,20}$/;
    return regex.test(shortCode);
  }

  async shortenUrl(form: UrlForm): Promise<ShortenedUrl> {
    logger.info('Starting URL shortening process', form);

    // Validate URL
    if (!this.validateUrl(form.originalUrl)) {
      const error = 'Invalid URL format';
      logger.error(error, { url: form.originalUrl });
      throw new Error(error);
    }

    // Handle custom shortcode
    let shortCode = form.customShortcode;
    if (shortCode) {
      if (!this.validateShortCode(shortCode)) {
        const error = 'Invalid shortcode format. Use 3-20 alphanumeric characters.';
        logger.error(error, { shortCode });
        throw new Error(error);
      }
      if (storage.isShortCodeTaken(shortCode)) {
        const error = 'Shortcode already taken';
        logger.error(error, { shortCode });
        throw new Error(error);
      }
    } else {
      shortCode = this.generateShortCode();
    }

    // Set validity
    const validityMinutes = form.validityMinutes || this.defaultValidityMinutes;
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + validityMinutes * 60 * 1000);

    const shortenedUrl: ShortenedUrl = {
      id: crypto.randomUUID(),
      originalUrl: form.originalUrl,
      shortCode,
      shortUrl: `${this.baseUrl}/${shortCode}`,
      createdAt,
      expiresAt,
      validityMinutes,
      clicks: [],
    };

    storage.addUrl(shortenedUrl);
    logger.info('URL shortened successfully', { 
      shortCode, 
      originalUrl: form.originalUrl,
      expiresAt: expiresAt.toISOString()
    });

    return shortenedUrl;
  }

  async shortenMultipleUrls(forms: UrlForm[]): Promise<ShortenedUrl[]> {
    if (forms.length > 5) {
      const error = 'Maximum 5 URLs can be shortened at once';
      logger.error(error, { count: forms.length });
      throw new Error(error);
    }

    const results: ShortenedUrl[] = [];
    const errors: string[] = [];

    for (let i = 0; i < forms.length; i++) {
      try {
        const result = await this.shortenUrl(forms[i]);
        results.push(result);
      } catch (error) {
        const errorMsg = `URL ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(errorMsg);
        logger.error('Failed to shorten URL in batch', { index: i, error: errorMsg });
      }
    }

    if (errors.length > 0 && results.length === 0) {
      throw new Error(`Failed to shorten URLs: ${errors.join(', ')}`);
    }

    return results;
  }

  recordClick(shortCode: string, source: string = 'direct'): void {
    const url = storage.getUrlByShortCode(shortCode);
    if (!url) {
      logger.error('Short code not found for click recording', { shortCode });
      return;
    }

    if (url.expiresAt < new Date()) {
      logger.warn('Attempted to click expired URL', { shortCode });
      return;
    }

    const clickData: ClickData = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      source,
      location: this.getGeoLocation(),
      userAgent: navigator.userAgent,
    };

    storage.addClick(shortCode, clickData);
  }

  private getGeoLocation(): string {
    // In a real app, this would use IP-based geolocation
    // For demo purposes, return a mock location
    const locations = ['New York, US', 'London, UK', 'Tokyo, JP', 'Sydney, AU', 'Toronto, CA'];
    return locations[Math.floor(Math.random() * locations.length)];
  }

  getAllUrls(): ShortenedUrl[] {
    storage.clearExpiredUrls(); // Clean up expired URLs
    return storage.getAllUrls();
  }

  getUrlByShortCode(shortCode: string): ShortenedUrl | undefined {
    return storage.getUrlByShortCode(shortCode);
  }
}

export const urlShortener = new UrlShortenerService();