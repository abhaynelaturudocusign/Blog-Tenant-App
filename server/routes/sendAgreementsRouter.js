const express = require('express');
const router = express.Router();
const {
  createController
} = require('../controllers/sendAgreementsController');

const sendAgreementsController = require('../controllers/sendAgreementsController');
router.post('/sendAgreement', sendAgreementsController.sendAgreement);

module.exports = router;
