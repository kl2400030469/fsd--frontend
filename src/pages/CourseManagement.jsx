import React, { useEffect, useState } from 'react';
import Sidebar from '../components/layout/Sidebar';
import { courseService } from '../services/courseService';
import { Plus, Edit2, Trash2, X, Search, BookOpen, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const CourseManagement = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [formData, setFormData] = useState({ 
    title: '', 
    description: '',
    instructorName: '',
    department: '',
    deadline: ''
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await courseService.getAllCourses();
      setCourses(data);
    } catch (error) {
      toast.error('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentCourse) {
        await courseService.updateCourse(currentCourse.id, formData);
        toast.success('Course updated successfully');
      } else {
        await courseService.createCourse(formData);
        toast.success('Course created successfully');
      }
      fetchCourses();
      closeModal();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await courseService.deleteCourse(id);
        toast.success('Course deleted');
        fetchCourses();
      } catch (error) {
        toast.error('Failed to delete course');
      }
    }
  };

  const openModal = (course = null) => {
    if (course) {
      setCurrentCourse(course);
      setFormData({ 
        title: course.title, 
        description: course.description,
        instructorName: course.instructorName || '',
        department: course.department || '',
        deadline: course.deadline ? course.deadline.split('.')[0] : '' // Format for datetime-local
      });
    } else {
      setCurrentCourse(null);
      setFormData({ 
        title: '', 
        description: '',
        instructorName: '',
        department: '',
        deadline: ''
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentCourse(null);
    setFormData({ 
      title: '', 
      description: '', 
      instructorName: '', 
      department: '', 
      deadline: '' 
    });
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.instructorName && c.instructorName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (c.department && c.department.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8 lg:ml-64 bg-[var(--bg-primary)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tight">Course Catalog</h1>
            <p className="text-[var(--text-secondary)] mt-1 font-medium">Manage and curate educational offerings</p>
          </div>
          {isAdmin && (
            <button
              onClick={() => openModal()}
              className="mt-4 md:mt-0 px-8 py-3.5 bg-[var(--accent-color)] text-white rounded-2xl font-black flex items-center shadow-xl shadow-blue-500/20 transition-all hover:scale-105 active:scale-95 w-fit"
            >
              <Plus className="mr-2" size={20} />
              Add New Course
            </button>
          )}
        </div>

        {/* Search & Statistics */}
        <div className="mb-12 flex flex-col md:flex-row gap-6">
          <div className="relative flex-1 group">
            <span className="absolute inset-y-0 left-0 pl-5 flex items-center text-[var(--text-secondary)] group-focus-within:text-indigo-600 transition-colors">
              <Search size={20} />
            </span>
            <input
              type="text"
              placeholder="Search by title, instructor or department..."
              className="w-full pl-14 pr-6 py-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-3xl focus:outline-none focus:ring-2 focus:ring-indigo-600/20 text-[var(--text-primary)] transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {filteredCourses.map((course) => (
              <div key={course.id} className="bg-[var(--card-bg)] rounded-3xl p-8 border border-[var(--border-color)] shadow-xl shadow-indigo-500/5 hover:translate-y-[-8px] transition-all duration-500 relative group overflow-hidden">
                {isAdmin && (
                  <div className="absolute top-4 right-4 flex space-x-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <button
                      onClick={() => openModal(course)}
                      className="p-2.5 bg-[var(--card-bg)] rounded-xl text-[var(--accent-color)] shadow-xl border border-[var(--border-color)] hover:bg-[var(--accent-color)] hover:text-white transition-all"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(course.id)}
                      className="p-2.5 bg-[var(--card-bg)] rounded-xl text-[var(--error-color)] shadow-xl border border-[var(--border-color)] hover:bg-[var(--error-color)] hover:text-white transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                )}
                
                <div className="w-14 h-14 bg-[var(--accent-color)] text-white rounded-2xl mb-6 flex items-center justify-center font-black text-xl shadow-lg shadow-blue-600/20">
                  {course.title.charAt(0)}
                </div>

                <div className="mb-4 flex items-center justify-between">
                  <span className="text-[10px] font-black bg-[var(--bg-secondary)] text-[var(--accent-color)] border border-[var(--border-color)] px-3 py-1 rounded-full uppercase tracking-widest">
                    {course.department}
                  </span>
                </div>
                
                <h3 className="text-xl font-black text-[var(--text-primary)] mb-2 truncate pr-4">{course.title}</h3>
                <p className="text-sm font-bold text-[var(--accent-color)] mb-4">{course.instructorName}</p>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed line-clamp-3 font-medium h-12 mb-6">{course.description}</p>
                
                <div className="pt-6 border-t border-[var(--border-color)] flex items-center justify-between">
                  <div className="flex items-center text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">
                    <Clock className="mr-2" size={14} />
                    Deadline: {new Date(course.deadline).toLocaleDateString()}
                  </div>
                  {!isAdmin && (
                    <button
                      onClick={() => window.location.href = `/submit-feedback/${course.id}`}
                      className="text-[10px] font-black text-[var(--accent-color)] uppercase tracking-widest flex items-center hover:underline"
                    >
                      Rate Now <Plus size={14} className="ml-1" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            
            {filteredCourses.length === 0 && (
              <div className="col-span-full py-20 text-center bg-[var(--bg-secondary)] rounded-3xl border-2 border-dashed border-[var(--border-color)] opacity-50">
                <Search className="mx-auto text-[var(--text-secondary)] mb-4" size={48} />
                <p className="text-[var(--text-secondary)] text-sm font-bold italic uppercase tracking-widest">No matching courses...</p>
              </div>
            )}
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-[var(--card-bg)] rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-[var(--border-color)] transform animate-in zoom-in-95 duration-300">
              <div className="p-10 border-b border-[var(--border-color)] flex justify-between items-center bg-[var(--accent-color)] text-white">
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tight">{currentCourse ? 'Edit Course' : 'Create New Course'}</h2>
                  <p className="text-xs font-bold text-white/70 mt-1 uppercase tracking-widest">Configuration Panel</p>
                </div>
                <button onClick={closeModal} className="p-3 hover:bg-white/10 rounded-2xl transition-all">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-10 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-[var(--accent-color)] uppercase tracking-widest mb-2">Subject Title</label>
                    <input
                      type="text"
                      required
                      className="w-full px-5 py-3.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-[var(--text-primary)] transition-all font-bold"
                      placeholder="e.g. Advanced AI Integration"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-[var(--accent-color)] uppercase tracking-widest mb-2">Instructor Name</label>
                    <input
                      type="text"
                      required
                      className="w-full px-5 py-3.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-[var(--text-primary)] transition-all font-bold"
                      placeholder="Dr. John Doe"
                      value={formData.instructorName}
                      onChange={(e) => setFormData({ ...formData, instructorName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-[var(--accent-color)] uppercase tracking-widest mb-2">Department</label>
                    <input
                      type="text"
                      required
                      className="w-full px-5 py-3.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-[var(--text-primary)] transition-all font-bold"
                      placeholder="Computer Science"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-[var(--accent-color)] uppercase tracking-widest mb-2">Feedback Deadline</label>
                    <input
                      type="datetime-local"
                      required
                      className="w-full px-5 py-3.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-[var(--text-primary)] transition-all font-bold"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-[var(--accent-color)] uppercase tracking-widest mb-2">Detailed Description</label>
                    <textarea
                      required
                      rows="4"
                      className="w-full px-5 py-3.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-[var(--text-primary)] transition-all font-bold"
                      placeholder="Outline the course objectives and curriculum..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    ></textarea>
                  </div>
                </div>
                <div className="flex space-x-6 pt-6">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 py-4 px-6 border border-[var(--border-color)] text-[var(--text-secondary)] rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-[var(--bg-secondary)] transition-all"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-4 px-6 bg-[var(--accent-color)] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:bg-black transition-all active:scale-95"
                  >
                    {currentCourse ? 'Save Changes' : 'Initialize Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }</main>
    </div>
  );
};

export default CourseManagement;
