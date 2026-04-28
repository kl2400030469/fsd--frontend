import React, { useEffect, useState, useRef } from 'react';
import Sidebar from '../components/layout/Sidebar';
import { useParams, useNavigate } from 'react-router-dom';
import { courseService } from '../services/courseService';
import { feedbackService } from '../services/feedbackService';
import {
  Star, Send, Clock,
  CheckCircle, ChevronDown, ListFilter,
  Layers, Target, HelpCircle, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const FeedbackForm = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [customFields, setCustomFields] = useState(null);

  const [formData, setFormData] = useState({
    semester: 1,
    year: 1,
    attendanceRange: '75-100%',
    difficultyLevel: 'MODERATE',
    teachingExplain: 5,
    teachingMethod: 5,
    teachingAnswers: 5,
    contentStructure: 5,
    contentMaterials: 5,
    interactionLevel: 5,
    interactionParticipation: 5,
    organizationLevel: 5,
    syllabusTiming: 5,
    overallRating: 5,
    recommendCourse: true,
    favoriteAspect: 'TEACHING',
    flagIssue: false,
    isAnonymous: false,
    comment: ''
  });

  const [customAnswers, setCustomAnswers] = useState({});
  const [hovers, setHovers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const sections = {
    context: useRef(null),
    questions: useRef(null),
    final: useRef(null)
  };

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const data = await courseService.getCourse(courseId);
      setCourse(data);
      if (data.formConfig) {
        try {
          const parsed = JSON.parse(data.formConfig);
          setCustomFields(parsed);
          // Initialize custom answers
          const initial = {};
          parsed.forEach(f => {
            initial[f.id] = f.type === 'rating' ? 0 : f.type === 'yesno' ? null : '';
          });
          setCustomAnswers(initial);
        } catch (e) {
          console.error("Failed to parse form config", e);
        }
      }
    } catch (error) {
      toast.error('Failed to load course details');
      navigate('/student-dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const setRating = (key, val) => {
    setFormData(prev => ({ ...prev, [key]: val }));
  };

  const setCustomRating = (id, val) => {
    setCustomAnswers(prev => ({ ...prev, [id]: val }));
  };

  const setCustomVal = (id, val) => {
    setCustomAnswers(prev => ({ ...prev, [id]: val }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    // Basic validation
    if (formData.comment.length < 5) {
      toast.error('Please provide a brief comment');
      return;
    }

    // Custom field validation if applicable
    if (customFields) {
      const missing = customFields.find(f => f.required && !customAnswers[f.id]);
      if (missing) {
        toast.error(`Please answer the required question: "${missing.question.substring(0, 20)}..."`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        courseId: parseInt(courseId),
        ...formData,
        customAnswers: customFields ? JSON.stringify(customAnswers) : null
      };
      await feedbackService.submitFeedback(payload);
      setIsSuccess(true);
      toast.success('Evaluation submitted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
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

  if (isSuccess) {
    return (
      <div className="flex min-h-screen bg-[#F8FAFC]">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center p-8 lg:ml-64">
          <div className="max-w-md w-full bg-white rounded-[3rem] p-12 text-center shadow-2xl border border-slate-200 animate-in zoom-in duration-500">
            <div className="w-24 h-24 bg-[#24296B] text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl shadow-indigo-600/20">
              <CheckCircle size={48} />
            </div>
            <h2 className="text-3xl font-black text-[#24296B] mb-4 tracking-tight">Success!</h2>
            <p className="text-slate-500 mb-8 font-medium italic">Your instructor has received your feedback. Thank you for contributing!</p>
            <button
              onClick={() => navigate('/student-dashboard')}
              className="w-full py-4 bg-[#24296B] text-white rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-black transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 p-4 lg:p-10 lg:ml-64">
        <div className="max-w-4xl mx-auto pb-20">

          {/* Top Info Bar */}
          <div className="bg-white rounded-[2rem] border border-slate-200 p-8 mb-10 shadow-xl shadow-slate-200/40 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center space-x-6">
              <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-2xl shadow-sm">
                {course?.title?.substring(0, 2)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black text-[#24296B] tracking-tight">{course?.title}</h1>
                  {customFields && <span className="bg-indigo-600 text-white text-[8px] px-2 py-0.5 rounded-full font-black uppercase flex items-center gap-1 animate-pulse"><Layers size={8} /> Custom Form</span>}
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Instructor: {course?.instructorName}</p>
              </div>
            </div>
            <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 flex items-center space-x-4">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-amber-500">
                <Clock size={18} />
              </div>
              <div>
                <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Deadline</p>
                <p className="text-xs font-bold text-amber-900">{new Date(course?.deadline).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="space-y-10">
            {/* Section 1: Context */}
            <section ref={sections.context} className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-xl shadow-slate-200/20">
              <SectionHeader number="1" title="Academic Context" subtitle="Setting the background for your feedback." />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                <SelectField label="Year" name="year" value={formData.year} onChange={handleInputChange} options={[1, 2, 3, 4].map(v => ({ v, l: `${v}${v === 1 ? 'st' : v === 2 ? 'nd' : v === 3 ? 'rd' : 'th'} Year` }))} />
                <SelectField label="Semester" name="semester" value={formData.semester} onChange={handleInputChange} options={[1, 2, 3, 4, 5, 6, 7, 8].map(v => ({ v, l: `${v}th Sem` }))} />
                <SelectField label="Attendance" name="attendanceRange" value={formData.attendanceRange} onChange={handleInputChange} options={[{ v: '75-100%', l: '> 75%' }, { v: '50-75%', l: '50-75%' }, { v: 'Below 50%', l: '< 50%' }]} />
                <SelectField label="Difficulty" name="difficultyLevel" value={formData.difficultyLevel} onChange={handleInputChange} options={[{ v: 'EASY', l: 'Easy' }, { v: 'MODERATE', l: 'Moderate' }, { v: 'DIFFICULT', l: 'Difficult' }]} />
              </div>
            </section>

            {/* Section 2: Custom Questions OR Standard Rating Blocks */}
            <section ref={sections.questions} className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-xl shadow-slate-200/20">
              <SectionHeader
                number="2"
                title={customFields ? "Specific Evaluation" : "Performance Metrics"}
                subtitle={customFields ? "These questions were customized by your teacher." : "Rate the quality of instruction and materials."}
              />

              <div className="space-y-10 mt-10">
                {customFields ? (
                  customFields.map((field, idx) => (
                    <div key={field.id} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-black text-slate-700">{idx + 1}. {field.question} {field.required && <span className="text-rose-500">*</span>}</label>
                        {field.type === 'rating' && <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{customAnswers[field.id] || 0} / 5</span>}
                      </div>

                      {field.type === 'rating' && (
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map(star => (
                            <button
                              key={star}
                              onClick={() => setCustomRating(field.id, star)}
                              className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${customAnswers[field.id] >= star ? 'bg-amber-400 border-amber-400 text-white shadow-lg' : 'bg-slate-50 border-slate-100 text-slate-300'}`}
                            >
                              <Star size={20} fill={customAnswers[field.id] >= star ? 'white' : 'transparent'} />
                            </button>
                          ))}
                        </div>
                      )}

                      {field.type === 'short' && (
                        <input
                          type="text"
                          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 outline-none"
                          value={customAnswers[field.id]}
                          onChange={(e) => setCustomVal(field.id, e.target.value)}
                          placeholder="Type your answer..."
                        />
                      )}

                      {field.type === 'long' && (
                        <textarea
                          rows={3}
                          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 outline-none"
                          value={customAnswers[field.id]}
                          onChange={(e) => setCustomVal(field.id, e.target.value)}
                          placeholder="Provide details..."
                        />
                      )}

                      {field.type === 'multiple' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {field.options?.map(opt => (
                            <button
                              key={opt}
                              onClick={() => setCustomVal(field.id, opt)}
                              className={`p-4 rounded-2xl border-2 text-xs font-black uppercase text-left transition-all ${customAnswers[field.id] === opt ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 text-slate-400'}`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      {field.type === 'yesno' && (
                        <div className="flex gap-4">
                          <button onClick={() => setCustomVal(field.id, 'YES')} className={`flex-1 py-4 rounded-xl font-black border-2 ${customAnswers[field.id] === 'YES' ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-slate-50 text-slate-400 border-slate-50'}`}>YES</button>
                          <button onClick={() => setCustomVal(field.id, 'NO')} className={`flex-1 py-4 rounded-xl font-black border-2 ${customAnswers[field.id] === 'NO' ? 'bg-rose-500 border-rose-500 text-white' : 'bg-slate-50 text-slate-400 border-slate-50'}`}>NO</button>
                        </div>
                      )}
                      {idx < customFields.length - 1 && <Divider />}
                    </div>
                  ))
                ) : (
                  <>
                    <RatingBlock
                      title="Teaching & Delivery"
                      questions={[
                        { id: 'teachingExplain', label: 'Clarity of concept explanations' },
                        { id: 'teachingMethod', label: 'Effectiveness of teaching method' },
                        { id: 'teachingAnswers', label: 'Ability to address questions' }
                      ]}
                      data={formData} onRate={setRating} hovers={hovers} setHover={(k, v) => setHovers(p => ({ ...p, [k]: v }))}
                    />
                    <Divider />
                    <RatingBlock
                      title="Course Content"
                      questions={[
                        { id: 'contentStructure', label: 'Content organization and flow' },
                        { id: 'contentMaterials', label: 'Quality of study materials' }
                      ]}
                      data={formData} onRate={setRating} hovers={hovers} setHover={(k, v) => setHovers(p => ({ ...p, [k]: v }))}
                    />
                    <Divider />
                    <RatingBlock
                      title="Engagement & Support"
                      questions={[
                        { id: 'interactionLevel', label: 'Level of class interaction' },
                        { id: 'interactionParticipation', label: 'Encouragement of participation' }
                      ]}
                      data={formData} onRate={setRating} hovers={hovers} setHover={(k, v) => setHovers(p => ({ ...p, [k]: v }))}
                    />
                  </>
                )}
              </div>
            </section>

            {/* Section 3: Final Assessment */}
            <section ref={sections.final} className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-xl shadow-slate-200/20">
              <SectionHeader number="3" title="Final Insights" subtitle="General rating and detailed comments." />

              <div className="mt-10 space-y-10">
                {!customFields && (
                  <div className="flex flex-col items-center p-8 bg-slate-50 rounded-3xl border border-slate-100">
                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-6">Overall Assessment</p>
                    <div className="flex gap-4">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button key={star} onClick={() => setRating('overallRating', star)} className="transition-transform hover:scale-125">
                          <Star size={48} className={`transition-all ${star <= (hovers.overall || formData.overallRating) ? 'fill-amber-400 text-amber-400 drop-shadow-lg' : 'text-slate-200'}`}
                            onMouseEnter={() => setHovers(p => ({ ...p, overall: star }))} onMouseLeave={() => setHovers(p => ({ ...p, overall: 0 }))} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-400">Would you recommend this?</label>
                    <div className="flex gap-3">
                      <button onClick={() => setFormData(p => ({ ...p, recommendCourse: true }))} className={`flex-1 py-4 rounded-2xl font-black border-2 transition-all ${formData.recommendCourse ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400'}`}>YES</button>
                      <button onClick={() => setFormData(p => ({ ...p, recommendCourse: false }))} className={`flex-1 py-4 rounded-2xl font-black border-2 transition-all ${!formData.recommendCourse ? 'bg-rose-500 border-rose-500 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400'}`}>NO</button>
                    </div>
                  </div>
                  <SelectField label="Favorite Aspect" name="favoriteAspect" value={formData.favoriteAspect} onChange={handleInputChange} options={[{ v: 'TEACHING', l: 'Teaching Quality' }, { v: 'CONTENT', l: 'Course Content' }, { v: 'INTERACTION', l: 'Support' }]} />
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400">Additional Remarks</label>
                  <textarea
                    rows={4}
                    className="w-full p-8 bg-slate-50 border border-slate-100 rounded-[2rem] focus:ring-4 focus:ring-indigo-600/10 focus:bg-white outline-none transition-all font-medium text-slate-700"
                    placeholder="Comment on your experience..."
                    value={formData.comment} name="comment" onChange={handleInputChange}
                  />
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between p-6 bg-rose-50 rounded-3xl border border-rose-100 gap-6">
                  <label className="flex items-center space-x-4 cursor-pointer">
                    <input type="checkbox" name="flagIssue" checked={formData.flagIssue} onChange={handleInputChange} className="w-6 h-6 border-2 border-rose-400 rounded accent-rose-500" />
                    <div>
                      <p className="text-xs font-black text-rose-600 uppercase tracking-tight">Serious Concerns?</p>
                      <p className="text-[10px] text-rose-400 font-medium">Flash this if you have urgent safety or harassment concerns.</p>
                    </div>
                  </label>
                  <label className="flex items-center space-x-3 cursor-pointer group">
                    <input type="checkbox" name="isAnonymous" checked={formData.isAnonymous} onChange={handleInputChange} className="w-5 h-5 accent-[#24296B]" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Post Anonymously</span>
                  </label>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="w-full py-6 bg-[#24296B] text-white rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center space-x-4 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {submitting ? (
                    <span className="animate-pulse text-xs tracking-widest">Broadcasting Data...</span>
                  ) : (
                    <>
                      <span>Submit Feedback</span>
                      <Send size={20} />
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

const SectionHeader = ({ number, title, subtitle }) => (
  <div className="flex items-start space-x-5">
    <div className="w-12 h-12 rounded-2xl bg-[#24296B] text-white flex items-center justify-center font-black text-xl shadow-lg flex-shrink-0">
      {number}
    </div>
    <div>
      <h3 className="text-xl font-black text-[#24296B] uppercase tracking-tight">{title}</h3>
      <p className="text-xs font-medium text-slate-400 mt-1 italic">{subtitle}</p>
    </div>
  </div>
);

const RatingBlock = ({ title, questions, data, onRate, hovers, setHover }) => (
  <div className="space-y-6">
    <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{title}</h4>
    <div className="grid grid-cols-1 gap-4">
      {questions.map(q => (
        <div key={q.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-slate-50 border border-slate-50 hover:border-indigo-100 hover:bg-white rounded-2xl transition-all">
          <label className="text-sm font-bold text-slate-600 mb-3 md:mb-0">{q.label}</label>
          <div className="flex items-center space-x-2">
            {[1, 2, 3, 4, 5].map(star => (
              <button key={star} onClick={() => onRate(q.id, star)} onMouseEnter={() => setHover(q.id, star)} onMouseLeave={() => setHover(q.id, 0)} className="transition-transform hover:scale-110">
                <Star size={24} className={`transition-all ${star <= (hovers[q.id] || data[q.id]) ? 'fill-amber-400 text-amber-400 drop-shadow-sm' : 'text-slate-200'}`} />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const SelectField = ({ label, name, value, onChange, options }) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pl-1">{label}</label>
    <div className="relative">
      <select name={name} value={value} onChange={onChange} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-indigo-600/10 outline-none transition-all">
        {options.map(opt => <option key={opt.v} value={opt.v}>{opt.l}</option>)}
      </select>
      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={16} />
    </div>
  </div>
);

const Divider = () => <div className="h-px bg-slate-100 w-full" />;

export default FeedbackForm;
