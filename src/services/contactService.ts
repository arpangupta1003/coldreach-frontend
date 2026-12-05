import api from './api';

export interface HRContact {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  contactType: string;
  companyId?: string;
  notes?: string;
  createdAt: string;
}

export interface ImportPreview {
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  validRecords: any[];
  invalidRecords: any[];
  estimatedNewCompanies: number;
}

export const contactService = {
  async getContacts(params?: any) {
    const response = await api.get('/contacts', { params });
    return response.data;
  },

  async getContact(id: string): Promise<HRContact> {
    const response = await api.get(`/contacts/${id}`);
    return response.data;
  },

  async updateContact(id: string, data: Partial<HRContact>): Promise<HRContact> {
    const response = await api.put(`/contacts/${id}`, data);
    return response.data;
  },

  async deleteContact(id: string): Promise<void> {
    await api.delete(`/contacts/${id}`);
  },

  async validateImport(records: any[]): Promise<ImportPreview> {
    const response = await api.post('/contacts/validate-import', { records });
    return response.data;
  },

  async importContacts(records: any[]): Promise<any> {
    const response = await api.post('/contacts/import', { records, confirmImport: true });
    return response.data;
  },

  async validateTextInput(text: string): Promise<ImportPreview> {
    const records = text.split('\n').filter((line) => line.trim()).map((email) => ({ email: email.trim() }));
    return this.validateImport(records);
  },
};
