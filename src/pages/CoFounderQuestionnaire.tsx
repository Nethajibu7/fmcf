// src/pages/CoFounderQuestionnaire.tsx
import React from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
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
} from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';

const CoFounderQuestionnaire = () => {
  const [form, setForm] = React.useState({
    location: '',
    hoursPerWeek: '',
    currentRole: '',
    topSkills: '',
    experience: '',
    industries: [],
    ventureType: '',
  });

  const handleChange = (field: string) => (event: any) => {
    setForm({ ...form, [field]: event.target.value });
  };

  return (
    <Slide direction="up" in mountOnEnter unmountOnExit>
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Card sx={{ maxWidth: 600, width: '100%', p: 2, borderRadius: 3, boxShadow: 5 }}>
          <CardHeader
            avatar={<GroupIcon color="primary" />}
            title={
              <Typography variant="h5" fontWeight="bold">
                Co-Founder Module!
              </Typography>
            }
          />
          <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label="Location (City & Timezone)"
              variant="outlined"
              value={form.location}
              onChange={handleChange('location')}
              fullWidth
            />

            <FormControl fullWidth>
              <FormLabel>How many hours per week can you commit?</FormLabel>
              <RadioGroup row value={form.hoursPerWeek} onChange={handleChange('hoursPerWeek')}>
                <FormControlLabel value="<10" control={<Radio />} label="<10 hrs" />
                <FormControlLabel value="10–20" control={<Radio />} label="10–20 hrs" />
                <FormControlLabel value="20–40" control={<Radio />} label="20–40 hrs" />
                <FormControlLabel value="40+" control={<Radio />} label="40+ hrs" />
              </RadioGroup>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Current Role</InputLabel>
              <Select
                value={form.currentRole}
                onChange={handleChange('currentRole')}
                label="Current Role"
              >
                <MenuItem value="Employed full-time">Employed full-time</MenuItem>
                <MenuItem value="Freelancer">Freelancer</MenuItem>
                <MenuItem value="Student">Student</MenuItem>
                <MenuItem value="Unavailable">Unavailable</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Top 2–3 Skill Areas"
              variant="outlined"
              value={form.topSkills}
              onChange={handleChange('topSkills')}
              fullWidth
            />

            <FormControl fullWidth>
              <InputLabel>Years of Experience</InputLabel>
              <Select
                value={form.experience}
                onChange={handleChange('experience')}
                label="Years of Experience"
              >
                <MenuItem value="0-1">0–1 years</MenuItem>
                <MenuItem value="1-3">1–3 years</MenuItem>
                <MenuItem value="3-5">3–5 years</MenuItem>
                <MenuItem value="5+">5+ years</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Preferred Domains / Industries"
              variant="outlined"
              value={form.industries}
              onChange={handleChange('industries')}
              placeholder="Eg: Fintech, Healthtech"
              fullWidth
              multiline
            />

            <FormControl fullWidth>
              <InputLabel>Venture Type / Stage</InputLabel>
              <Select
                value={form.ventureType}
                onChange={handleChange('ventureType')}
                label="Venture Type / Stage"
              >
                <MenuItem value="Ideation">Ideation</MenuItem>
                <MenuItem value="Pre-seed / MVP">Pre-seed / MVP</MenuItem>
                <MenuItem value="Growth-stage">Growth-stage</MenuItem>
              </Select>
            </FormControl>
          </CardContent>
        </Card>
      </Box>
    </Slide>
  );
};

export default CoFounderQuestionnaire;
