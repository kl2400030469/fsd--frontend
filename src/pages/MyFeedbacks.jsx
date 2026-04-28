import React, { useState, useEffect } from 'react';
import { feedbackService } from '../services/feedbackService';
import { MessageSquare, Star, BookOpen } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';

const MyFeedbacks = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyFeedbacks = async () => {
      try {
        const data = await feedbackService.getMyFeedbacks();
        setFeedbacks(data.sort((a, b) => b.id - a.id));
      } catch (error) {
        toast.error('Failed to load your feedback history');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyFeedbacks();
  }, []);

  const renderRatingBadge = (label, value) => (
    <div className="flex items-center gap-2 bg-[var(--bg-secondary)] px-3 py-1.5 rounded-xl border border-[var(--border-color)] transition-all hover:border-indigo-600/30">
      <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">{label}</span>
      <div className="flex items-center gap-1">
        <Star size={12} className="text-amber-400 fill-amber-400" />
        <span className="text-xs font-black text-[var(--text-primary)]">{value}</span>
      </div>
    </div>
  );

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
      <main className="flex-1 overflow-y-auto p-8 lg:ml-64 bg-[var(--bg-primary)]">
        <header className="mb-12">
          <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tight">Personal Evaluation History</h1>
          <p className="text-[var(--text-secondary)] mt-1 font-medium italic">A record of your academic insights</p>
        </header>

        <div className="max-w-4xl mx-auto space-y-8">
          {feedbacks.length > 0 ? (
            feedbacks.map((item) => (
              <div key={item.id} className="bg-[var(--card-bg)] rounded-[2.5rem] p-10 border border-[var(--border-color)] shadow-xl shadow-indigo-500/5 transition-all hover:translate-y-[-4px]">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-8 border-b border-[var(--border-color)]">
                  <div>
                    <h2 className="text-2xl font-black text-[var(--text-primary)] mb-2 uppercase tracking-tight">{item.course?.title}</h2>
                    <div className="flex flex-wrap gap-4 items-center">
                      <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-full uppercase tracking-widest">
                        {item.course?.department}
                      </span>
                      <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                    {renderRatingBadge('Overall', item.overallRating)}
                    {renderRatingBadge('Teaching', ((item.teachingExplain + item.teachingMethod + item.teachingAnswers) / 3).toFixed(1))}
                    {renderRatingBadge('Content', ((item.contentStructure + item.contentMaterials) / 2).toFixed(1))}
                    {renderRatingBadge('Engagement', ((item.interactionLevel + item.interactionParticipation) / 2).toFixed(1))}
                    {renderRatingBadge('Org', ((item.organizationLevel + item.syllabusTiming) / 2).toFixed(1))}
                  </div>
                </div>
                
                <div className="bg-[var(--bg-secondary)] rounded-3xl p-6 border border-[var(--border-color)]">
                   <p className="text-lg text-[var(--text-primary)] leading-relaxed italic font-medium">
                      "{item.comment}"
                   </p>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-[var(--bg-secondary)] rounded-[2.5rem] p-24 text-center border-2 border-dashed border-[var(--border-color)] opacity-50">
               <MessageSquare className="mx-auto text-[var(--text-secondary)] mb-6" size={64} />
               <h3 className="text-xl font-black text-[var(--text-primary)] uppercase tracking-widest mb-4">No evaluations recorded</h3>
               <Link 
                to="/student-dashboard" 
                className="inline-flex items-center justify-center px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-600/20 hover:bg-black transition-all active:scale-95"
               >
                 Start Evaluating
               </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default MyFeedbacks;
