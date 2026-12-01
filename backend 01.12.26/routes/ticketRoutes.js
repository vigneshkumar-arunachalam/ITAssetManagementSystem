const express = require('express');
const router = express.Router();

const ticketController = require('../controllers/ticketController');
const authenticateToken = require('../utils/authenticateToken');
router.get('/tickets/config', ticketController.getConfig);
router.get('/assets/search', ticketController.searchAssets);
router.post('/tickets', authenticateToken, ticketController.createTicket);
router.get('/tickets', ticketController.getTickets);


module.exports = router;