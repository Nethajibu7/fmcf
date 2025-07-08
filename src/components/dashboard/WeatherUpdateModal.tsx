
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
import { Sun, Cloud, CloudRain, X } from 'lucide-react';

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
    description: '(going well)',
    icon: Sun,
    emoji: '☀️',
    bgColor: 'bg-blue-500',
    hoverColor: 'hover:bg-blue-600',
  },
  {
    id: 'cloudy',
    label: 'Cloudy',
    description: '(uncertain)',
    icon: Cloud,
    emoji: '☁️',
    bgColor: 'bg-slate-600',
    hoverColor: 'hover:bg-slate-700',
  },
  {
    id: 'stormy',
    label: 'Stormy',
    description: '(challenging)',
    icon: CloudRain,
    emoji: '⛈️',
    bgColor: 'bg-slate-800',
    hoverColor: 'hover:bg-slate-900',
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
      <DialogContent className="sm:max-w-lg w-full mx-4 p-0 gap-0 rounded-3xl border-0 shadow-2xl overflow-hidden">
        {/* Header Image Section */}
        <div className="relative">
          {/* <img 
            src="/lovable-uploads/71e68ba9-9da5-4f5e-96e5-3b2520dd7cb5.png" 
            alt="Progress Weather Report" 
            className="w-full h-48 object-cover"
          /> */}
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 w-8 h-8 bg-white/80 hover:bg-white rounded-full flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4 text-gray-600" />
          </button>
        </div>

        {/* Content Section */}
        <div className="p-8 space-y-6">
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
          <div className="grid grid-cols-3 gap-4">
            {weatherOptions.map((option) => {
              const isSelected = selectedWeather === option.id;
              
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`
                    relative rounded-2xl p-6 text-center transition-all duration-200 text-white font-semibold
                    ${option.bgColor} ${option.hoverColor}
                    ${isSelected ? 'ring-4 ring-blue-300 ring-offset-2' : ''}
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
          <Button 
            onClick={handleSubmit} 
            disabled={loading || !selectedVenture || !caption || !selectedWeather}
            className="w-full h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg shadow-lg"
          >
            {loading ? 'Posting...' : 'Post Update'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
