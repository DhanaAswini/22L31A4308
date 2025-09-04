import { useState } from 'react';
import Navigation from '@/components/Navigation';
import URLShortenerForm from '@/components/URLShortenerForm';
import URLResults from '@/components/URLResults';
import URLStatistics from '@/components/URLStatistics';
import { ShortenedUrl } from '@/types/url-shortener';

const Index = () => {
  const [activeTab, setActiveTab] = useState<'shortener' | 'statistics'>('shortener');
  const [recentUrls, setRecentUrls] = useState<ShortenedUrl[]>([]);

  const handleUrlsShortened = (urls: ShortenedUrl[]) => {
    setRecentUrls(urls);
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container mx-auto p-4 space-y-8">
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
        
        {activeTab === 'shortener' && (
          <div className="space-y-8">
            <URLShortenerForm onUrlsShortened={handleUrlsShortened} />
            <URLResults urls={recentUrls} />
          </div>
        )}
        
        {activeTab === 'statistics' && (
          <URLStatistics />
        )}
      </div>
    </div>
  );
};

export default Index;
