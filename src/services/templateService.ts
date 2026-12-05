import api from './api';

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  bodyHtml: string;
  bodyText?: string;
  placeholders: string[];
  isDefault: boolean;
}

export const templateService = {
  async getTemplates(): Promise<{ templates: EmailTemplate[] }> {
    const response = await api.get('/templates');
    return response.data;
  },

  async getTemplate(id: string): Promise<EmailTemplate> {
    const response = await api.get(`/templates/${id}`);
    return response.data;
  },

  async createTemplate(data: Partial<EmailTemplate>): Promise<EmailTemplate> {
    const response = await api.post('/templates', data);
    return response.data;
  },

  async updateTemplate(id: string, data: Partial<EmailTemplate>): Promise<EmailTemplate> {
    const response = await api.put(`/templates/${id}`, data);
    return response.data;
  },

  async deleteTemplate(id: string): Promise<void> {
    await api.delete(`/templates/${id}`);
  },

  async previewTemplate(id: string, previewData: any): Promise<any> {
    const response = await api.post(`/templates/${id}/preview`, { previewData });
    return response.data;
  },
};
