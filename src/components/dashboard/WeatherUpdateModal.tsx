import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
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
  const [caption, setCaption] = useState<string>('');
  const [selectedWeather, setSelectedWeather] = useState<WeatherStatus | ''>('');
  const [goalAchievementStatus, setGoalAchievementStatus] = useState<string>('');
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
    if (!user || !selectedVenture || !caption || !selectedWeather || !goalAchievementStatus) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields before posting your update.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const selectedVentureData = ventures.find(v => v.id === selectedVenture);

      const { error } = await supabase.from('venture_weather_updates').insert([
        {
          user_id: user.id,
          venture_name: selectedVentureData?.venture_name || '',
          caption,
          weather_status: selectedWeather,
          goal_achievement_status: goalAchievementStatus,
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
      setCaption('');
      setSelectedWeather('');
      setGoalAchievementStatus('');
      onUpdatePosted();
      onOpenChange(false);
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitOriginal = async () => {
    if (!user || !selectedVenture || !caption || !selectedWeather || !goalAchievementStatus) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields before posting your update.',
        variant: 'destructive',
      });
      return;
    }

    // Prevent accidental "no-ventures" selection
    if (selectedVenture === 'no-ventures') return;

    setLoading(true);

    try {
      const selectedVentureData = ventures.find(v => v.id === selectedVenture);

      const { error } = await supabase
        .from('venture_weather_updates')
        .insert([
          {
            user_id: user.id,
            venture_name: selectedVentureData?.venture_name || '',
            caption,
            weather_status: selectedWeather,
            goal_achievement_status: goalAchievementStatus,
          }
        ]);

      if (error) {
        toast({
          title: "Error posting weather update",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Weather update posted successfully!",
      });

      // Reset form + close
      setSelectedVenture('');
      setCaption('');
      setSelectedWeather('');
      setGoalAchievementStatus('');
      onUpdatePosted();
      onOpenChange(false);
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg w-full mx-4 p-0 gap-0 rounded-3xl border-0 shadow-2xl overflow-hidden max-h-[90vh]">
        <div className="p-8 space-y-6 overflow-y-auto max-h-[calc(90vh-2rem)]">
          <DialogHeader className="text-center pb-0">
            <DialogTitle className="text-2xl font-bold text-gray-900">
              Progress Weather Report
            </DialogTitle>
          </DialogHeader>

          {/* Venture Selection */}
          <div className="space-y-3">
            <Select value={selectedVenture} onValueChange={setSelectedVenture}>
              <SelectTrigger className="h-14 rounded-2xl border-2 border-gray-200 bg-gray-50 text-lg font-medium">
                <SelectValue placeholder="Select Venture" />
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

          {/* Goal Achievement Status */}
          <div className="space-y-3">
            <Select value={goalAchievementStatus} onValueChange={setGoalAchievementStatus}>
              <SelectTrigger className="h-14 rounded-2xl border-2 border-gray-200 bg-gray-50 text-lg font-medium">
                <SelectValue placeholder="Did you achieve last week's top goal?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">✅ Yes</SelectItem>
                <SelectItem value="no">❌ No</SelectItem>
                <SelectItem value="pushed">🔄 Pushed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Caption */}
          <div className="space-y-3">
            <Textarea
              placeholder="Caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="min-h-[120px] rounded-2xl border-2 border-gray-200 bg-gray-50 text-lg resize-none p-4"
            />
          </div>

          {/* Weather Options */}
          <div className="grid grid-cols-2 gap-4">
            {weatherOptions.map((option) => {
              const isSelected = selectedWeather === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  data-weather={option.id}
                  className={`
                    relative rounded-2xl p-6 text-center transition-all duration-200 text-white font-semibold overflow-hidden
                    ${option.bgColor} ${option.hoverColor}
                    ${isSelected ? 'ring-4 ring-blue-500 ring-offset-2' : ''}
                  `}
                  onClick={() => setSelectedWeather(option.id as WeatherStatus)}
                >
                  <div className="text-3xl mb-2">{option.emoji}</div>
                  <div className="text-lg font-bold">{option.label}</div>
                  <div className="text-sm opacity-90">{option.description}</div>
                </button>
              );
            })}
          </div>

          {/* Submit Button */}
          {selectedVenture && caption && selectedWeather && goalAchievementStatus && (
            <Button 
              onClick={handlePostUpdate} 
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg shadow-lg"
            >
              {loading ? 'Posting...' : 'Post Update'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
