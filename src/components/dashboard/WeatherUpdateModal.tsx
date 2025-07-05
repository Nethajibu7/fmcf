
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

type WeatherStatus = 'sunny' | 'cloudy' | 'stormy';

const weatherOptions = [
  {
    id: 'sunny',
    label: 'Sunny',
    description: 'Going Well',
    icon: Sun,
    emoji: '☀️',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    selectedBg: 'bg-yellow-100',
    selectedBorder: 'border-yellow-300',
  },
  {
    id: 'cloudy',
    label: 'Cloudy',
    description: 'Uncertain',
    icon: Cloud,
    emoji: '☁️',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    selectedBg: 'bg-gray-100',
    selectedBorder: 'border-gray-300',
  },
  {
    id: 'stormy',
    label: 'Stormy',
    description: 'Challenging',
    icon: CloudRain,
    emoji: '⛈️',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    selectedBg: 'bg-blue-100',
    selectedBorder: 'border-blue-300',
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

  const handleSubmit = async () => {
    if (!user || !selectedVenture || !caption || !selectedWeather) {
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
      
      const { error } = await supabase
        .from('venture_weather_updates')
        .insert({
          user_id: user.id,
          venture_name: selectedVentureData?.venture_name || '',
          caption,
          weather_status: selectedWeather,
        });

      if (error) {
        console.error('Error posting weather update:', error);
        toast({
          title: 'Error',
          description: 'Failed to post your weather update. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Weather Update Posted! 🌤️',
        description: 'Your venture weather update has been shared successfully.',
        variant: 'default',
      });

      // Reset form
      setSelectedVenture('');
      setCaption('');
      setSelectedWeather('');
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
      <DialogContent className="sm:max-w-md mx-auto mt-[10vh]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">
            Post Venture Weather Update
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Venture Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Select Venture
            </label>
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

          {/* Caption */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Caption
            </label>
            <Textarea
              placeholder="Share what's happening with your venture..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="min-h-[100px] resize-none"
            />
          </div>

          {/* Weather Mood Cards */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              How's your venture doing?
            </label>
            <div className="grid grid-cols-1 gap-3">
              {weatherOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = selectedWeather === option.id;
                
                return (
                  <div
                    key={option.id}
                    className={`
                      relative cursor-pointer rounded-lg border-2 p-4 transition-all duration-200
                      ${isSelected 
                        ? `${option.selectedBg} ${option.selectedBorder}` 
                        : `${option.bgColor} ${option.borderColor} hover:${option.selectedBg}`
                      }
                    `}
                    onClick={() => setSelectedWeather(option.id as WeatherStatus)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{option.emoji}</div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {option.label}
                        </div>
                        <div className="text-sm text-gray-600">
                          {option.description}
                        </div>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <Button 
            onClick={handleSubmit} 
            disabled={loading || !selectedVenture || !caption || !selectedWeather}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? 'Posting...' : 'Post Update'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
