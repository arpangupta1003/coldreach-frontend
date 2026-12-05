import api from './api';

export interface Company {
  id: string;
  name: string;
  websiteUrl?: string;
  logoUrl?: string;
  description?: string;
  industry?: string;
  contactCount?: number;
  emailsSent?: number;
  emailsScheduled?: number;
  emailsFailed?: number;
}

export const companyService = {
  async getCompanies(params?: any) {
    const response = await api.get('/companies', { params });
    return response.data;
  },

  async getCompany(id: string): Promise<Company> {
    const response = await api.get(`/companies/${id}`);
    return response.data;
  },

  async createCompany(data: Partial<Company>): Promise<Company> {
    const response = await api.post('/companies', data);
    return response.data;
  },

  async updateCompany(id: string, data: Partial<Company>): Promise<Company> {
    const response = await api.put(`/companies/${id}`, data);
    return response.data;
  },

  async deleteCompany(id: string): Promise<void> {
    await api.delete(`/companies/${id}`);
  },

  async mergeCompanies(primaryId: string, secondaryId: string): Promise<any> {
    const response = await api.post('/companies/merge', { primaryId, secondaryId });
    return response.data;
  },
};
