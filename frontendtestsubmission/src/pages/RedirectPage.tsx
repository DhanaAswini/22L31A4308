import { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, ExternalLink, AlertCircle } from 'lucide-react';
import { urlShortener } from '@/lib/url-shortener';
import { logger } from '@/lib/logger';

export default function RedirectPage() {
  const { shortCode } = useParams<{ shortCode: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);

  useEffect(() => {
    const handleRedirect = async () => {
      if (!shortCode) {
        setError('Invalid short code');
        setLoading(false);
        return;
      }

      try {
        logger.info('Attempting redirect', { shortCode });
        
        const shortenedUrl = urlShortener.getUrlByShortCode(shortCode);
        
        if (!shortenedUrl) {
          setError('Short URL not found');
          logger.warn('Short code not found', { shortCode });
          setLoading(false);
          return;
        }

        if (shortenedUrl.expiresAt < new Date()) {
          setError('This short URL has expired');
          logger.warn('Attempted to access expired URL', { shortCode });
          setLoading(false);
          return;
        }

        // Record the click
        urlShortener.recordClick(shortCode, 'direct');
        
        setRedirectUrl(shortenedUrl.originalUrl);
        
        // Redirect after a short delay to show the redirect page
        setTimeout(() => {
          window.location.href = shortenedUrl.originalUrl;
        }, 2000);
        
      } catch (error) {
        logger.error('Redirect error', { shortCode, error });
        setError('An error occurred during redirect');
      } finally {
        setLoading(false);
      }
    };

    handleRedirect();
  }, [shortCode]);

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-elegant">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h1 className="text-xl font-semibold mb-2">Redirect Failed</h1>
            <p className="text-muted-foreground mb-4">{error}</p>
            <a
              href="/"
              className="text-primary hover:underline"
            >
              Go back to home
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-elegant">
          <CardContent className="p-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <h1 className="text-xl font-semibold mb-2">Redirecting...</h1>
            <p className="text-muted-foreground">
              Please wait while we redirect you to your destination.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-elegant">
        <CardContent className="p-6 text-center">
          <ExternalLink className="h-12 w-12 text-primary mx-auto mb-4" />
          <h1 className="text-xl font-semibold mb-2">Redirecting to:</h1>
          <p className="text-sm text-muted-foreground break-all mb-4 p-3 bg-muted rounded">
            {redirectUrl}
          </p>
          <p className="text-xs text-muted-foreground">
            If you are not redirected automatically, 
            <a 
              href={redirectUrl || '#'} 
              className="text-primary hover:underline ml-1"
            >
              click here
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}