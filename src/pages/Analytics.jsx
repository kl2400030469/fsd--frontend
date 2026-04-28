import React, { useEffect, useState } from 'react';
import Sidebar from '../components/layout/Sidebar';
import { 
  Users, 
  Star, 
  TrendingUp, 
  Award, 
  Download, 
  Calendar, 
  Filter, 
  ChevronRight,
  UserCheck,
  BookOpen,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCcw
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { feedbackService } from '../services/feedbackService';

const Analytics = () => {
  const [stats, setStats] = useState({
    totalFeedbacks: 0,
    avgRating: 0,
    recommendRate: 0,
    flaggedCount: 0,
    courseData: [],
    instructorData: [],
    recentFeedbacks: [],
    topInstructor: '--'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const allFeedbacks = await feedbackService.getAllFeedbacks();
      
      const total = allFeedbacks.length;
      const avg = total > 0 ? (allFeedbacks.reduce((acc, f) => acc + f.overallRating, 0) / total).toFixed(1) : 0;
      const recommend = total > 0 ? Math.round((allFeedbacks.filter(f => f.recommendCourse).length / total) * 100) : 0;
      
      // Sort for recent data
      const recent = [...allFeedbacks]
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5);

      // Group by course
      const courseMap = {};
      const instructorMap = {};

      allFeedbacks.forEach(f => {
        // Course Stats
        const courseTitle = f.course?.title || 'Unknown Course';
        if (!courseMap[courseTitle]) courseMap[courseTitle] = { name: courseTitle, rating: 0, count: 0 };
        courseMap[courseTitle].rating += f.overallRating;
        courseMap[courseTitle].count += 1;

        // Instructor Stats
        const instName = f.course?.instructorName || 'Unknown Instructor';
        if (!instructorMap[instName]) instructorMap[instName] = { name: instName, rating: 0, feedbacks: 0 };
        instructorMap[instName].rating += f.overallRating;
        instructorMap[instName].feedbacks += 1;
      });

      const courseData = Object.values(courseMap).map(c => ({
        ...c,
        rating: (c.rating / c.count).toFixed(1)
      }));

      const instructorData = Object.values(instructorMap).map(i => ({
        ...i,
        rating: (i.rating / i.feedbacks).toFixed(1)
      })).sort((a, b) => b.rating - a.rating);

      setStats({
        totalFeedbacks: total,
        avgRating: avg,
        recommendRate: recommend,
        flaggedCount: allFeedbacks.filter(f => f.flagIssue).length,
        courseData,
        instructorData,
        recentFeedbacks: recent,
        topInstructor: instructorData[0]?.name || '--'
      });
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    }
  };

  const COLORS = ['#4F46E5', '#6366F1', '#818CF8', '#A5B4FC', '#C7D2FE'];

  const StatCard = ({ title, value, icon, color, trend, trendValue }) => (
    <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-xl shadow-slate-200/50 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-6">
        <div className={`p-4 rounded-2xl ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>
          {icon}
        </div>
        <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${trend === 'up' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
           {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
           <span>{trendValue}%</span>
        </div>
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-4xl font-black text-[#24296B] tracking-tighter">{value}</h3>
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
            <h1 className="text-3xl font-black text-[#24296B] tracking-tight">Feedback Analytics</h1>
            <p className="text-slate-500 font-medium mt-1">In-depth analysis of student ratings and descriptive remarks.</p>
          </div>
          <button className="flex items-center space-x-3 px-8 py-4 bg-[#24296B] text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-600/20 hover:bg-black transition-all active:scale-95">
            <Download size={18} />
            <span>Download CSV</span>
          </button>
        </header>

        <div className="p-8 max-w-[1600px] mx-auto w-full space-y-8">
           {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <StatCard title="Total Feedbacks" value={stats.totalFeedbacks} icon={<Users size={24} />} color="bg-indigo-500" trend="up" trendValue="12" />
              <StatCard title="Avg Rating" value={stats.avgRating || '--'} icon={<Star size={24} />} color="bg-amber-500" trend="up" trendValue="5" />
              <StatCard title="Top Course" value={stats.courseData[0]?.name || '--'} icon={<BookOpen size={24} />} color="bg-purple-500" trend="up" trendValue="3" />
              <StatCard title="Top Instructor" value={stats.topInstructor} icon={<UserCheck size={24} />} color="bg-emerald-500" trend="down" trendValue="2" />
           </div>

           <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              {/* Main Chart */}
              <div className="xl:col-span-7 bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-xl shadow-slate-200/50">
                 <div className="flex items-center justify-between mb-10">
                    <div>
                       <h3 className="text-xl font-black text-[#24296B] uppercase tracking-tight">Ratings by Course</h3>
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Breakdown per course</p>
                    </div>
                    <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-xl">
                       <button className="px-4 py-2 bg-white text-[#24296B] rounded-lg text-[10px] font-black shadow-sm uppercase tracking-widest">Chart</button>
                       <button className="px-4 py-2 text-slate-400 rounded-lg text-[10px] font-black hover:text-slate-800 transition-all uppercase tracking-widest">Table</button>
                    </div>
                 </div>

                 <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={stats.courseData.length > 0 ? stats.courseData : [{name: 'No Data', rating: 0}]}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fontSize: 10, fontWeight: 900, fill: '#64748b'}}
                            dy={10}
                          />
                          <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fontSize: 10, fontWeight: 900, fill: '#64748b'}}
                            domain={[0, 5]}
                            dx={-10}
                          />
                          <Tooltip 
                            cursor={{fill: '#f8fafc'}}
                            contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px'}}
                          />
                          <Bar dataKey="rating" radius={[8, 8, 8, 8]} barSize={40}>
                             {stats.courseData.map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                             ))}
                          </Bar>
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* Ranking List */}
              <div className="xl:col-span-5 bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-xl shadow-slate-200/50 flex flex-col">
                 <div className="flex items-center justify-between mb-10">
                    <div>
                       <h3 className="text-xl font-black text-[#24296B] uppercase tracking-tight">Instructor Performance</h3>
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Global feedback ranking</p>
                    </div>
                    <Filter className="text-slate-400 cursor-pointer hover:text-[#24296B] transition-all" size={20} />
                 </div>

                 <div className="flex-1 space-y-6 overflow-y-auto max-h-[400px] pr-2">
                    {stats.instructorData.length > 0 ? stats.instructorData.map((inst, idx) => (
                       <div key={idx} className="flex items-center justify-between group cursor-pointer hover:bg-slate-50 p-3 -mx-3 rounded-2xl transition-all">
                          <div className="flex items-center space-x-4">
                             <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-black text-slate-400 text-sm italic group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                {idx + 1}
                             </div>
                             <div>
                                <h4 className="text-sm font-black text-[#24296B] group-hover:text-indigo-600 transition-all">{inst.name}</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">{inst.feedbacks} feedbacks</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <div className="flex items-center justify-end space-x-1 mb-1">
                                <Star size={14} className="text-amber-400 fill-amber-400" />
                                <span className="text-sm font-black text-[#24296B]">{inst.rating}</span>
                             </div>
                             <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-600 rounded-full" style={{width: `${(inst.rating / 5) * 100}%`}} />
                             </div>
                          </div>
                       </div>
                    )) : (
                        <div className="flex flex-col items-center justify-center p-10 space-y-4 border-2 border-dashed border-slate-100 rounded-[2rem]">
                            <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-200">
                                <Users size={32} />
                            </div>
                            <p className="text-sm font-black text-slate-300 uppercase tracking-widest italic text-center">No instructor data yet</p>
                        </div>
                    )}
                 </div>

                 <button className="w-full mt-10 py-5 bg-slate-50 text-[10px] font-black text-[#24296B] uppercase tracking-widest rounded-2xl border border-slate-100 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all active:scale-95 flex items-center justify-center space-x-2">
                    <span>View More Rankings</span>
                    <ChevronRight size={14} />
                 </button>
              </div>
           </div>

           {/* Recent Activity */}
           <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
              <div className="p-10 border-b border-slate-100 flex items-center justify-between">
                 <div>
                    <h3 className="text-xl font-black text-[#24296B] uppercase tracking-tight">Recent Submissions</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Latest feedback activity</p>
                 </div>
                 <button 
                  onClick={fetchData}
                  className="p-3 rounded-xl bg-slate-100 text-slate-400 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                 >
                    <RefreshCcw size={18} />
                 </button>
              </div>
              <div className="overflow-x-auto">
                 <table className="w-full">
                    <thead>
                       <tr className="bg-slate-50/50">
                          <th className="px-10 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Course / Student</th>
                          <th className="px-10 py-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Rating</th>
                          <th className="px-10 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Comment Snippet</th>
                          <th className="px-10 py-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                       {stats.recentFeedbacks.length > 0 ? stats.recentFeedbacks.map((f, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/80 transition-all group">
                             <td className="px-10 py-6">
                                <h4 className="text-sm font-black text-[#24296B] group-hover:text-indigo-600 transition-all">{f.course?.title || 'Unknown'}</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">
                                   By {f.anonymous ? 'Anonymous Student' : (f.student?.name || 'Anonymous Student')}
                                </p>
                             </td>
                             <td className="px-10 py-6 text-center">
                                <span className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-widest ${f.overallRating >= 4 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                   {f.overallRating}/5
                                </span>
                             </td>
                             <td className="px-10 py-6">
                                <p className="text-xs font-medium text-slate-600 truncate max-w-[300px]">
                                   {f.comment || 'No comment provided.'}
                                </p>
                             </td>
                             <td className="px-10 py-6 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">
                                {new Date(f.timestamp).toLocaleDateString()}
                             </td>
                          </tr>
                       )) : (
                          <tr>
                             <td colSpan="4" className="px-10 py-20 text-center">
                                <p className="text-sm font-black text-slate-300 uppercase tracking-widest italic">No recent submissions found.</p>
                             </td>
                          </tr>
                       )}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
