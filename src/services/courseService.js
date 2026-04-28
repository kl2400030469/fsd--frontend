import api from './api';

export const courseService = {
  getAllCourses: async () => {
    const response = await api.get('/courses');
    return response.data;
  },

  getCourse: async (id) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  createCourse: async (courseData) => {
    return api.post('/courses', courseData);
  },

  updateCourse: async (id, courseData) => {
    return api.put(`/courses/${id}`, courseData);
  },

  deleteCourse: async (id) => {
    return api.delete(`/courses/${id}`);
  }
};
