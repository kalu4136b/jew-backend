import { Appointment } from "../models/Appointment";
import { ContactInquiry } from "../models/ContactInquiry";
import { NewsletterSubscriber } from "../models/NewsletterSubscriber";
import { ApiError } from "../utils/ApiError";
import { catchAsync } from "../utils/catchAsync";

export const subscribeNewsletter = catchAsync(async (req, res) => {
  const existingSubscriber = await NewsletterSubscriber.findOne({
    email: req.body.email
  });

  if (existingSubscriber) {
    res.json({
      message: "This email is already subscribed"
    });
    return;
  }

  const subscriber = await NewsletterSubscriber.create({
    email: req.body.email
  });

  res.status(201).json({
    message: "Subscribed to newsletter successfully",
    subscriber
  });
});

export const listNewsletterSubscribers = catchAsync(async (_req, res) => {
  const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 });
  res.json({ subscribers });
});

export const createContactInquiry = catchAsync(async (req, res) => {
  const inquiry = await ContactInquiry.create(req.body);

  res.status(201).json({
    message: "Inquiry submitted successfully",
    inquiry
  });
});

export const listContactInquiries = catchAsync(async (_req, res) => {
  const inquiries = await ContactInquiry.find().sort({ createdAt: -1 });
  res.json({ inquiries });
});

export const createAppointment = catchAsync(async (req, res) => {
  const appointment = await Appointment.create(req.body);

  res.status(201).json({
    message: "Appointment request submitted successfully",
    appointment
  });
});

export const listAppointments = catchAsync(async (_req, res) => {
  const appointments = await Appointment.find().sort({ preferredDate: 1 });
  res.json({ appointments });
});

export const updateAppointmentStatus = catchAsync(async (req, res, next) => {
  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );

  if (!appointment) {
    next(new ApiError(404, "Appointment not found"));
    return;
  }

  res.json({
    message: "Appointment updated successfully",
    appointment
  });
});
