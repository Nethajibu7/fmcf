import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select';

const Questionnaire = () => {
  const [form, setForm] = useState({
    fullName: '',
    pronouns: '',
    location: '',
    timezone: '',
    hoursPerWeek: '',
    goal: '',
    industries: '',
    skills: '',
    cofounderCommitment: '',
  });

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', form);
    // Handle submission logic
  };

  return (
    <div className="min-h-screen bg-white p-6 md:p-12 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-2xl space-y-6 bg-gray-50 p-8 rounded-xl shadow">
        <h1 className="text-3xl font-bold text-center mb-6">Founder Questionnaire</h1>

        {/* 1. Full Name & Pronouns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              placeholder="Your full name"
            />
          </div>
          <div>
            <Label htmlFor="pronouns">Preferred Pronouns</Label>
            <Input
              id="pronouns"
              value={form.pronouns}
              onChange={(e) => handleChange('pronouns', e.target.value)}
              placeholder="e.g., He/Him, She/Her, They/Them"
            />
          </div>
        </div>

        {/* 2. Location */}
        <div>
          <Label htmlFor="location">Where are you currently based?</Label>
          <Input
            id="location"
            value={form.location}
            onChange={(e) => handleChange('location', e.target.value)}
            placeholder="City, Country"
          />
        </div>

        {/* 3. Timezone Preference */}
        <div>
          <Label>Are you open to working across time zones?</Label>
          <RadioGroup
            value={form.timezone}
            onValueChange={(val) => handleChange('timezone', val)}
            className="space-y-2 mt-2"
          >
            <RadioGroupItem value="Global" label="🌍 Global" />
            <RadioGroupItem value="Regional" label="🌐 Regional" />
            <RadioGroupItem value="Local only" label="📍 Local only" />
          </RadioGroup>
        </div>

        {/* 4. Hours per week */}
        <div>
          <Label>How many hours per week can you realistically commit?</Label>
          <Select value={form.hoursPerWeek} onValueChange={(val) => handleChange('hoursPerWeek', val)}>
            <SelectTrigger className="mt-2" />
            <SelectContent>
              <SelectItem value="<10">{"<10 hrs (Part-time)"}</SelectItem>
              <SelectItem value="10-20">10–20 hrs</SelectItem>
              <SelectItem value="20–40">20–40 hrs</SelectItem>
              <SelectItem value="40+">40+ hrs (All-in)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 5. Why are you here today? */}
        <div>
          <Label>Why are you here today?</Label>
          <Select value={form.goal} onValueChange={(val) => handleChange('goal', val)}>
            <SelectTrigger className="mt-2" />
            <SelectContent>
              <SelectItem value="I have a business/idea and need a co-founder">I have a business/idea and need a co-founder</SelectItem>
              <SelectItem value="I want to join as a co-founder">I want to join as a co-founder</SelectItem>
              <SelectItem value="I'm exploring the ecosystem">I’m exploring the ecosystem</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 6. Industries */}
        <div>
          <Label>Which domains/industries are you most interested in?</Label>
          <Textarea
            value={form.industries}
            onChange={(e) => handleChange('industries', e.target.value)}
            placeholder="e.g., ClimateTech, SaaS, HealthTech"
            rows={2}
          />
        </div>

        {/* 7. Skills Needed */}
        <div>
          <Label>Which 2–3 skills are you looking for in a co-founder?</Label>
          <Textarea
            value={form.skills}
            onChange={(e) => handleChange('skills', e.target.value)}
            placeholder="e.g., Product design, Backend dev, Biz Dev"
            rows={2}
          />
        </div>

        {/* 8. Commitment expected */}
        <div>
          <Label>How much commitment do you expect from a co-founder?</Label>
          <RadioGroup
            value={form.cofounderCommitment}
            onValueChange={(val) => handleChange('cofounderCommitment', val)}
            className="space-y-2 mt-2"
          >
            <RadioGroupItem value="Full-time" label="Full-time" />
            <RadioGroupItem value="Part-time okay" label="Part-time okay" />
            <RadioGroupItem value="Flexible / milestone-based" label="Flexible / milestone-based" />
          </RadioGroup>
        </div>

        <div className="text-center pt-4">
          <Button type="submit" className="w-full md:w-auto">
            Submit
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Questionnaire;
