 
import { z } from 'zod'

// Application submission schema
export const applicationSchema = z.object({
  offer_id: z.string().min(1, 'Offer selection is required'),
  motivation_letter: z.string()
    .min(1, 'Motivation letter is required')
    .min(100, 'Motivation letter must be at least 100 characters')
    .max(2000, 'Motivation letter must be less than 2000 characters'),
  preferred_start_date: z.string().min(1, 'Preferred start date is required'),
  preferred_end_date: z.string().min(1, 'Preferred end date is required'),
  constraints: z.string()
    .max(500, 'Constraints must be less than 500 characters')
    .optional(),
  availability: z.object({
    monday: z.boolean().default(true),
    tuesday: z.boolean().default(true),
    wednesday: z.boolean().default(true),
    thursday: z.boolean().default(true),
    friday: z.boolean().default(true),
    saturday: z.boolean().default(false),
    sunday: z.boolean().default(false)
  }).optional()
}).refine((data) => new Date(data.preferred_end_date) > new Date(data.preferred_start_date), {
  message: "Preferred end date must be after start date",
  path: ["preferred_end_date"]
})

// Application status update schema
export const applicationStatusSchema = z.object({
  status: z.enum([
    'submitted',
    'under_review',
    'interview_scheduled',
    'accepted',
    'rejected',
    'waitlisted',
    'withdrawn'
  ]),
  feedback: z.string()
    .max(1000, 'Feedback must be less than 1000 characters')
    .optional(),
  interview_date: z.string().optional(),
  interview_notes: z.string().optional()
}).refine((data) => {
  if (data.status === 'interview_scheduled' && !data.interview_date) {
    return false
  }
  return true
}, {
  message: "Interview date is required when scheduling an interview",
  path: ["interview_date"]
})

// Bulk application action schema
export const bulkApplicationSchema = z.object({
  application_ids: z.array(z.string()).min(1, 'At least one application must be selected'),
  action: z.enum(['approve', 'reject', 'schedule_interview', 'withdraw']),
  interview_date: z.string().optional(),
  feedback: z.string().optional()
}).refine((data) => {
  if (data.action === 'schedule_interview' && !data.interview_date) {
    return false
  }
  return true
}, {
  message: "Interview date is required for scheduling interviews",
  path: ["interview_date"]
})