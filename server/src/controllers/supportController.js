import { SupportTicket } from '../models/SupportTicket.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function generateTicketNumber() {
  return `TKT-${Date.now().toString().slice(-5)}${Math.floor(10 + Math.random() * 90)}`;
}

export const listMyTickets = asyncHandler(async (req, res) => {
  const tickets = await SupportTicket.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, tickets });
});

export const createSupportTicket = asyncHandler(async (req, res) => {
  const { subject, message, orderNumber = '' } = req.body;
  if (!subject || !message) {
    throw new ApiError(400, 'Subject aur complaint/query message zaroori hain');
  }

  const ticket = await SupportTicket.create({
    ticketNumber: generateTicketNumber(),
    user: req.user._id,
    orderNumber: String(orderNumber).trim().toUpperCase(),
    subject: String(subject).trim(),
    message: String(message).trim(),
    status: 'OPEN',
  });

  res.status(201).json({
    success: true,
    message: `Ticket ${ticket.ticketNumber} submit ho gaya`,
    ticket,
  });
});
