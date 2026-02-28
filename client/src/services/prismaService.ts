/*
// BACKEND CODE - NOT SUPPORTED IN BROWSER
// This file contains Node.js specific code (@prisma/client) that cannot run in the client.
// It has been commented out to prevent build errors.

import { PrismaClient } from '@prisma/client';
// ... (rest of the file content commented out)
*/

// Export dummies to satisfy imports if any
export type CreateService = any;
export type CreateContactMessage = any;
export type CreateContactInfo = any;
export type CreateGlobalOffice = any;
export type CreateFAQ = any;
export type CreateUser = any;
export type CreateCourse = any;
export type CreateJob = any;
export type Service = any;
export type ContactMessage = any;
export type ContactInfo = any;
export type GlobalOffice = any;
export type FAQ = any;
export type User = any;
export type Course = any;
export type CourseModule = any;
export type Lesson = any;
export type CourseEnrollment = any;
export type Job = any;
export type JobApplication = any;
export type Notification = any;
export type ContactStatus = any;
export type ContactPriority = any;
export type ContactType = any;
export type UserRole = any;
export type CourseLevel = any;
export type JobType = any;
export type ApplicationStatus = any;
export type NotificationType = any;
export type ServiceStatus = any;

class PrismaService {
  async getServices() { return []; }
  async createService() { return null; }
  async updateService() { return null; }
  async deleteService() { return false; }
  async getContactMessages() { return []; }
  async createContactMessage() { return null; }
  async updateContactMessage() { return null; }
  async deleteContactMessage() { return false; }
  async getContactInfo() { return []; }
  async createContactInfo() { return null; }
  async updateContactInfo() { return null; }
  async deleteContactInfo() { return false; }
  async getGlobalOffices() { return []; }
  async createGlobalOffice() { return null; }
  async updateGlobalOffice() { return null; }
  async deleteGlobalOffice() { return false; }
  async getFAQs() { return []; }
  async createFAQ() { return null; }
  async updateFAQ() { return null; }
  async deleteFAQ() { return false; }
  async getUsers() { return []; }
  async createUser() { return null; }
  async updateUser() { return null; }
  async deleteUser() { return null; }
  async getCourses() { return []; }
  async createCourse() { return null; }
  async updateCourse() { return null; }
  async deleteCourse() { return false; }
  async getJobs() { return []; }
  async createJob() { return null; }
  async updateJob() { return null; }
  async deleteJob() { return false; }
  async initializeDefaultData() { }
}

export const prismaService = new PrismaService();
