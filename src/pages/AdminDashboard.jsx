import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/layout/Sidebar';
import { analyticsService } from '../services/analyticsService';
import { feedbackService } from '../services/feedbackService';
import { 
  Users, 
  BookOpen, 
  MessageSquare, 
  Star,
  TrendingUp,
  Clock,
  ThumbsUp,
  AlertTriangle,
  Calendar,
  Download
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    totalFeedbacks: 0,
    averageRating: 0,
    topInstructor: 'N/A',
    topInstructorRating: 0
  });
  const [chartData, setChartData] = useState([]);
  const [deptData, setDeptData] = useState([]);
  const [recentFeedbacks, setRecentFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [summary, courseRatings, allFeedbacks, deptRatings] = await Promise.all([
        analyticsService.getSummary(),
        analyticsService.getCourseRatings(),
        feedbackService.getAllFeedbacks(),
        analyticsService.getDepartmentRatings()
      ]);
      
      setStats(prev => ({
        ...summary,
        recommendationRate: allFeedbacks.length > 0 
          ? (allFeedbacks.filter(f => f.recommendCourse).length / allFeedbacks.length * 100).toFixed(0) 
          : 0,
        flaggedCount: allFeedbacks.filter(f => f.flagIssue).length
      }));

      setChartData(courseRatings.map(item => ({
        name: item.title,
        teaching: parseFloat(item.avgTeaching).toFixed(1),
        content: parseFloat(item.avgContent).toFixed(1),
        interaction: parseFloat(item.avgInteraction).toFixed(1),
        total: parseFloat(item.avgTotal).toFixed(1)
      })));

      setDeptData(deptRatings.map(item => ({
        name: item.department,
        value: parseFloat(item.avgRating).toFixed(1)
      })));
      
      setRecentFeedbacks(allFeedbacks.sort((a, b) => b.id - a.id).slice(0, 5));
    } catch (error) {
      console.error(error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const blob = await feedbackService.exportFeedbacks();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'feedbacks_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Feedback export downloaded!');
    } catch (error) {
      toast.error('Failed to export feedback');
    }
  };

  const COLORS = ['#4f46e5', '#818cf8', '#6366f1', '#4338ca', '#3730a3'];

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
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto p-8 lg:ml-64">
        <header className="mb-12 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-black text-[#24296B] tracking-tight uppercase">Overview</h1>
            <p className="text-slate-500 mt-1 font-medium italic">Welcome back, {user?.name || 'Administrator'}. Here is your system pulse.</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm text-[10px] font-black text-slate-400 uppercase tracking-widest">
               <Calendar size={14} className="text-indigo-600" />
               <span>Last 30 Days</span>
            </div>
            <button 
              onClick={handleExportCSV}
              className="text-xs font-black text-white bg-[#24296B] hover:bg-black px-8 py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/10 active:scale-95 uppercase tracking-widest flex items-center space-x-2"
            >
              <Download size={18} />
              <span>Export Reports</span>
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {[
            { label: 'System Rating', value: Number(stats?.averageRating || 0).toFixed(1), icon: <Star size={24} />, color: 'bg-amber-500', trend: '+5.2%', trendCol: 'text-emerald-500' },
            { label: 'Recommend Rate', value: `${stats?.recommendationRate || 0}%`, icon: <ThumbsUp size={24} />, color: 'bg-emerald-500', trend: '+2.1%', trendCol: 'text-emerald-500' },
            { label: 'Flagged Issues', value: stats?.flaggedCount || 0, icon: <AlertTriangle size={24} />, color: 'bg-rose-500', trend: '-10%', trendCol: 'text-rose-500' },
            { label: 'Participation', value: stats?.totalFeedbacks || 0, sub: 'Total Responses', icon: <Users size={24} />, color: 'bg-[#4F46E5]', trend: '+18', trendCol: 'text-emerald-500' },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col justify-between transition-all hover:translate-y-[-4px] group">
              <div className="flex items-center justify-between mb-8">
                <div className={`${stat.color} w-14 h-14 rounded-2xl text-white shadow-lg flex items-center justify-center transition-all group-hover:scale-110`}>
                  {stat.icon}
                </div>
                <div className={`text-[10px] font-black ${stat.trendCol} bg-slate-50 px-2 py-1 rounded-lg border border-slate-100`}>
                   {stat.trend}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">{stat.label}</p>
                <div className="flex items-baseline space-x-2">
                  <p className="text-3xl font-black text-[#24296B] tracking-tight">{stat.value}</p>
                  {stat.sub && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.sub}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Chart Section */}
          <section className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-black text-[#24296B] uppercase tracking-tight">Multi-Criteria Performance</h2>
                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Breakdown per course</p>
              </div>
            </div>
            
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
                  <YAxis domain={[0, 5]} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: 'none', 
                      backgroundColor: '#fff',
                      boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' 
                    }}
                  />
                  <Bar dataKey="teaching" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Teaching" />
                  <Bar dataKey="content" fill="#818cf8" radius={[4, 4, 0, 0]} name="Content" />
                  <Bar dataKey="interaction" fill="#c7d2fe" radius={[4, 4, 0, 0]} name="Interaction" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Recent Feedback List */}
          <section className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-black text-[#24296B] uppercase tracking-tight">Recent Feedback</h2>
                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Latest submissions from students</p>
              </div>
            </div>
            
            <div className="flex-1 space-y-4 overflow-y-auto pr-2">
              {recentFeedbacks.length > 0 ? (
                recentFeedbacks.map((f) => (
                  <div key={f.id} className="flex space-x-4 p-4 rounded-2xl bg-neutral-50 border border-slate-100 transition-all hover:bg-white hover:border-indigo-600/30 hover:shadow-lg shadow-indigo-600/5">
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center font-black text-xl shadow-sm transition-all group-hover:bg-indigo-600 group-hover:text-white">
                      <Users size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-black text-[#24296B] truncate">
                          Anonymous Student
                        </p>
                        <div className="flex items-center bg-white px-2 py-1 rounded-lg border border-slate-100 shadow-sm">
                          <Star className="text-amber-400 fill-amber-400 mr-1" size={14} />
                          <span className="text-xs font-black text-[#24296B]">
                            {Number(f.overallRating || 0).toFixed(1)}
                          </span>
                        </div>
                      </div>
                      <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">{f.course?.title}</p>
                      <p className="text-sm text-slate-500 line-clamp-1 italic font-medium leading-relaxed">"{f.comment}"</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-300 space-y-4">
                  <Clock size={48} />
                  <p className="font-bold italic uppercase tracking-widest text-xs">Waiting for responses...</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
