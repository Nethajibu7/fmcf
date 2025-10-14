import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';
import DOMPurify from 'dompurify';

const weatherUpdateSchema = z.object({
  caption: z.string()
    .max(500, 'Caption must be 500 characters or less')
    .refine(val => !/<script|javascript:|on\w+=/i.test(val), 'Invalid content detected'),
  ventureId: z.string().uuid('Invalid venture selected'),
  weatherStatus: z.enum(['sunny', 'cloudy', 'stormy', 'rainy'])
});
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sun, Cloud, CloudRain } from 'lucide-react';

interface WeatherUpdateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdatePosted: () => void;
}

interface Venture {
  id: string;
  venture_name: string;
}

type WeatherStatus = 'sunny' | 'cloudy' | 'stormy' | 'rainy';

const weatherOptions = [
  {
    id: 'sunny',
    label: 'Sunny',
    description: '(going well)',
    emoji: '☀️',
    bgColor: 'bg-[#205CD3]',
    hoverColor: 'hover:bg-blue-600',
  },
  {
    id: 'cloudy',
    label: 'Cloudy',
    description: '(uncertain)',
    emoji: '☁️',
    bgColor: 'bg-[#3E3A49]',
    hoverColor: 'hover:bg-slate-700',
  },
  {
    id: 'stormy',
    label: 'Stormy',
    description: '(challenging)',
    emoji: '⛈️',
    bgColor: 'bg-[#091735]',
    hoverColor: 'hover:bg-slate-900',
  },
  {
    id: 'rainy',
    label: 'Rainy',
    description: '(refreshing)',
    emoji: '🌧️',
    bgColor: 'bg-[#28145D]',
    hoverColor: 'hover:bg-purple-900',
  },
];

export const WeatherUpdateModal: React.FC<WeatherUpdateModalProps> = ({
  open,
  onOpenChange,
  onUpdatePosted,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [ventures, setVentures] = useState<Venture[]>([]);
  const [selectedVenture, setSelectedVenture] = useState<string>('');
  const [selectedWeather, setSelectedWeather] = useState<WeatherStatus | ''>('');
  const [caption, setCaption] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && user) {
      fetchVentures();
    }
  }, [open, user]);

  const fetchVentures = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('pitchdeck_slides')
        .select('id, venture_name')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching ventures:', error);
        return;
      }

      setVentures(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const executeRainEffect = () => {
    // Find the rainy card and apply rain effect
    const rainyCard = document.querySelector('[data-weather="rainy"]');
    if (rainyCard) {
      const rainOverlay = document.createElement('div');
      rainOverlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-image: url('/assets/rain-effect.gif');
        background-repeat: repeat;
        background-size: cover;
        pointer-events: none;
        z-index: 10;
        opacity: 0.8;
        border-radius: inherit;
      `;
      
      // Make sure the card has relative positioning
      (rainyCard as HTMLElement).style.position = 'relative';
      rainyCard.appendChild(rainOverlay);
      
      // Remove effect after 3 seconds
      setTimeout(() => {
        if (rainyCard.contains(rainOverlay)) {
          rainyCard.removeChild(rainOverlay);
        }
      }, 3000);
    }
  };

  const handlePostUpdate = async () => {
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'You must be logged in.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      // Validate input
      const validated = weatherUpdateSchema.parse({
        caption: caption || '',
        ventureId: selectedVenture,
        weatherStatus: selectedWeather
      });

      const selectedVentureData = ventures.find(v => v.id === validated.ventureId);
      
      // Sanitize caption
      const sanitizedCaption = DOMPurify.sanitize(validated.caption, {
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: []
      });

      const { error } = await supabase.from('venture_weather_updates').insert([
        {
          user_id: user.id,
          venture_name: selectedVentureData?.venture_name || '',
          caption: sanitizedCaption || `Weather update for ${selectedVentureData?.venture_name}`,
          weather_status: validated.weatherStatus,
          goal_achievement_status: 'yes',
        },
      ]);

      if (error) {
        toast({
          title: "Error posting weather update",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      // Execute rain effect if rainy weather is selected
      if (selectedWeather === 'rainy') {
        executeRainEffect();
      }

      toast({
        title: "Weather update posted successfully!",
      });

      // Reset form + close
      setSelectedVenture('');
      setSelectedWeather('');
      setCaption('');
      onUpdatePosted();
      onOpenChange(false);
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: 'Validation Error',
          description: error.errors[0]?.message || 'Invalid input',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Error',
          description: 'An unexpected error occurred. Please try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Update Venture Weather</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Venture Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Venture</label>
            <Select value={selectedVenture} onValueChange={setSelectedVenture}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a venture..." />
              </SelectTrigger>
              <SelectContent>
                {ventures.map((venture) => (
                  <SelectItem key={venture.id} value={venture.id}>
                    {venture.venture_name}
                  </SelectItem>
                ))}
                {ventures.length === 0 && (
                  <SelectItem value="no-ventures" disabled>
                    No ventures found - create one first
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Caption Field */}
          {selectedVenture && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Caption</label>
              <Textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption for your weather update..."
                className="min-h-[80px]"
              />
            </div>
          )}

          {/* Weather Options */}
          {selectedVenture && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Weather Condition</label>
              <div className="grid grid-cols-2 gap-3">
                {weatherOptions.map((option) => {
                  const isSelected = selectedWeather === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      data-weather={option.id}
                      className={`
                        p-4 text-center transition-all duration-200 text-white font-medium rounded-lg
                        ${option.bgColor} ${option.hoverColor}
                        ${isSelected ? 'ring-2 ring-primary' : ''}
                      `}
                      onClick={() => setSelectedWeather(option.id as WeatherStatus)}
                    >
                      <div className="text-2xl mb-1">{option.emoji}</div>
                      <div className="text-sm font-semibold">{option.label}</div>
                      <div className="text-xs opacity-90">{option.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Submit Button */}
          {selectedVenture && selectedWeather && (
            <Button 
              onClick={handlePostUpdate} 
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Posting Update...' : 'Post Weather Update'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
