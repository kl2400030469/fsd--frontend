import React, { useState, useEffect } from 'react';
import { feedbackService } from '../services/feedbackService';
import { 
  MessageSquare, Calendar, Star, Trash2, 
  AlertTriangle, ThumbsUp, ThumbsDown, Filter,
  Users
} from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import { toast } from 'react-hot-toast';

const AllFeedbacks = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, FLAGGED

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      const data = await feedbackService.getAllFeedbacks();
      setFeedbacks(data.sort((a, b) => b.id - a.id));
    } catch (error) {
      toast.error('Failed to load feedback repository');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feedback? This action cannot be undone.')) return;
    try {
      await feedbackService.deleteFeedback(id);
      toast.success('Feedback deleted successfully');
      setFeedbacks(prev => prev.filter(f => f.id !== id));
    } catch (error) {
      toast.error('Failed to delete feedback');
    }
  };

  const renderRatingBadge = (label, value) => (
    <div className="flex items-center gap-2 bg-[var(--bg-secondary)] px-3 py-1.5 rounded-xl border border-[var(--border-color)]">
      <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">{label}</span>
      <div className="flex items-center gap-1">
        <Star size={12} className="text-amber-400 fill-amber-400" />
        <span className="text-xs font-black text-[var(--text-primary)]">{value}</span>
      </div>
    </div>
  );

  const filteredFeedbacks = filter === 'FLAGGED' ? feedbacks.filter(f => f.flagIssue) : feedbacks;

  if (loading) {
    return (
      <div className="flex h-screen bg-[var(--bg-primary)]">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[var(--bg-primary)] overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-4 lg:p-10 lg:ml-64 bg-[var(--bg-primary)]">
        <div className="max-w-6xl mx-auto">
          <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tight">Feedback Repository</h1>
              <p className="text-[var(--text-secondary)] mt-1 font-medium italic">Comprehensive management of student evaluations</p>
            </div>
            <div className="flex bg-[var(--bg-secondary)] p-1 rounded-2xl border border-[var(--border-color)]">
              <button 
                onClick={() => setFilter('ALL')}
                className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === 'ALL' ? 'bg-indigo-600 text-white shadow-lg' : 'text-[var(--text-secondary)] hover:text-indigo-600'}`}
              >
                All Records
              </button>
              <button 
                onClick={() => setFilter('FLAGGED')}
                className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${filter === 'FLAGGED' ? 'bg-rose-500 text-white shadow-lg' : 'text-rose-500 hover:bg-rose-500/10'}`}
              >
                <AlertTriangle size={14} /> Flagged
              </button>
            </div>
          </header>

          <div className="space-y-8">
            {filteredFeedbacks.length > 0 ? (
              filteredFeedbacks.map((item) => (
                <div key={item.id} className={`bg-[var(--card-bg)] rounded-[3rem] p-8 lg:p-10 border-2 transition-all hover:translate-y-[-4px] shadow-xl ${item.flagIssue ? 'border-rose-500/30 bg-rose-500/5' : 'border-[var(--border-color)] shadow-indigo-500/5'}`}>
                  
                  {/* Row 1: Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-8 border-b border-[var(--border-color)]">
                    <div className="flex items-start gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center font-black text-2xl shadow-sm flex-shrink-0">
                        <Users size={28} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                           <h2 className="text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight">{item.course?.title}</h2>
                           {item.flagIssue && <span className="bg-rose-500 text-white text-[10px] font-black px-3 py-1 rounded-full flex items-center gap-1 shadow-lg shadow-rose-500/30 uppercase tracking-widest"><AlertTriangle size={12} /> Flagged</span>}
                        </div>
                        <div className="flex flex-wrap gap-4 mt-2">
                          <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">By: Anonymous Student</span>
                          <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest border-l border-[var(--border-color)] pl-4">ID: FEEDBACK-{item.id}</span>
                          <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest border-l border-[var(--border-color)] pl-4">{item.course?.instructorName}</span>
                          <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest border-l border-[var(--border-color)] pl-4">{item.course?.department}</span>
                          <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest border-l border-[var(--border-color)] pl-4">{new Date(item.timestamp).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-4 bg-rose-500/10 text-rose-500 rounded-2xl hover:bg-rose-500 hover:text-white transition-all active:scale-95 shadow-sm"
                      title="Delete Feedback"
                    >
                      <Trash2 size={24} />
                    </button>
                  </div>

                  {/* Row 2: Ratings */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                     {renderRatingBadge('Overall', item.overallRating)}
                     {renderRatingBadge('Teach', ((item.teachingExplain + item.teachingMethod + item.teachingAnswers) / 3).toFixed(1))}
                     {renderRatingBadge('Cont', ((item.contentStructure + item.contentMaterials) / 2).toFixed(1))}
                     {renderRatingBadge('Engage', ((item.interactionLevel + item.interactionParticipation) / 2).toFixed(1))}
                     {renderRatingBadge('Mgmt', ((item.organizationLevel + item.syllabusTiming) / 2).toFixed(1))}
                     <div className={`flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl border font-black uppercase tracking-widest text-[10px] ${item.recommendCourse ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600' : 'bg-rose-500/10 border-rose-500/30 text-rose-600'}`}>
                        {item.recommendCourse ? <ThumbsUp size={12} /> : <ThumbsDown size={12} />} Recommend
                     </div>
                  </div>

                  {/* Row 3: Metadata & Comment */}
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                     <div className="lg:col-span-3 bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border-color)]">
                        <p className="text-lg text-[var(--text-primary)] leading-relaxed italic font-medium italic">"{item.comment}"</p>
                     </div>
                     <div className="space-y-4">
                        <div className="p-4 bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-color)]">
                           <p className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2">Metrics</p>
                           <div className="space-y-2">
                              <p className="text-xs font-bold text-[var(--text-primary)] flex justify-between">Year: <span className="font-black text-indigo-600">{item.year || 'N/A'}{item.year === 1 ? 'st' : item.year === 2 ? 'nd' : item.year === 3 ? 'rd' : 'th'}</span></p>
                              <p className="text-xs font-bold text-[var(--text-primary)] flex justify-between">Sem: <span className="font-black text-indigo-600">{item.semester || 0}th</span></p>
                              <p className="text-xs font-bold text-[var(--text-primary)] flex justify-between">Attend: <span className="font-black text-indigo-600">{item.attendanceRange}</span></p>
                              <p className="text-xs font-bold text-[var(--text-primary)] flex justify-between">Diff: <span className="font-black text-rose-500">{item.difficultyLevel}</span></p>
                           </div>
                        </div>
                        <div className="flex justify-center gap-2">
                           <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest bg-[var(--bg-secondary)] px-3 py-1 rounded-full border border-[var(--border-color)]">
                              Focus: {item.favoriteAspect}
                           </span>
                        </div>
                     </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-[var(--bg-secondary)] rounded-[3rem] p-24 text-center border-2 border-dashed border-[var(--border-color)] opacity-50">
                <MessageSquare className="mx-auto text-[var(--text-secondary)] mb-6" size={64} />
                <h3 className="text-xl font-black text-[var(--text-primary)] uppercase tracking-widest mb-2">Repository Clear</h3>
                <p className="text-[var(--text-secondary)] font-medium italic">No evaluations found in health system logs.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AllFeedbacks;
