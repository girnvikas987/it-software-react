import api from './api';

export const dashboardService = {
  getSummary: () => api.get('/dashboard/summary'),
  getRevenueChart: () => api.get('/dashboard/revenue-chart'),
  getGSTSummary: () => api.get('/dashboard/gst-summary'),
  getInvoiceReport: (params) => api.get('/dashboard/reports/invoices', { params }),
  getGSTReturn: (params) => api.get('/dashboard/reports/gst-return', { params }),
};
