import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Copy, ExternalLink, Clock, CheckCircle } from 'lucide-react';
import { ShortenedUrl } from '@/types/url-shortener';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface URLResultsProps {
  urls: ShortenedUrl[];
}

export default function URLResults({ urls }: URLResultsProps) {
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const { toast } = useToast();

  const copyToClipboard = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedStates({ ...copiedStates, [id]: true });
      toast({
        title: 'Copied!',
        description: 'Short URL copied to clipboard',
      });
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [id]: false }));
      }, 2000);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to copy URL',
        variant: 'destructive',
      });
    }
  };

  const isExpired = (expiresAt: Date) => {
    return new Date() > expiresAt;
  };

  const getTimeRemaining = (expiresAt: Date) => {
    const now = new Date();
    const diff = expiresAt.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ${hours % 24}h remaining`;
    if (hours > 0) return `${hours}h ${minutes % 60}m remaining`;
    return `${minutes}m remaining`;
  };

  if (urls.length === 0) return null;

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-green-600" />
          Shortened URLs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {urls.map((url) => (
          <div key={url.id} className="p-4 border border-border rounded-lg bg-gradient-card space-y-3">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-sm font-medium text-muted-foreground">Original:</span>
                <span className="text-sm break-all">{url.originalUrl}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">Short URL:</span>
                <code className="px-2 py-1 bg-muted rounded text-sm font-mono">
                  {url.shortUrl}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyToClipboard(url.shortUrl, url.id)}
                  className="h-6 w-6 p-0"
                >
                  {copiedStates[url.id] ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => window.open(url.shortUrl, '_blank')}
                  className="h-6 w-6 p-0"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>Created: {format(url.createdAt, 'MMM d, yyyy HH:mm')}</span>
              </div>
              
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>Expires: {format(url.expiresAt, 'MMM d, yyyy HH:mm')}</span>
              </div>
              
              <Badge 
                variant={isExpired(url.expiresAt) ? "destructive" : "secondary"}
                className="text-xs"
              >
                {getTimeRemaining(url.expiresAt)}
              </Badge>
              
              <Badge variant="outline" className="text-xs">
                {url.clicks.length} clicks
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}