const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const companyController = require('../controllers/company.controller');

router.get('/me', auth, permit('company'), companyController.getProfile);
router.put('/me', auth, permit('company'), companyController.updateProfile);
router.get('/:id', auth, companyController.getCompanyById);

module.exports = router;
