import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { User, MapPin, Clock, Briefcase, Star, Layers, Rocket } from "lucide-react";
import { motion } from "framer-motion";

// Animation settings
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" },
  }),
};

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

  // All questions as cards
  const cards = [
    {
      icon: <MapPin className="h-4 w-4 text-gray-500" />,
      title: "Location (City & Timezone)",
      content: (
        <Input
          placeholder="e.g., Chennai, India (IST)"
          value={answers.location}
          onChange={(e) => handleChange("location", e.target.value)}
        />
      ),
    },
    {
      icon: <Clock className="h-4 w-4 text-gray-500" />,
      title: "How many hours per week can you realistically commit?",
      content: (
        <RadioGroup
          value={answers.hours}
          onValueChange={(value) => handleChange("hours", value)}
          className="space-y-2"
        >
          {[
            { label: "Less than 10 hrs", value: "<10" },
            { label: "10–20 hrs", value: "10–20" },
            { label: "20–40 hrs", value: "20–40" },
            { label: "40+ hrs (Full-time)", value: "40+" },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center space-x-2">
              <RadioGroupItem value={item.value} id={`hr${idx}`} />
              <Label htmlFor={`hr${idx}`}>{item.label}</Label>
            </div>
          ))}
        </RadioGroup>
      ),
    },
    {
      icon: <Briefcase className="h-4 w-4 text-gray-500" />,
      title: "What best describes your current role?",
      content: (
        <RadioGroup
          value={answers.currentRole}
          onValueChange={(value) => handleChange("currentRole", value)}
          className="space-y-2"
        >
          {["Employed", "Freelancer", "Student", "Unavailable"].map((role, idx) => (
            <div key={idx} className="flex items-center space-x-2">
              <RadioGroupItem value={role} id={`cr${idx}`} />
              <Label htmlFor={`cr${idx}`}>
                {role === "Employed" ? "Employed full-time" : role}
              </Label>
            </div>
          ))}
        </RadioGroup>
      ),
    },
    {
      icon: <Star className="h-4 w-4 text-gray-500" />,
      title: "What are your top 2–3 skill areas?",
      content: (
        <Input
          placeholder="e.g., Product Management, UI/UX Design, AI Engineering"
          value={answers.topSkills}
          onChange={(e) => handleChange("topSkills", e.target.value)}
        />
      ),
    },
    {
      icon: <Layers className="h-4 w-4 text-gray-500" />,
      title: "How many years of experience do you have?",
      content: (
        <Input
          placeholder="e.g., 3 years"
          value={answers.experienceYears}
          onChange={(e) => handleChange("experienceYears", e.target.value)}
        />
      ),
    },
    {
      icon: <Briefcase className="h-4 w-4 text-gray-500" />,
      title: "Which domains/industries are you most interested in?",
      content: (
        <Textarea
          placeholder="e.g., HealthTech, FinTech, EdTech"
          value={answers.industries}
          onChange={(e) => handleChange("industries", e.target.value)}
        />
      ),
    },
    {
      icon: <Rocket className="h-4 w-4 text-gray-500" />,
      title: "What stage is your venture currently in?",
      content: (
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
      ),
    },
  ];

  return (
    <div className="max-w-3xl mx-auto py-10 space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3 pb-6">
        <User className="h-6 w-6 text-emerald-600" />
        <h2 className="text-2xl font-semibold tracking-tight">
          Co Founder Module!
        </h2>
      </div>

      {/* Animated cards */}
      {cards.map((card, index) => (
        <motion.div
          key={index}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          custom={index}
        >
          <Card className="shadow-md border border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {card.icon}
                {card.title}
              </CardTitle>
            </CardHeader>
            <CardContent>{card.content}</CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
