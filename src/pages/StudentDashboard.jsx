import React, { useEffect, useState } from 'react';
import Sidebar from '../components/layout/Sidebar';
import { courseService } from '../services/courseService';
import { feedbackService } from '../services/feedbackService';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Star, Plus, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [myFeedbacks, setMyFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [allCourses, feedbacks] = await Promise.all([
        courseService.getAllCourses(),
        feedbackService.getMyFeedbacks()
      ]);
      setCourses(allCourses);
      setMyFeedbacks(feedbacks);
    } catch (error) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const isFeedbackSubmitted = (courseId) => {
    return myFeedbacks.some(f => f.course.id === courseId);
  };

  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.instructorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.department.toLowerCase().includes(searchTerm.toLowerCase())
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
          <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tight">Welcome back, {user?.name}!</h1>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mt-6">
            <p className="text-[var(--text-secondary)] text-lg font-medium">
              You have submitted feedback for <span className="text-indigo-600 font-black">{myFeedbacks.length}</span> out of {courses.length} courses.
            </p>
            <div className="relative w-full md:w-80">
              <input 
                type="text" 
                placeholder="Search courses, instructors..." 
                className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl py-3 px-12 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 text-[var(--text-primary)] transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Plus className="absolute left-4 top-3.5 text-[var(--text-secondary)] rotate-45" size={20} />
            </div>
          </div>
        </header>

        <section className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-sm font-black text-indigo-600 uppercase tracking-widest flex items-center">
              <BookOpen className="mr-3" size={20} />
              Your Courses
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {filteredCourses.length > 0 ? (
              filteredCourses.map((course) => {
                const submitted = isFeedbackSubmitted(course.id);
                const isDeadlinePassed = course.deadline && new Date(course.deadline) < new Date();
                
                return (
                  <div key={course.id} className="group flex flex-col bg-[var(--card-bg)] rounded-3xl shadow-xl shadow-indigo-500/5 transition-all duration-300 border border-[var(--border-color)] overflow-hidden relative hover:translate-y-[-8px]">
                    {submitted && (
                      <div className="absolute top-4 right-4 z-10 bg-[var(--success-color)] text-white p-1 rounded-full shadow-lg">
                        <CheckCircle size={16} />
                      </div>
                    )}
                    
                    <div className="p-8 flex-1">
                      <div className="flex items-start justify-between mb-6">
                        <div className="w-12 h-12 bg-[var(--accent-color)] text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                          <BookOpen size={24} />
                        </div>
                        <span className="text-[10px] font-black bg-[var(--bg-secondary)] text-[var(--accent-color)] border border-[var(--border-color)] px-3 py-1 rounded-full uppercase tracking-widest">
                          {course.department}
                        </span>
                      </div>
                      <h3 className="text-xl font-black text-[var(--text-primary)] mb-2 line-clamp-1">{course.title}</h3>
                      <p className="text-sm font-bold text-[var(--accent-color)] mb-4">{course.instructorName}</p>
                      <p className="text-[var(--text-secondary)] text-sm line-clamp-2 leading-relaxed font-medium">{course.description}</p>
                    </div>
                    
                    <div className="px-8 pb-8 mt-auto space-y-4">
                      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-tighter">
                        <span className="text-[var(--text-secondary)]">Deadline</span>
                        <span className={isDeadlinePassed ? 'text-[var(--error-color)]' : 'text-amber-500'}>
                          {new Date(course.deadline).toLocaleDateString()}
                        </span>
                      </div>
                      
                      {submitted ? (
                        <div className="flex items-center justify-center w-full py-3 px-4 bg-[var(--success-color)]/10 text-[var(--success-color)] rounded-2xl font-black text-sm uppercase tracking-widest">
                          <CheckCircle className="mr-2" size={18} />
                          Evaluation Complete
                        </div>
                      ) : isDeadlinePassed ? (
                        <div className="flex items-center justify-center w-full py-3 px-4 bg-[var(--error-color)]/10 text-[var(--error-color)] rounded-2xl font-black text-sm uppercase tracking-widest">
                          Missed Deadline
                        </div>
                      ) : (
                        <Link
                          to={`/submit-feedback/${course.id}`}
                          className="flex items-center justify-center w-full py-3 px-4 bg-[var(--accent-color)] text-white rounded-2xl font-black hover:bg-black transition-all shadow-lg shadow-blue-500/10 active:scale-95"
                        >
                          Rate Course
                          <Plus className="ml-2" size={18} />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full py-20 text-center bg-[var(--bg-secondary)] rounded-3xl border-2 border-dashed border-[var(--border-color)]">
                <BookOpen className="mx-auto text-[var(--text-secondary)] opacity-30 mb-4" size={48} />
                <p className="text-[var(--text-secondary)] font-bold italic uppercase tracking-widest text-xs">No matching courses found</p>
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-sm font-black text-indigo-600 uppercase tracking-widest flex items-center">
              <Star className="mr-3" size={20} />
              Recent Evaluations
            </h2>
          </div>

          <div className="bg-[var(--card-bg)] rounded-3xl border border-[var(--border-color)] shadow-xl shadow-indigo-500/5 overflow-hidden">
            {myFeedbacks.length > 0 ? (
              <div className="divide-y divide-[var(--border-color)]">
                {myFeedbacks.slice(0, 3).map((f) => (
                  <div key={f.id} className="p-8 hover:bg-[var(--bg-secondary)] transition-colors flex items-start space-x-6">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-400/10 text-amber-500 border border-amber-400/20 group">
                        <Star className="fill-amber-400" size={24} />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-lg font-black text-[var(--text-primary)] truncate">{f.course?.title}</h4>
                        <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">
                          {new Date(f.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-[var(--text-secondary)] leading-relaxed font-medium line-clamp-1 italic italic">
                        "{f.comment}"
                      </p>
                    </div>
                    <ArrowRight className="text-[var(--text-secondary)] opacity-30 self-center" size={20} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-16 text-center text-[var(--text-secondary)] font-bold italic uppercase tracking-widest text-xs">
                Your evaluation history is empty.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default StudentDashboard;
