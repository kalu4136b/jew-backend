import { Router } from "express";
import {
  createAppointment,
  createContactInquiry,
  listAppointments,
  listContactInquiries,
  listNewsletterSubscribers,
  subscribeNewsletter,
  updateAppointmentStatus
} from "../controllers/engagement.controller";
import { requireAdmin } from "../middlewares/auth";
import { submissionLimiter } from "../middlewares/rateLimit";
import { validate } from "../middlewares/validate";
import {
  appointmentSchema,
  appointmentStatusSchema,
  contactSchema,
  newsletterSchema
} from "../validators";

const newsletterRouter = Router();
const contactRouter = Router();
const appointmentRouter = Router();

newsletterRouter.post("/", submissionLimiter, validate(newsletterSchema), subscribeNewsletter);
newsletterRouter.get("/", requireAdmin, listNewsletterSubscribers);

contactRouter.post("/", submissionLimiter, validate(contactSchema), createContactInquiry);
contactRouter.get("/", requireAdmin, listContactInquiries);

appointmentRouter.post("/", submissionLimiter, validate(appointmentSchema), createAppointment);
appointmentRouter.get("/", requireAdmin, listAppointments);
appointmentRouter.patch("/:id/status", requireAdmin, validate(appointmentStatusSchema), updateAppointmentStatus);

export { newsletterRouter, contactRouter, appointmentRouter };
