import http from './http';
import { ENDPOINTS } from './endpoints';

// Users API
export const usersAPI = {
  getUsers: (params = {}) => http.get(ENDPOINTS.USERS.BASE, { params }),
  getUser: (id) => http.get(`${ENDPOINTS.USERS.BASE}${id}/`),
  createUser: (data) => http.post(ENDPOINTS.USERS.BASE, data),
  updateUser: (id, data) => http.patch(`${ENDPOINTS.USERS.BASE}${id}/`, data),
  deleteUser: (id) => http.delete(`${ENDPOINTS.USERS.BASE}${id}/`),
  getProfile: () => http.get(ENDPOINTS.USERS.PROFILE),
  updateProfile: (data) => http.patch(ENDPOINTS.USERS.PROFILE, data),
  getRoles: () => http.get(ENDPOINTS.USERS.ROLES),
};

// Students API
export const studentsAPI = {
  getStudents: (params = {}) => http.get(ENDPOINTS.STUDENTS.BASE, { params }),
  getStudent: (id) => http.get(`${ENDPOINTS.STUDENTS.BASE}${id}/`),
  getStudentProfile: () => http.get(ENDPOINTS.STUDENTS.PROFILE),
  updateStudentProfile: (data) => http.patch(ENDPOINTS.STUDENTS.PROFILE, data),
  getStudentDocuments: () => http.get(ENDPOINTS.STUDENTS.DOCUMENTS),
  createStudent: (data) => http.post(ENDPOINTS.STUDENTS.BASE, data),
  updateStudent: (id, data) => http.patch(`${ENDPOINTS.STUDENTS.BASE}${id}/`, data),
};

// Internship Announcements API
export const internshipAnnouncementsAPI = {
  getAnnouncements: (params = {}) => http.get(ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS.BASE, { params }),
  getActiveAnnouncements: () => http.get(ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS.ACTIVE),
  getAnnouncement: (id) => http.get(`${ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS.BASE}${id}/`),
  getAnnouncementsByEstablishment: (establishmentId) => 
    http.get(`${ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS.BY_ESTABLISHMENT}${establishmentId}/`),
  getAnnouncementsByService: (serviceId) => 
    http.get(`${ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS.BY_SERVICE}${serviceId}/`),
  createAnnouncement: (data) => http.post(ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS.BASE, data),
  updateAnnouncement: (id, data) => http.patch(`${ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS.BASE}${id}/`, data),
  validateAnnouncement: (id, data) => http.post(`${ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS.VALIDATION}${id}/`, data),
  searchAnnouncements: (params) => http.get(ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS.SEARCH, { params }),
};

// Candidacies API
export const candidaciesAPI = {
  getCandidacies: (params = {}) => http.get(ENDPOINTS.CANDIDACIES.BASE, { params }),
  getMyCandidacies: () => http.get(ENDPOINTS.CANDIDACIES.MY_CANDIDACIES),
  getCandidacy: (id) => http.get(`${ENDPOINTS.CANDIDACIES.BASE}${id}/`),
  getCandidaciesByAnnouncement: (announcementId) => 
    http.get(`${ENDPOINTS.CANDIDACIES.BY_ANNOUNCEMENT}${announcementId}/`),
  createCandidacy: (data) => http.post(ENDPOINTS.CANDIDACIES.BASE, data),
  updateCandidacy: (id, data) => http.patch(`${ENDPOINTS.CANDIDACIES.BASE}${id}/`, data),
  updateCandidacyStatus: (id, status, reason = '') => 
    http.patch(`${ENDPOINTS.CANDIDACIES.STATUS}${id}/`, { status, reason_of_refusal: reason }),
  getCandidacyStats: () => http.get(ENDPOINTS.CANDIDACIES.STATS),
};

// Internships API
export const internshipsAPI = {
  getInternships: (params = {}) => http.get(ENDPOINTS.INTERNSHIPS.BASE, { params }),
  getMyInternships: () => http.get(ENDPOINTS.INTERNSHIPS.MY_INTERNSHIPS),
  getInternship: (id) => http.get(`${ENDPOINTS.INTERNSHIPS.BASE}${id}/`),
  getInternshipsByStudent: (studentId) => 
    http.get(`${ENDPOINTS.INTERNSHIPS.BY_STUDENT}${studentId}/`),
  getInternshipsByDoctor: (doctorId) => 
    http.get(`${ENDPOINTS.INTERNSHIPS.BY_DOCTOR}${doctorId}/`),
  createInternship: (data) => http.post(ENDPOINTS.INTERNSHIPS.BASE, data),
  updateInternship: (id, data) => http.patch(`${ENDPOINTS.INTERNSHIPS.BASE}${id}/`, data),
  updateInternshipStatus: (id, status) => 
    http.patch(`${ENDPOINTS.INTERNSHIPS.STATUS}${id}/`, { status }),
};

// Evaluations API
export const evaluationsAPI = {
  getEvaluations: (params = {}) => http.get(ENDPOINTS.EVALUATIONS.BASE, { params }),
  getEvaluationsByInternship: (internshipId) => 
    http.get(`${ENDPOINTS.EVALUATIONS.BY_INTERNSHIP}${internshipId}/`),
  getEvaluationsByDoctor: (doctorId) => 
    http.get(`${ENDPOINTS.EVALUATIONS.BY_DOCTOR}${doctorId}/`),
  getEvaluationsByStudent: (studentId) => 
    http.get(`${ENDPOINTS.EVALUATIONS.BY_STUDENT}${studentId}/`),
  createEvaluation: (data) => http.post(ENDPOINTS.EVALUATIONS.BASE, data),
  updateEvaluation: (id, data) => http.patch(`${ENDPOINTS.EVALUATIONS.BASE}${id}/`, data),
  getTemplates: () => http.get(ENDPOINTS.EVALUATIONS.TEMPLATES),
};

// Reports API
export const reportsAPI = {
  getStatistics: () => http.get(ENDPOINTS.REPORTS.STATISTICS),
  getKPI: () => http.get(ENDPOINTS.REPORTS.KPI),
  generateReport: (data) => http.post(ENDPOINTS.REPORTS.BASE, data),
};

// Export all APIs
export default {
  users: usersAPI,
  students: studentsAPI,
  internshipAnnouncements: internshipAnnouncementsAPI,
  candidacies: candidaciesAPI,
  internships: internshipsAPI,
  evaluations: evaluationsAPI,
  reports: reportsAPI,
};