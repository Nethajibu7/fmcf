import React, { useState } from 'react';
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  Typography,
  TextField,
  MenuItem,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  InputLabel,
  Select,
  Slide,
  IconButton,
} from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';

const CoFounderQuestionnaire = () => {
  const [formData, setFormData] = useState({
    location: '',
    hoursPerWeek: '',
    currentRole: '',
    topSkills: '',
    yearsOfExperience: '',
    preferredDomains: [],
    ventureStage: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMultiSelect = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({
      ...prev,
      preferredDomains: typeof value === 'string' ? value.split(',') : value,
    }));
  };

  return (
    <Slide direction="up" in={true} mountOnEnter unmountOnExit>
      <Box sx={{ maxWidth: 800, mx: 'auto', mt: 4, p: 2 }}>
        <Card elevation={6}>
          <CardHeader
            avatar={<GroupIcon color="primary" />}
            title={
              <Typography variant="h6" fontWeight="bold">
                Co-Founder Module!
              </Typography>
            }
          />
          <CardContent>
            <Box display="flex" flexDirection="column" gap={3}>

              <TextField
                label="Location (City & Timezone)"
                variant="outlined"
                name="location"
                value={formData.location}
                onChange={handleChange}
                fullWidth
              />

              <FormControl component="fieldset">
                <FormLabel component="legend">How many hours per week can you realistically commit?</FormLabel>
                <RadioGroup
                  name="hoursPerWeek"
                  value={formData.hoursPerWeek}
                  onChange={handleChange}
                  row
                >
                  <FormControlLabel value="<10" control={<Radio />} label="<10 hrs" />
                  <FormControlLabel value="10–20" control={<Radio />} label="10–20 hrs" />
                  <FormControlLabel value="20–40" control={<Radio />} label="20–40 hrs" />
                  <FormControlLabel value="40+" control={<Radio />} label="40+ hrs (Full-time)" />
                </RadioGroup>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>What best describes your current role?</InputLabel>
                <Select
                  name="currentRole"
                  value={formData.currentRole}
                  onChange={handleChange}
                  label="What best describes your current role?"
                >
                  <MenuItem value="Employed full-time">Employed full-time</MenuItem>
                  <MenuItem value="Freelancer">Freelancer</MenuItem>
                  <MenuItem value="Student">Student</MenuItem>
                  <MenuItem value="Unavailable">Unavailable</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="What are your top 2–3 skill areas?"
                variant="outlined"
                name="topSkills"
                value={formData.topSkills}
                onChange={handleChange}
                fullWidth
              />

              <TextField
                label="How many years of experience do you have?"
                variant="outlined"
                name="yearsOfExperience"
                value={formData.yearsOfExperience}
                onChange={handleChange}
                fullWidth
              />

              <FormControl fullWidth>
                <InputLabel>Preferred domains/industries</InputLabel>
                <Select
                  multiple
                  name="preferredDomains"
                  value={formData.preferredDomains}
                  onChange={handleMultiSelect}
                  label="Preferred domains/industries"
                >
                  <MenuItem value="AI">AI</MenuItem>
                  <MenuItem value="Fintech">Fintech</MenuItem>
                  <MenuItem value="HealthTech">HealthTech</MenuItem>
                  <MenuItem value="EdTech">EdTech</MenuItem>
                  <MenuItem value="SaaS">SaaS</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>What stage is your venture in?</InputLabel>
                <Select
                  name="ventureStage"
                  value={formData.ventureStage}
                  onChange={handleChange}
                  label="What stage is your venture in?"
                >
                  <MenuItem value="Just an idea">Just an idea</MenuItem>
                  <MenuItem value="Prototype or MVP">Prototype or MVP</MenuItem>
                  <MenuItem value="Already launched">Already launched</MenuItem>
                  <MenuItem value="Funded">Funded</MenuItem>
                </Select>
              </FormControl>

            </Box>
          </CardContent>
        </Card>
      </Box>
    </Slide>
  );
};

export default CoFounderQuestionnaire;
