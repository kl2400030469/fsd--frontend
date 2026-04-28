import api from './api';

export const analyticsService = {
  getSummary: async () => {
    const response = await api.get('/analytics/summary');
    return response.data;
  },

  getCourseRatings: async () => {
    const response = await api.get('/analytics/course-ratings');
    return response.data;
  },

  getDepartmentRatings: async () => {
    const response = await api.get('/analytics/department-ratings');
    return response.data;
  }
};
