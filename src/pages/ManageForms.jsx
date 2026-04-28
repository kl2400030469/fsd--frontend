import React, { useEffect, useState } from 'react';
import Sidebar from '../components/layout/Sidebar';
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Edit2, 
  BarChart2, 
  Copy, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  Users, 
  ChevronDown,
  LayoutGrid,
  List,
  Bell,
  SearchIcon,
  RefreshCcw,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { courseService } from '../services/courseService';
import api from '../services/api';
import toast from 'react-hot-toast';

const EditModal = ({ course, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({ ...course });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] w-full max-w-md p-8 shadow-2xl border border-slate-200">
        <h3 className="text-2xl font-black text-[#24296B] uppercase tracking-tight mb-6">Edit Form</h3>
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Form Title</label>
            <input 
              className="w-full px-5 py-3.5 bg-slate-100 border border-transparent rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-600/10 focus:bg-white focus:border-indigo-600/20 transition-all font-mono"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Instructor</label>
            <input 
              className="w-full px-5 py-3.5 bg-slate-100 border border-transparent rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-600/10 focus:bg-white focus:border-indigo-600/20 transition-all"
              value={formData.instructorName}
              onChange={(e) => setFormData({...formData, instructorName: e.target.value})}
            />
          </div>
          <div className="flex space-x-4">
             <button 
              onClick={onClose}
              className="flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all"
             >
               Cancel
             </button>
             <button 
              onClick={() => onSave(formData)}
              className="flex-1 py-4 bg-[#4F46E5] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20 hover:bg-[#24296B] transition-all"
             >
               Save Changes
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ManageForms = () => {
  const navigate = useNavigate();
  const [view, setView] = useState('table'); // table, cards
  const [filter, setFilter] = useState('ALL'); // ALL, ACTIVE, CLOSED
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingCourse, setEditingCourse] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const data = await courseService.getAllCourses();
      setCourses(data);
    } catch (error) {
      toast.error('Failed to load forms');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSystem = async () => {
    if (window.confirm('⚠️ WARNING: This will PERMANENTLY delete all feedbacks and courses. This action is intended for clearing mock data. Continue?')) {
      try {
        await api.delete('/admin/reset');
        toast.success('System reset successful');
        fetchCourses();
      } catch (error) {
        toast.error('Reset failed. Check admin permissions.');
      }
    }
  };

  const handleUpdateCourse = async (updatedData) => {
    try {
      await courseService.updateCourse(updatedData.id, updatedData);
      toast.success('Form updated successfully');
      setEditingCourse(null);
      fetchCourses();
    } catch (error) {
      toast.error('Failed to update form');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this form? All associated feedback will be lost.')) {
      try {
        await courseService.deleteCourse(id);
        toast.success('Form deleted successfully');
        setCourses(courses.filter(c => c.id !== id));
      } catch (error) {
        toast.error('Failed to delete form');
      }
    }
  };

  const handleToggleStatus = async (course) => {
    const newStatus = course.status === 'Active' ? 'Closed' : 'Active';
    try {
      await courseService.updateCourse(course.id, {
        ...course,
        status: newStatus,
        deadline: course.deadline // Maintain existing deadline
      });
      toast.success(`Form ${newStatus === 'Active' ? 'Activated' : 'Closed'}`);
      setCourses(courses.map(c => c.id === course.id ? { ...c, status: newStatus } : c));
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDuplicate = async (course) => {
    try {
      const duplicatedData = {
        title: `${course.title} (Copy)`,
        description: course.description,
        instructorName: course.instructorName,
        department: course.department,
        deadline: course.deadline,
        status: 'Active'
      };
      await courseService.createCourse(duplicatedData);
      toast.success('Form duplicated successfully');
      fetchCourses();
    } catch (error) {
      toast.error('Failed to duplicate form. Check if title already exists.');
    }
  };

  const filteredForms = courses.filter(form => {
    const matchesSearch = (form.title?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
                          (form.instructorName?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'ALL' || form.status?.toUpperCase() === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto lg:ml-64 flex flex-col h-screen">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 p-8 flex items-center justify-between sticky top-0 z-30">
          <div>
            <h1 className="text-3xl font-black text-[#24296B] tracking-tight">Manage Forms</h1>
            <p className="text-slate-500 font-medium mt-1">View and control all feedback forms.</p>
          </div>
          <div className="flex items-center space-x-6">
             <div className="relative group">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-indigo-600 transition-all" />
                <input 
                  type="text" 
                  placeholder="Search forms, instructors..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-6 py-3.5 bg-slate-100 border border-transparent rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-600/10 focus:bg-white focus:border-indigo-600/20 w-80 transition-all"
                />
             </div>
             <div className="flex items-center space-x-3">
                <button 
                  onClick={fetchCourses}
                  className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-white hover:text-indigo-600 transition-all"
                >
                   <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                </button>
                <div className="w-12 h-12 rounded-2xl bg-[#24296B] flex items-center justify-center text-white">
                   <LayoutGrid size={20} />
                </div>
             </div>
          </div>
        </header>

        <div className="p-8 max-w-[1600px] mx-auto w-full">
           {/* Section Stats */}
           <div className="flex items-center justify-between mb-8">
              <div>
                  <h2 className="text-2xl font-black text-[#24296B] uppercase tracking-tight">Feedback Forms</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                    {filteredForms.length} total • {filteredForms.filter(f => f.status === 'Active').length} active
                  </p>
               </div>
               <div className="flex items-center space-x-4">
                  <button 
                    onClick={handleResetSystem}
                    className="flex items-center space-x-3 px-6 py-4 bg-rose-50 text-rose-500 rounded-2xl font-black uppercase tracking-widest text-[10px] border border-rose-100 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                  >
                    <Trash2 size={16} />
                    <span>Reset System</span>
                  </button>
                  <button 
                    onClick={() => navigate('/courses')}
                    className="flex items-center space-x-3 px-8 py-4 bg-[#4F46E5] text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-600/20 hover:bg-[#24296B] transition-all active:scale-95"
                  >
                    <Plus size={18} />
                    <span>Create Form</span>
                  </button>
               </div>
            </div>

           {/* Toolbar */}
           <div className="flex items-center justify-between mb-8 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-2xl">
                 {['ALL', 'ACTIVE', 'CLOSED'].map(f => (
                   <button 
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white text-[#24296B] shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                   >
                     {f}
                   </button>
                 ))}
                 <div className="w-px h-6 bg-slate-300 mx-2" />
                 <button className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-800">
                    <span>All Departments</span>
                    <ChevronDown size={14} />
                 </button>
              </div>

              <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-2xl">
                 <button 
                  onClick={() => setView('table')}
                  className={`p-2.5 rounded-xl transition-all ${view === 'table' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                 >
                    <List size={18} />
                 </button>
                 <button 
                  onClick={() => setView('cards')}
                  className={`p-2.5 rounded-xl transition-all ${view === 'cards' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                 >
                    <LayoutGrid size={18} />
                 </button>
              </div>
           </div>

           {/* Forms Table */}
           <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden text-left min-h-[400px]">
              {loading ? (
                <div className="flex flex-col items-center justify-center p-20 space-y-4">
                  <RefreshCcw className="animate-spin text-indigo-600" size={48} />
                  <p className="text-sm font-black text-slate-400 uppercase tracking-widest italic">Synchronizing with server...</p>
                </div>
              ) : filteredForms.length > 0 ? (
                <table className="w-full">
                  <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Form Title</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Type</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Instructor</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Responses</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Deadline</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Actions</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {filteredForms.map((form) => (
                        <tr key={form.id} className="hover:bg-slate-50/80 transition-all group">
                          <td className="px-8 py-6">
                              <h4 className="text-sm font-black text-[#24296B] group-hover:text-indigo-600 transition-all">{form.title}</h4>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">
                                Created {new Date(form.createdAt).toLocaleDateString()}
                              </p>
                          </td>
                          <td className="px-8 py-6 text-center">
                              <span className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                                Evaluation
                              </span>
                          </td>
                          <td className="px-8 py-6">
                              <p className="text-xs font-bold text-slate-600">{form.instructorName}</p>
                              <p className="text-[10px] font-medium text-slate-400">{form.department}</p>
                          </td>
                          <td className="px-8 py-6 text-center">
                              <div className="flex items-center justify-center space-x-2">
                                <Users size={14} className="text-slate-400" />
                                <span className="text-xs font-bold font-mono">{(form.feedbacks || []).length} responses</span>
                              </div>
                          </td>
                          <td className="px-8 py-6 text-center">
                              <span className="text-xs font-black text-rose-500 font-mono italic">
                                {new Date(form.deadline).toLocaleDateString()}
                              </span>
                          </td>
                          <td className="px-8 py-6 text-center">
                              <div className="flex items-center justify-center space-x-2 cursor-pointer" onClick={() => handleToggleStatus(form)}>
                                {form.status === 'Active' ? (
                                  <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100 transition-all">
                                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                      <span className="text-[10px] font-black uppercase tracking-widest">{form.status}</span>
                                  </div>
                                ) : (
                                    <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200 transition-all">
                                      <div className="w-2 h-2 rounded-full bg-slate-400" />
                                      <span className="text-[10px] font-black uppercase tracking-widest">{form.status}</span>
                                    </div>
                                )}
                              </div>
                          </td>
                          <td className="px-8 py-6 text-center">
                              <div className="flex items-center justify-center space-x-2">
                                <button 
                                  onClick={() => setEditingCourse(form)}
                                  className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white transition-all shadow-sm"
                                  title="Quick Edit"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button 
                                  onClick={() => navigate('/admin/analytics')}
                                  className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                                  title="View Analytics"
                                >
                                    <BarChart2 size={16} />
                                </button>
                                <button 
                                  onClick={() => handleDuplicate(form)}
                                  className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:bg-[#24296B] hover:text-white transition-all shadow-sm"
                                  title="Duplicate Form"
                                >
                                    <Copy size={16} />
                                </button>
                                <button 
                                  onClick={() => handleDelete(form.id)}
                                  className="p-2 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-600 hover:text-white transition-all shadow-sm"
                                  title="Delete Form"
                                >
                                    <Trash2 size={16} />
                                </button>
                              </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              ) : (
                <div className="flex flex-col items-center justify-center p-20 space-y-4">
                  <AlertCircle className="text-slate-300" size={64} />
                  <p className="text-sm font-black text-slate-400 uppercase tracking-widest italic">No matching forms found.</p>
                </div>
              )}
              <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">
                   Showing {filteredForms.length} of {courses.length} feedback forms
                 </p>
                 <div className="flex items-center space-x-2">
                    <button className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all font-black text-xs shadow-sm">1</button>
                 </div>
              </div>
           </div>
        </div>

        {/* Edit Modal */}
        {editingCourse && (
          <EditModal 
            course={editingCourse} 
            isOpen={!!editingCourse} 
            onClose={() => setEditingCourse(null)} 
            onSave={handleUpdateCourse} 
          />
        )}
      </main>
    </div>
  );
};

export default ManageForms;
