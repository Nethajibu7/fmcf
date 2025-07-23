import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { User, MapPin, Clock, Briefcase, Star, Layers, Rocket } from "lucide-react";
import { Slide } from "@mui/material";

export default function CoFounderQuestionnaire() {
  const [answers, setAnswers] = useState({
    location: "",
    hours: "",
    currentRole: "",
    topSkills: "",
    experienceYears: "",
    industries: "",
    ventureStage: "",
  });

  const handleChange = (key: string, value: string) => {
    setAnswers({ ...answers, [key]: value });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-10">
      <div className="flex items-center gap-3 pb-6">
        <User className="h-6 w-6 text-emerald-600" />
        <h2 className="text-2xl font-semibold tracking-tight">Co Founder Module!</h2>
      </div>

      {/* Location */}
      <Slide in={true} direction="up" timeout={300}>
        <div>
          <Card className="shadow-md border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-500" />
                Location (City & Timezone)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="e.g., Chennai, India (IST)"
                value={answers.location}
                onChange={(e) => handleChange("location", e.target.value)}
              />
            </CardContent>
          </Card>
        </div>
      </Slide>

      {/* Hours per week */}
      <Slide in={true} direction="up" timeout={400}>
        <div>
          <Card className="shadow-md border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-500" />
                How many hours per week can you realistically commit?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={answers.hours}
                onValueChange={(value) => handleChange("hours", value)}
                className="space-y-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="<10" id="r1" />
                  <Label htmlFor="r1">Less than 10 hrs</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="10–20" id="r2" />
                  <Label htmlFor="r2">10–20 hrs</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="20–40" id="r3" />
                  <Label htmlFor="r3">20–40 hrs</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="40+" id="r4" />
                  <Label htmlFor="r4">40+ hrs (Full-time)</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        </div>
      </Slide>

      {/* Current Role */}
      <Slide in={true} direction="up" timeout={500}>
        <div>
          <Card className="shadow-md border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-gray-500" />
                What best describes your current role?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={answers.currentRole}
                onValueChange={(value) => handleChange("currentRole", value)}
                className="space-y-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Employed" id="c1" />
                  <Label htmlFor="c1">Employed full-time</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Freelancer" id="c2" />
                  <Label htmlFor="c2">Freelancer</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Student" id="c3" />
                  <Label htmlFor="c3">Student</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Unavailable" id="c4" />
                  <Label htmlFor="c4">Unavailable</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        </div>
      </Slide>

      {/* Top Skills */}
      <Slide in={true} direction="up" timeout={600}>
        <div>
          <Card className="shadow-md border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-4 w-4 text-gray-500" />
                What are your top 2–3 skill areas?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="e.g., Product Management, UI/UX Design, AI Engineering"
                value={answers.topSkills}
                onChange={(e) => handleChange("topSkills", e.target.value)}
              />
            </CardContent>
          </Card>
        </div>
      </Slide>

      {/* Experience Years */}
      <Slide in={true} direction="up" timeout={700}>
        <div>
          <Card className="shadow-md border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-gray-500" />
                How many years of experience do you have?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="e.g., 3 years"
                value={answers.experienceYears}
                onChange={(e) => handleChange("experienceYears", e.target.value)}
              />
            </CardContent>
          </Card>
        </div>
      </Slide>

      {/* Preferred Industries */}
      <Slide in={true} direction="up" timeout={800}>
        <div>
          <Card className="shadow-md border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-gray-500" />
                Which domains/industries are you most interested in?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="e.g., HealthTech, FinTech, EdTech"
                value={answers.industries}
                onChange={(e) => handleChange("industries", e.target.value)}
              />
            </CardContent>
          </Card>
        </div>
      </Slide>

      {/* Venture Stage */}
      <Slide in={true} direction="up" timeout={900}>
        <div>
          <Card className="shadow-md border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Rocket className="h-4 w-4 text-gray-500" />
                What stage is your venture currently in?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select onValueChange={(value) => handleChange("ventureStage", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Idea">Idea Stage</SelectItem>
                  <SelectItem value="Prototype">Prototype / MVP</SelectItem>
                  <SelectItem value="Launched">Launched</SelectItem>
                  <SelectItem value="Revenue">Revenue Generating</SelectItem>
                  <SelectItem value="Scaling">Scaling</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>
      </Slide>
    </div>
  );
}
