import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function InvestorQuestionnaireForm() {
  const [answers, setAnswers] = useState({
    location: "",
    investorType: "",
    chequeSize: "",
    investmentStage: "",
    investmentThesis: "",
    industries: "",
    founderPreferences: "",
    dealFlowSources: "",
    equityPreference: "",
    supportLevel: "",
  });

  const handleChange = (field: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form className="space-y-6">
      {/* Location */}
      <Card>
        <CardHeader>
          <CardTitle>Location (City & Country)</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="E.g., San Francisco, USA"
            value={answers.location}
            onChange={(e) => handleChange("location", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Investor Type */}
      <Card>
        <CardHeader>
          <CardTitle>What type of investor are you?</CardTitle>
        </CardHeader>
        <CardContent>
          <Select onValueChange={(value) => handleChange("investorType", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select investor type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Angel">Angel</SelectItem>
              <SelectItem value="VC">Venture Capitalist (VC)</SelectItem>
              <SelectItem value="Family Office">Family Office</SelectItem>
              <SelectItem value="Syndicate">Syndicate</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Cheque Size */}
      <Card>
        <CardHeader>
          <CardTitle>Typical cheque size?</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="E.g., $50k–$250k"
            value={answers.chequeSize}
            onChange={(e) => handleChange("chequeSize", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Investment Stage */}
      <Card>
        <CardHeader>
          <CardTitle>Preferred stage of investment?</CardTitle>
        </CardHeader>
        <CardContent>
          <Select onValueChange={(value) => handleChange("investmentStage", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select investment stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Pre-seed">Pre-seed</SelectItem>
              <SelectItem value="Seed">Seed</SelectItem>
              <SelectItem value="Series A">Series A</SelectItem>
              <SelectItem value="Growth">Growth</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Investment Thesis */}
      <Card>
        <CardHeader>
          <CardTitle>What is your investment thesis?</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Describe your investment thesis or focus..."
            value={answers.investmentThesis}
            onChange={(e) => handleChange("investmentThesis", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Industries of Interest */}
      <Card>
        <CardHeader>
          <CardTitle>Which industries are you most interested in?</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="E.g., HealthTech, FinTech, Robotics, AI"
            value={answers.industries}
            onChange={(e) => handleChange("industries", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Founder Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Do you prefer any specific type of founders?</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="E.g., Technical founders, solo founders, women-led, etc."
            value={answers.founderPreferences}
            onChange={(e) => handleChange("founderPreferences", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Deal Flow Source */}
      <Card>
        <CardHeader>
          <CardTitle>Where do you usually discover new startups?</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="E.g., Accelerators, referrals, pitch events..."
            value={answers.dealFlowSources}
            onChange={(e) => handleChange("dealFlowSources", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Equity Stake Preference */}
      <Card>
        <CardHeader>
          <CardTitle>Preferred equity stake range?</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="E.g., 5% – 15%"
            value={answers.equityPreference}
            onChange={(e) => handleChange("equityPreference", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Support Level */}
      <Card>
        <CardHeader>
          <CardTitle>What level of support do you offer founders?</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            onValueChange={(value) => handleChange("supportLevel", value)}
            defaultValue={answers.supportLevel}
          >
            <div className="flex flex-col gap-2">
              <div>
                <RadioGroupItem value="Hands-on" id="hands-on" />
                <Label htmlFor="hands-on" className="ml-2">Hands-on (Active mentoring, networking, etc.)</Label>
              </div>
              <div>
                <RadioGroupItem value="Available" id="available" />
                <Label htmlFor="available" className="ml-2">Available when needed</Label>
              </div>
              <div>
                <RadioGroupItem value="Passive" id="passive" />
                <Label htmlFor="passive" className="ml-2">Passive (Minimal involvement)</Label>
              </div>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="pt-4 text-center">
        <Button type="submit">Submit</Button>
      </div>
    </form>
  );
}
