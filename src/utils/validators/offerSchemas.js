 
import { z } from 'zod'

// Base offer schema
export const offerSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .min(5, 'Title must be at least 5 characters')
    .max(200, 'Title must be less than 200 characters'),
  description: z.string()
    .min(1, 'Description is required')
    .min(50, 'Description must be at least 50 characters')
    .max(2000, 'Description must be less than 2000 characters'),
  hospital_id: z.string().min(1, 'Hospital is required'),
  service_id: z.string().min(1, 'Service is required'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  application_deadline: z.string().min(1, 'Application deadline is required'),
  capacity: z.number()
    .min(1, 'Capacity must be at least 1')
    .max(50, 'Capacity must be at most 50'),
  requirements: z.string()
    .min(1, 'Requirements are required')
    .min(20, 'Requirements must be at least 20 characters'),
  schedule: z.string().min(1, 'Schedule information is required'),
  contact_person: z.string().min(1, 'Contact person is required'),
  contact_email: z.string()
    .min(1, 'Contact email is required')
    .email('Please enter a valid email address'),
  contact_phone: z.string()
    .min(1, 'Contact phone is required')
    .regex(/^\+?[\d\s-()]+$/, 'Please enter a valid phone number'),
  is_public: z.boolean().default(true)
}).refine((data) => new Date(data.start_date) > new Date(), {
  message: "Start date must be in the future",
  path: ["start_date"]
}).refine((data) => new Date(data.end_date) > new Date(data.start_date), {
  message: "End date must be after start date",
  path: ["end_date"]
}).refine((data) => new Date(data.application_deadline) < new Date(data.start_date), {
  message: "Application deadline must be before start date",
  path: ["application_deadline"]
})

// Offer search schema
export const offerSearchSchema = z.object({
  query: z.string().optional(),
  hospital_id: z.string().optional(),
  service_id: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  status: z.string().optional(),
  page: z.number().min(1).default(1),
  page_size: z.number().min(1).max(100).default(20)
})

// Offer validation schema (for admin)
export const offerValidationSchema = z.object({
  status: z.enum(['approved', 'rejected', 'needs_revision']),
  feedback: z.string()
    .min(1, 'Feedback is required when rejecting or requesting revisions')
    .min(10, 'Feedback must be at least 10 characters')
    .optional()
}).refine((data) => {
  if (data.status !== 'approved' && !data.feedback) {
    return false
  }
  return true
}, {
  message: "Feedback is required when rejecting or requesting revisions",
  path: ["feedback"]
})