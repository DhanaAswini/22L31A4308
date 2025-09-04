import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, 
  ExternalLink, 
  Clock, 
  MousePointer, 
  Globe, 
  Calendar,
  TrendingUp
} from 'lucide-react';
import { ShortenedUrl } from '@/types/url-shortener';
import { urlShortener } from '@/lib/url-shortener';
import { format } from 'date-fns';

export default function URLStatistics() {
  const [urls, setUrls] = useState<ShortenedUrl[]>([]);

  useEffect(() => {
    const loadUrls = () => {
      setUrls(urlShortener.getAllUrls());
    };

    loadUrls();
    // Refresh every 30 seconds
    const interval = setInterval(loadUrls, 30000);
    return () => clearInterval(interval);
  }, []);

  const isExpired = (expiresAt: Date) => {
    return new Date() > expiresAt;
  };

  const getTotalClicks = () => {
    return urls.reduce((total, url) => total + url.clicks.length, 0);
  };

  const getActiveUrls = () => {
    return urls.filter(url => !isExpired(url.expiresAt)).length;
  };

  const getTopClickedUrls = () => {
    return [...urls]
      .sort((a, b) => b.clicks.length - a.clicks.length)
      .slice(0, 5);
  };

  const getRecentClicks = () => {
    const allClicks = urls.flatMap(url => 
      url.clicks.map(click => ({
        ...click,
        shortCode: url.shortCode,
        originalUrl: url.originalUrl
      }))
    );
    return allClicks
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 10);
  };

  if (urls.length === 0) {
    return (
      <Card className="w-full max-w-4xl mx-auto shadow-card">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No URLs found</h3>
          <p className="text-muted-foreground text-center">
            Create some shortened URLs to see statistics here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">{urls.length}</p>
                <p className="text-sm text-muted-foreground">Total URLs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{getActiveUrls()}</p>
                <p className="text-sm text-muted-foreground">Active URLs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <MousePointer className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{getTotalClicks()}</p>
                <p className="text-sm text-muted-foreground">Total Clicks</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">{urls.length - getActiveUrls()}</p>
                <p className="text-sm text-muted-foreground">Expired URLs</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all-urls" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all-urls">All URLs</TabsTrigger>
          <TabsTrigger value="top-urls">Top Performing</TabsTrigger>
          <TabsTrigger value="recent-clicks">Recent Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="all-urls" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                All Shortened URLs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {urls.map((url) => (
                <div key={url.id} className="p-4 border border-border rounded-lg bg-gradient-card">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <code className="px-2 py-1 bg-muted rounded text-sm font-mono">
                            /{url.shortCode}
                          </code>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => window.open(url.shortUrl, '_blank')}
                            className="h-6 w-6 p-0"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground break-all">
                          {url.originalUrl}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Badge 
                          variant={isExpired(url.expiresAt) ? "destructive" : "secondary"}
                        >
                          {isExpired(url.expiresAt) ? 'Expired' : 'Active'}
                        </Badge>
                        <Badge variant="outline">
                          {url.clicks.length} clicks
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>Created: {format(url.createdAt, 'MMM d, HH:mm')}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>Expires: {format(url.expiresAt, 'MMM d, HH:mm')}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MousePointer className="h-4 w-4" />
                        <span>Last click: {url.clicks.length > 0 ? format(url.clicks[url.clicks.length - 1].timestamp, 'MMM d, HH:mm') : 'Never'}</span>
                      </div>
                    </div>

                    {url.clicks.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium">Recent Clicks:</h4>
                        <div className="space-y-1">
                          {url.clicks.slice(-3).reverse().map((click) => (
                            <div key={click.id} className="flex items-center justify-between text-xs text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <Globe className="h-3 w-3" />
                                <span>{click.location}</span>
                              </div>
                              <span>{format(click.timestamp, 'MMM d, HH:mm:ss')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="top-urls" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Top Performing URLs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {getTopClickedUrls().map((url, index) => (
                <div key={url.id} className="p-4 border border-border rounded-lg bg-gradient-card">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">#{index + 1}</Badge>
                        <code className="px-2 py-1 bg-muted rounded text-sm font-mono">
                          /{url.shortCode}
                        </code>
                      </div>
                      <p className="text-sm text-muted-foreground break-all">
                        {url.originalUrl}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{url.clicks.length}</p>
                      <p className="text-sm text-muted-foreground">clicks</p>
                    </div>
                  </div>
                </div>
              ))}
              {getTopClickedUrls().length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No clicks recorded yet
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent-clicks" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MousePointer className="h-5 w-5" />
                Recent Click Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {getRecentClicks().map((click) => (
                <div key={click.id} className="p-4 border border-border rounded-lg bg-gradient-card">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <code className="px-2 py-1 bg-muted rounded text-sm font-mono">
                          /{click.shortCode}
                        </code>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Globe className="h-3 w-3" />
                          <span>{click.location}</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground break-all">
                        {click.originalUrl}
                      </p>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      {format(click.timestamp, 'MMM d, yyyy HH:mm:ss')}
                    </div>
                  </div>
                </div>
              ))}
              {getRecentClicks().length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No recent clicks
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}