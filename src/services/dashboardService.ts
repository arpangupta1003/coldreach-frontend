import api from './api';

export interface DashboardStats {
  totalContacts: number;
  totalCompanies: number;
  emailsSent: number;
  emailsScheduled: number;
  emailsFailed: number;
  emailsReplied: number;
  recentActivity: any[];
  upcomingEmails: any[];
}

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  async getEmailTrends(days: number = 30): Promise<any> {
    const response = await api.get('/dashboard/email-trends', { params: { days } });
    return response.data;
  },

  async getCompanyStats(): Promise<any> {
    const response = await api.get('/dashboard/company-stats');
    return response.data;
  },
};
