import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Trash2, Plus, Link2, Clock, Hash } from 'lucide-react';
import { UrlForm, ShortenedUrl } from '@/types/url-shortener';
import { urlShortener } from '@/lib/url-shortener';
import { useToast } from '@/hooks/use-toast';

interface URLShortenerFormProps {
  onUrlsShortened: (urls: ShortenedUrl[]) => void;
}

export default function URLShortenerForm({ onUrlsShortened }: URLShortenerFormProps) {
  const [forms, setForms] = useState<UrlForm[]>([{ originalUrl: '' }]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const addForm = () => {
    if (forms.length < 5) {
      setForms([...forms, { originalUrl: '' }]);
    }
  };

  const removeForm = (index: number) => {
    if (forms.length > 1) {
      setForms(forms.filter((_, i) => i !== index));
    }
  };

  const updateForm = (index: number, field: keyof UrlForm, value: string | number) => {
    const newForms = [...forms];
    newForms[index] = { ...newForms[index], [field]: value };
    setForms(newForms);
  };

  const validateForm = (form: UrlForm): string | null => {
    if (!form.originalUrl.trim()) {
      return 'URL is required';
    }
    
    try {
      new URL(form.originalUrl);
    } catch {
      return 'Invalid URL format';
    }

    if (form.customShortcode && !/^[a-zA-Z0-9]{3,20}$/.test(form.customShortcode)) {
      return 'Shortcode must be 3-20 alphanumeric characters';
    }

    if (form.validityMinutes && (form.validityMinutes < 1 || form.validityMinutes > 10080)) {
      return 'Validity must be between 1 and 10080 minutes (1 week)';
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate all forms
      const errors: string[] = [];
      forms.forEach((form, index) => {
        const error = validateForm(form);
        if (error) {
          errors.push(`URL ${index + 1}: ${error}`);
        }
      });

      if (errors.length > 0) {
        toast({
          title: 'Validation Error',
          description: errors.join(', '),
          variant: 'destructive',
        });
        return;
      }

      // Filter out empty forms
      const validForms = forms.filter(form => form.originalUrl.trim());
      
      if (validForms.length === 0) {
        toast({
          title: 'No URLs to shorten',
          description: 'Please enter at least one URL',
          variant: 'destructive',
        });
        return;
      }

      const results = await urlShortener.shortenMultipleUrls(validForms);
      
      toast({
        title: 'Success!',
        description: `${results.length} URL(s) shortened successfully`,
      });

      onUrlsShortened(results);
      setForms([{ originalUrl: '' }]); // Reset form
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to shorten URLs',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-card">
      <CardHeader className="bg-gradient-primary text-white">
        <CardTitle className="flex items-center gap-2 text-2xl">
          <Link2 className="h-6 w-6" />
          URL Shortener
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {forms.map((form, index) => (
            <div key={index} className="space-y-4 p-4 border border-border rounded-lg bg-gradient-card">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">URL {index + 1}</h3>
                {forms.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeForm(index)}
                    className="text-destructive hover:text-destructive-foreground hover:bg-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor={`url-${index}`} className="flex items-center gap-2">
                    <Link2 className="h-4 w-4" />
                    Original URL
                  </Label>
                  <Input
                    id={`url-${index}`}
                    type="url"
                    placeholder="https://example.com"
                    value={form.originalUrl}
                    onChange={(e) => updateForm(index, 'originalUrl', e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor={`shortcode-${index}`} className="flex items-center gap-2">
                      <Hash className="h-4 w-4" />
                      Custom Shortcode (Optional)
                    </Label>
                    <Input
                      id={`shortcode-${index}`}
                      type="text"
                      placeholder="myshortcode"
                      value={form.customShortcode || ''}
                      onChange={(e) => updateForm(index, 'customShortcode', e.target.value)}
                      pattern="[a-zA-Z0-9]{3,20}"
                      title="3-20 alphanumeric characters"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor={`validity-${index}`} className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Validity (Minutes)
                    </Label>
                    <Input
                      id={`validity-${index}`}
                      type="number"
                      placeholder="30"
                      min="1"
                      max="10080"
                      value={form.validityMinutes || ''}
                      onChange={(e) => updateForm(index, 'validityMinutes', parseInt(e.target.value) || undefined)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="flex flex-col sm:flex-row gap-4">
            {forms.length < 5 && (
              <Button
                type="button"
                variant="outline"
                onClick={addForm}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Another URL
              </Button>
            )}

            <Button
              type="submit"
              disabled={loading}
              variant="gradient"
              className="flex items-center gap-2"
            >
              {loading ? 'Shortening...' : 'Shorten URLs'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}