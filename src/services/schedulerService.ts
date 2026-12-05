import api from './api';

export interface ScheduleEmailRequest {
  templateId: string;
  contactIds: string[];
  resumeUrl?: string;
  scheduledTime: Date;
  subject: string;
  body: string;
}

export interface ScheduledEmail {
  id: string;
  contactId: string;
  templateId: string;
  status: 'SCHEDULED' | 'SENT' | 'FAILED';
  scheduledTime: Date;
  sentAt?: Date;
  subject: string;
}

export const schedulerService = {
  // Upload resume file
  async uploadResume(file: File): Promise<{ url: string; fileName: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/scheduler/upload-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  // Get available templates
  async getTemplates() {
    const response = await api.get('/templates?limit=100');
    return response.data.templates || [];
  },

  // Get contacts by company
  async getContactsByCompany(companyId: string) {
    const response = await api.get(`/contacts/company/${companyId}?limit=100`);
    return response.data.contacts || [];
  },

  // Get companies
  async getCompanies() {
    const response = await api.get('/companies?limit=100');
    return response.data.companies || [];
  },

  // Schedule emails
  async scheduleEmails(request: ScheduleEmailRequest) {
    const response = await api.post('/scheduler/schedule', {
      templateId: request.templateId,
      contactIds: request.contactIds,
      resumeUrl: request.resumeUrl,
      scheduledTime: request.scheduledTime,
      subject: request.subject,
      body: request.body,
    });

    return response.data;
  },

  // Get scheduled emails
  async getScheduledEmails() {
    const response = await api.get('/scheduler/scheduled?limit=100');
    return response.data.scheduledEmails || [];
  },

  // Cancel scheduled email
  async cancelScheduledEmail(emailId: string) {
    const response = await api.delete(`/scheduler/scheduled/${emailId}`);
    return response.data;
  },
};
