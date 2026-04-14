const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const upload = require('../middleware/upload');

router.post('/analyze-resume', auth, permit('student'), upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a resume' });
    }

    const jobDescription = req.body.jobDescription || 'Software Engineer react python';

    // Read file into buffer to avoid stream/ECONNRESET issues with Flask
    const fileBuffer = fs.readFileSync(req.file.path);

    const formData = new FormData();
    formData.append('resume', fileBuffer, {
      filename: req.file.originalname || 'resume.pdf',
      contentType: req.file.mimetype || 'application/pdf',
    });
    formData.append('job_description', jobDescription);

    const response = await axios.post('http://localhost:5001/analyze-resume', formData, {
      headers: { ...formData.getHeaders() },
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      timeout: 30000,
    });

    res.json(response.data);
  } catch (error) {
    console.error('AI Service Error:', error.message);
    res.status(500).json({ message: 'Error analyzing resume. Is the AI service running on port 5001?' });
  }
});

router.post('/predict', auth, async (req, res) => {
  try {
    const profileData = req.body.profileData;
    const response = await axios.post('http://localhost:5001/predict-placement', profileData);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: 'Error predicting placement' });
  }
});

module.exports = router;
