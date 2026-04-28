import api from './api';

export const feedbackService = {
  submitFeedback: async (feedbackData) => {
    return api.post('/feedback', feedbackData);
  },

  getAllFeedbacks: async () => {
    const response = await api.get('/feedback');
    return response.data;
  },

  getCourseFeedbacks: async (courseId) => {
    const response = await api.get(`/feedback/course/${courseId}`);
    return response.data;
  },

  getMyFeedbacks: async () => {
    const response = await api.get('/feedback/me');
    return response.data;
  },

  exportFeedbacks: async () => {
    const response = await api.get('/feedback/export', {
      responseType: 'blob'
    });
    return response.data;
  },

  deleteFeedback: async (id) => {
    return api.delete(`/feedback/${id}`);
  }
};
