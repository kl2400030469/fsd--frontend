import React, { useState, useEffect } from 'react';
import Sidebar from '../components/layout/Sidebar';
import { courseService } from '../services/courseService';
import api from '../services/api';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Eye, 
  ChevronDown, 
  Star,
  CheckSquare,
  Type,
  List,
  X,
  GripVertical,
  CheckCircle2,
  BookOpen
} from 'lucide-react';
import toast from 'react-hot-toast';

const FIELD_TYPES = [
  { id: 'short', label: 'Short Text', icon: <Type size={16} />, color: 'bg-indigo-500' },
  { id: 'long', label: 'Long Text', icon: <List size={16} />, color: 'bg-purple-500' },
  { id: 'rating', label: 'Rating (1-5)', icon: <Star size={16} />, color: 'bg-amber-500' },
  { id: 'multiple', label: 'Multiple Choice', icon: <CheckSquare size={16} />, color: 'bg-rose-500' },
  { id: 'yesno', label: 'Yes / No', icon: <CheckCircle2 size={16} />, color: 'bg-emerald-500' },
];

const CreateForm = () => {
  const [activeTab, setActiveTab] = useState('editor');
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  
  const [fields, setFields] = useState([
    { id: 1, type: 'rating', question: 'How well did the instructor explain the subject concepts?', required: true },
    { id: 2, type: 'rating', question: 'How clear were the lecture presentations?', required: true },
  ]);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await courseService.getAllCourses();
      setCourses(data);
      if (data.length > 0) setSelectedCourseId(data[0].id);
    } catch (error) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const addField = (typeId) => {
    const type = FIELD_TYPES.find(t => t.id === typeId);
    const newField = {
      id: Date.now(),
      type: typeId,
      question: '',
      required: true,
      options: typeId === 'multiple' ? ['Option 1', 'Option 2'] : []
    };
    setFields([...fields, newField]);
    toast.success(`Added ${type.label}`);
  };

  const removeField = (id) => {
    setFields(fields.filter(f => f.id !== id));
  };

  const updateFieldQuestion = (id, text) => {
    setFields(fields.map(f => f.id === id ? { ...f, question: text } : f));
  };

  const handlePublish = async () => {
    if (!selectedCourseId) {
      toast.error('Please select a course first');
      return;
    }
    
    if (fields.some(f => !f.question.trim())) {
      toast.error('All questions must have text');
      return;
    }

    setPublishing(true);
    try {
      await api.post(`/admin/courses/${selectedCourseId}/form`, fields);
      toast.success('Feedback form published for the student portal!');
    } catch (error) {
      console.error('Publish error:', error);
      toast.error(error.response?.data?.message || 'Failed to publish form configuration');
    } finally {
      setPublishing(false);
    }
  };

  if (loading) return (
    <div className="flex h-screen bg-[#F8FAFC]">
      <Sidebar />
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#24296B]"></div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto lg:ml-64 flex flex-col h-screen">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 p-8 flex items-center justify-between sticky top-0 z-30">
          <div>
            <h1 className="text-3xl font-black text-[#24296B] tracking-tight">Form Designer</h1>
            <p className="text-slate-500 font-medium mt-1">Design custom feedback questions for your students.</p>
          </div>
          <div className="flex items-center space-x-3 bg-slate-100 p-1.5 rounded-2xl">
             <button 
                onClick={() => setActiveTab('editor')}
                className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'editor' ? 'bg-[#24296B] text-white shadow-lg shadow-[#24296B]/20' : 'text-slate-500 hover:text-slate-800'}`}
             >
                <Edit3 size={16} /> <span>Editor</span>
             </button>
             <button 
                onClick={() => setActiveTab('preview')}
                className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'preview' ? 'bg-[#24296B] text-white shadow-lg shadow-[#24296B]/20' : 'text-slate-500 hover:text-slate-800'}`}
             >
                <Eye size={16} /> <span>Student View Preview</span>
             </button>
          </div>
        </header>

        <div className="flex-1 p-8 grid grid-cols-1 xl:grid-cols-12 gap-8 max-w-[1600px] mx-auto w-full">
          {/* Left Column: Form Settings */}
          <div className="xl:col-span-4 space-y-8">
            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 p-8">
              <div className="flex items-center space-x-3 mb-8">
                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                  <BookOpen size={20} />
                </div>
                <h3 className="text-lg font-black text-[#24296B] uppercase tracking-tight">Assignment</h3>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Target Course *</label>
                  <div className="relative">
                    <select 
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-[#24296B]/10 outline-none transition-all"
                    >
                      {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                  </div>
                </div>

                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                   <p className="text-[10px] font-black text-amber-600 uppercase tracking-tight mb-1">Notice</p>
                   <p className="text-xs text-amber-800 font-medium leading-relaxed">Publishing these fields will immediately update the feedback form for all students enrolled in this course.</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 p-8">
               <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 pl-1">Question Blocks</h4>
               <div className="grid grid-cols-1 gap-3">
                  {FIELD_TYPES.map(type => (
                    <button 
                      key={type.id}
                      onClick={() => addField(type.id)}
                      className="group flex items-center space-x-4 p-4 rounded-2xl border border-slate-50 bg-slate-50 hover:bg-white hover:border-[#24296B]/30 hover:shadow-lg transition-all text-left"
                    >
                      <div className={`w-10 h-10 ${type.color} text-white rounded-xl flex items-center justify-center shadow-md`}>
                        {type.icon}
                      </div>
                      <div>
                        <span className="text-xs font-black text-slate-600 group-hover:text-[#24296B] uppercase tracking-wider block">{type.label}</span>
                        <span className="text-[10px] text-slate-400 font-medium lowercase">Add to your form</span>
                      </div>
                    </button>
                  ))}
               </div>
            </div>
          </div>

          <div className="xl:col-span-8 flex flex-col">
            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 flex-1 flex flex-col overflow-hidden">
               <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center">
                      <List size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-[#24296B] uppercase tracking-tight">Form Content</h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{fields.length} questions defined</p>
                    </div>
                  </div>
               </div>

               <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/30">
                  {fields.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-200 rounded-[3rem]">
                       <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-4">
                          <Plus size={32} />
                       </div>
                       <h4 className="text-lg font-black text-slate-400 uppercase tracking-tight">Empty Form</h4>
                       <p className="text-sm text-slate-400 font-medium max-w-xs mt-2">Click on question blocks to start building your custom evaluation form.</p>
                    </div>
                  ) : fields.map((field, idx) => (
                    <div key={field.id} className="relative group animate-in slide-in-from-bottom-4 duration-300">
                       <div className="absolute -left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all cursor-move">
                          <GripVertical size={20} className="text-slate-300" />
                       </div>
                       <div className="bg-white border border-slate-200 rounded-3xl p-8 transition-all hover:border-[#24296B]/20 hover:shadow-2xl shadow-indigo-600/5">
                          <div className="flex items-center justify-between mb-6">
                             <div className="flex items-center space-x-3">
                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black flex items-center space-x-2 uppercase tracking-widest ${FIELD_TYPES.find(t=>t.id===field.type)?.color.replace('bg-','bg-opacity-10 text-')} border border-current`}>
                                   {FIELD_TYPES.find(t=>t.id===field.type)?.icon}
                                   <span>{FIELD_TYPES.find(t=>t.id===field.type)?.label}</span>
                                </span>
                             </div>
                             <div className="flex items-center space-x-3">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                   <input 
                                    type="checkbox" 
                                    checked={field.required} 
                                    onChange={(e) => setFields(fields.map(f => f.id === field.id ? { ...f, required: e.target.checked } : f))}
                                    className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600/20" 
                                   />
                                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Required</span>
                                </label>
                                <div className="h-4 w-px bg-slate-100 mx-2" />
                                <button 
                                  onClick={() => removeField(field.id)}
                                  className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                >
                                  <Trash2 size={16} />
                                </button>
                             </div>
                          </div>
                          
                          <input 
                            type="text" 
                            value={field.question}
                            onChange={(e) => updateFieldQuestion(field.id, e.target.value)}
                            placeholder="Type your question here..."
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl text-lg font-bold text-slate-700 placeholder-slate-300 focus:ring-2 focus:ring-indigo-600/10 p-6 transition-all"
                          />

                          {field.type === 'multiple' && (
                            <div className="mt-6 space-y-3">
                               {field.options?.map((opt, oIdx) => (
                                 <div key={oIdx} className="flex items-center space-x-3 group/opt">
                                    <div className="w-4 h-4 rounded-full border-2 border-slate-200" />
                                    <input 
                                      type="text" 
                                      value={opt} 
                                      onChange={(e) => {
                                        const newOpts = [...field.options];
                                        newOpts[oIdx] = e.target.value;
                                        setFields(fields.map(f => f.id === field.id ? { ...f, options: newOpts } : f));
                                      }}
                                      className="flex-1 bg-white border border-slate-100 p-3 rounded-xl text-sm font-bold text-slate-600"
                                    />
                                    <button 
                                      onClick={() => {
                                        const newOpts = field.options.filter((_, i) => i !== oIdx);
                                        setFields(fields.map(f => f.id === field.id ? { ...f, options: newOpts } : f));
                                      }}
                                      className="text-slate-300 hover:text-rose-500"
                                    >
                                      <X size={16} />
                                    </button>
                                 </div>
                               ))}
                               <button 
                                onClick={() => setFields(fields.map(f => f.id === field.id ? { ...f, options: [...(f.options || []), `Option ${(f.options?.length || 0) + 1}`] } : f))}
                                className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mt-2 flex items-center space-x-2"
                               >
                                  <Plus size={12} /> <span>Add Option</span>
                               </button>
                            </div>
                          )}
                       </div>
                    </div>
                  ))}
               </div>

               <div className="p-8 bg-white border-t border-slate-100 flex items-center justify-end space-x-6">
                  <div className="mr-auto hidden md:block">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Course</p>
                     <p className="text-xs font-bold text-[#24296B]">{courses.find(c => c.id == selectedCourseId)?.title || 'No course selected'}</p>
                  </div>
                  <button 
                    onClick={handlePublish}
                    disabled={publishing || fields.length === 0}
                    className="flex items-center space-x-3 px-10 py-5 bg-[#24296B] text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-indigo-600/20 hover:bg-black transition-all active:scale-95 disabled:opacity-50"
                  >
                    {publishing ? <span className="animate-pulse">Saving...</span> : <><CheckCircle2 size={18} /> <span>Publish Form</span></>}
                  </button>
               </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreateForm;
