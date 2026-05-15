import { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  CheckCircle2, 
  TrendingUp, 
  BookOpen, 
  AlertCircle,
  GraduationCap,
  Briefcase,
  ChevronRight,
  Loader2,
  LogOut,
  FileText,
  User as UserIcon
} from 'lucide-react';
import type { AnalysisData } from './services/api';
import AuthModal from './components/AuthModal';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AnalysisData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [userProfile, setUserProfile] = useState<{name: string, email: string} | null>(null);
  const [history, setHistory] = useState<AnalysisData[]>([]);
  const [isRisingBrainConnected, setIsRisingBrainConnected] = useState(false);
  const [rbCourses, setRbCourses] = useState<any[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'learning' | 'career' | 'profile' | 'labs'>('dashboard');

  useEffect(() => {
    if (isAuthenticated) {
      fetchInitialData();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isRisingBrainConnected) {
      import('./services/api').then(m => m.getRisingBrainCourses()).then(setRbCourses);
    }
  }, [isRisingBrainConnected]);

  const fetchInitialData = async () => {
    try {
      const [profile, hist] = await Promise.all([
        import('./services/api').then(m => m.getUserProfile()),
        import('./services/api').then(m => m.getHistory())
      ]);
      setUserProfile(profile);
      setHistory(hist);
      // If no data currently shown, show the latest from history
      if (!data && hist.length > 0) {
        setData(hist[0]);
      }
    } catch (err) {
      console.error("Failed to fetch user data:", err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const result = await import('./services/api').then(m => m.uploadResume(file));
      setData(result);
      // Refresh history
      import('./services/api').then(m => m.getHistory()).then(setHistory);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setData(null);
    setFile(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-100 flex-shrink-0 flex flex-col sticky top-0 h-screen hidden lg:flex">
        <div className="p-8 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">Skill Edge</h1>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button 
            className={`w-full sidebar-link ${currentTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentTab('dashboard')}
          >
            <TrendingUp className="w-5 h-5" /> Dashboard
          </button>
          <button 
            className={`w-full sidebar-link ${currentTab === 'learning' ? 'active' : ''}`}
            onClick={() => setCurrentTab('learning')}
          >
            <BookOpen className="w-5 h-5" /> My Learning
          </button>
          <button 
            className={`w-full sidebar-link ${currentTab === 'career' ? 'active' : ''}`}
            onClick={() => setCurrentTab('career')}
          >
            <Briefcase className="w-5 h-5" /> Career Zone
          </button>
          <button 
            className={`w-full sidebar-link ${currentTab === 'labs' ? 'active' : ''}`}
            onClick={() => setCurrentTab('labs')}
          >
             <CheckCircle2 className="w-5 h-5" /> Skill Labs
          </button>
          <button 
            className={`w-full sidebar-link ${currentTab === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentTab('profile')}
          >
            <UserIcon className="w-5 h-5" /> Profile
          </button>
        </nav>

        <div className="p-4 border-t border-slate-50">
          <div className="bg-indigo-50 p-4 rounded-2xl">
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">Weekly Goal</p>
            <div className="w-full bg-indigo-200 h-2 rounded-full mb-2">
              <div className="bg-indigo-600 h-2 rounded-full w-1/4" />
            </div>
            <p className="text-[10px] text-indigo-400">2/8 topics completed this week</p>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex-1 lg:hidden">
              <div className="flex items-center gap-2">
                <div className="bg-indigo-600 p-2 rounded-xl">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-black tracking-tight text-slate-900">Skill Edge</h1>
              </div>
            </div>
            
            <div className="flex-1 hidden lg:block">
              <p className="text-slate-400 text-sm font-medium">Your Future-Ready Path Awaits</p>
            </div>

            <div className="flex items-center gap-6">
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <div className="bg-indigo-50 p-2 rounded-full">
                    <UserIcon className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-bold text-slate-900 leading-none">MSR User</p>
                    <p className="text-[10px] text-slate-400 font-medium">Premium Member</p>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="ml-2 p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setShowAuthModal(true)}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-full text-sm font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
          {/* Conditional Sub-Views */}
          {currentTab === 'dashboard' && (
            <>
              {!loading && !data && (
                /* Upload Hero Section */
                <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-700">
                  <div className="text-center max-w-2xl mb-12">
                    <h2 className="text-5xl font-black text-slate-900 mb-6 tracking-tight leading-tight">
                      Accelerate Your Career with <span className="text-indigo-600 underline decoration-indigo-200 underline-offset-8">AI Intelligence</span>
                    </h2>
                    <p className="text-lg text-slate-500 font-medium">
                      We analyze your resume to predict career growth and recommend the exact skills you need to reach the next level.
                    </p>
                  </div>

                  <div 
                    className={`w-full max-w-xl p-16 border-2 border-dashed rounded-[2rem] transition-all flex flex-col items-center justify-center bg-white shadow-2xl shadow-indigo-100/50 ${
                      file ? 'border-indigo-400 bg-indigo-50/20' : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="bg-indigo-100 p-6 rounded-3xl mb-8">
                      <Upload className="w-10 h-10 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">
                      {file ? file.name : 'Drop your resume here'}
                    </h3>
                    <p className="text-sm text-slate-400 mb-10 text-center">Supporting PDF and DOCX formats up to 5MB</p>
                    
                    <input 
                      type="file" 
                      className="hidden" 
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept=".pdf,.docx"
                    />

                    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="px-8 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold hover:bg-slate-100 transition-colors text-slate-700"
                      >
                        Select File
                      </button>
                      <button 
                        onClick={handleUpload}
                        disabled={!file || loading}
                        className={`px-10 py-4 rounded-2xl font-black text-white transition-all transform active:scale-95 flex items-center justify-center gap-3 overflow-hidden group ${
                          !file || loading ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-200'
                        }`}
                      >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <TrendingUp className="w-5 h-5 group-hover:translate-y-[-2px] group-hover:translate-x-[2px] transition-transform" />}
                        {loading ? 'Analyzing...' : 'Generate Insights'}
                      </button>
                    </div>
                    {error && <div className="mt-8 flex items-center gap-3 text-rose-600 bg-rose-50 px-6 py-4 rounded-2xl text-sm border border-rose-100">
                      <AlertCircle className="w-5 h-5" /> {error}
                    </div>}
                  </div>
                </div>
              )}

              {data && (
                <div className="space-y-10 animate-in slide-in-from-bottom-8 duration-700">
                  {/* Top Hero: Your Recommended Path */}
                  <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col md:flex-row gap-10 items-center overflow-hidden">
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase tracking-widest rounded-full">Recommended for you</span>
                      </div>
                      <h2 className="text-3xl font-black text-slate-900 mb-2">
                        {data.career_predictions[0]?.role || "Your Next Career Step"}
                      </h2>
                      <p className="text-slate-500 font-medium mb-8 leading-relaxed max-w-xl">
                        Based on your current skill set, we recommend focusing on becoming a <span className="text-indigo-600 underline underline-offset-4 font-bold">{data.career_predictions[0]?.role}</span>. You're already {data.career_predictions[0]?.score}% of the way there!
                      </p>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-sm font-black uppercase tracking-wider text-slate-400">
                          <span>Match Progress</span>
                          <span className="text-indigo-600">{data.career_predictions[0]?.score}% Complete</span>
                        </div>
                        <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden">
                          <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 h-full rounded-full transition-all duration-1000" style={{ width: `${data.career_predictions[0]?.score}%` }} />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-4 mt-10">
                        <button className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2">
                          <TrendingUp className="w-5 h-5" /> Start Learning Now
                        </button>
                        <button className="px-8 py-4 border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all">
                          View Full Roadmap
                        </button>
                      </div>
                    </div>
                    
                    <div className="w-full md:w-80 flex flex-col items-center justify-center p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
                        <div className="relative mb-4">
                          <svg className="w-40 h-40 transform -rotate-90">
                            <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-200" />
                            <circle 
                              cx="80" cy="80" r="70" 
                              stroke="currentColor" strokeWidth="12" fill="transparent" 
                              strokeDasharray={440} 
                              strokeDashoffset={440 - (440 * data.scoring.total_score) / 100} 
                              className="text-indigo-600 transition-all duration-1000 ease-out" 
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-black text-slate-900">{data.scoring.total_score}%</span>
                            <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400">ATS Score</span>
                          </div>
                        </div>
                        <p className="text-xs text-center text-slate-500 font-medium">Your resume is performing better than <span className="text-indigo-600 font-bold">78%</span> of applicants in this category.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Skill Snapshot */}
                    <div className="lg:col-span-2 bg-white rounded-[2rem] p-10 border border-slate-100 shadow-xl shadow-slate-100/30 text-left">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                          <CheckCircle2 className="text-indigo-600" /> Skill Snapshot
                        </h3>
                        <button className="text-sm font-bold text-indigo-600 hover:underline">Manage Skills</button>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-8">
                        {Object.entries(data.extracted_skills).map(([category, skills]) => (
                          skills.length > 0 && (
                            <div key={category} className="space-y-3">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-black text-slate-800 uppercase tracking-widest">{category}</span>
                                <span className="text-slate-400 font-bold">{skills.length} skills identified</span>
                              </div>
                              <div className="flex flex-wrap gap-2 mb-3">
                                {skills.slice(0, 5).map(skill => (
                                  <span key={skill} className="px-3 py-1.5 bg-slate-50 text-slate-600 text-xs font-bold rounded-xl border border-slate-100">
                                    {skill}
                                  </span>
                                ))}
                                {skills.length > 5 && <span className="text-xs text-slate-400 font-bold self-center">+{skills.length - 5} more</span>}
                              </div>
                              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${Math.floor(Math.random() * 40) + 60}%` }} />
                              </div>
                            </div>
                          )
                        ))}
                      </div>
                    </div>

                    {/* Success Tips Card */}
                    <div className="bg-indigo-600 rounded-[2rem] p-10 text-white shadow-xl shadow-indigo-200 overflow-hidden relative group text-left">
                      <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
                        <TrendingUp className="w-40 h-40" />
                      </div>
                      <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
                        <AlertCircle /> Success Tips
                      </h3>
                      <div className="space-y-6">
                        {data.scoring.suggestions.slice(0, 4).map((tip, i) => (
                          <div key={i} className="flex gap-4">
                            <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold flex-shrink-0">{i+1}</span>
                            <p className="text-sm font-medium leading-relaxed text-indigo-50">{tip}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {currentTab === 'learning' && (
            <div className="max-w-6xl mx-auto space-y-12 animate-in slide-in-from-bottom-10 duration-700 text-left">
              {!isRisingBrainConnected ? (
                <div className="bg-gradient-to-r from-indigo-600 to-violet-700 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-indigo-200">
                  <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="max-w-xl">
                      <h2 className="text-3xl font-black mb-4">Connect Rising Brain Account</h2>
                      <p className="text-indigo-100 font-medium mb-8 leading-relaxed">
                        Master Data Structures, Algorithms, and Core Engineering with Rising Brain. Connect your account to track your progress and resume your learning directly here.
                      </p>
                      <button 
                        onClick={() => {
                          const id = prompt("Enter your Rising Brain ID/Email:");
                          if(id) {
                            setIsRisingBrainConnected(true);
                            alert("Successfully connected to Rising Brain!");
                          }
                        }}
                        className="px-8 py-4 bg-white text-indigo-600 rounded-2xl font-black hover:bg-opacity-90 transition-all shadow-xl shadow-indigo-900/20 active:scale-95 flex items-center gap-3"
                      >
                        <GraduationCap className="w-5 h-5" />
                        Link Rising Brain Account
                      </button>
                    </div>
                    <div className="hidden lg:block">
                      <div className="w-48 h-48 bg-white/10 rounded-full blur-3xl absolute -top-10 -right-10 animate-pulse"></div>
                      <div className="w-64 h-64 bg-indigo-400/20 rounded-full backdrop-blur-sm border border-white/20 flex items-center justify-center p-8">
                         <div className="w-full h-full bg-white rounded-3xl flex items-center justify-center shadow-lg">
                            <span className="text-4xl font-black bg-gradient-to-br from-indigo-600 to-violet-700 bg-clip-text text-transparent">RB</span>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-100/30">
                      <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
                        <TrendingUp className="text-indigo-600" /> Active Progress: Rising Brain
                      </h3>
                      <div className="space-y-6">
                        {rbCourses.length > 0 ? rbCourses.map((course, idx) => (
                          <div key={idx} className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-slate-800">{course.title}</span>
                              <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{course.progress}% Completed</span>
                            </div>
                            <div className="h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                              <div className="h-full bg-indigo-600 rounded-full transition-all duration-1000" style={{ width: `${course.progress}%` }}></div>
                            </div>
                          </div>
                        )) : (
                          <p className="text-sm text-slate-400 font-medium">Fetching active courses...</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 flex flex-col justify-center text-center">
                     <p className="text-indigo-100 font-bold mb-2 uppercase tracking-widest text-[10px]">Your Level</p>
                     <h4 className="text-5xl font-black mb-4">Elite</h4>
                     <p className="text-sm text-indigo-100 leading-relaxed">You're in the top 5% of Rising Brain learners this month. Keep it up!</p>
                  </div>
                </div>
              )}

              <div className="space-y-8 text-left">
                <h3 className="text-2xl font-black text-slate-900 border-l-4 border-indigo-600 pl-4">Recommended Courses</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {(data?.course_recommendations || []).map((rec, idx) => (
                    rec.courses.map((course, cIdx) => (
                      <div key={`${idx}-${cIdx}`} className="group bg-white rounded-[2rem] p-8 border border-slate-100 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 relative overflow-hidden flex flex-col justify-between">
                        {course.platform === 'Rising Brain' && (
                          <div className="absolute top-0 right-0 px-6 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-bl-2xl">
                            Featured Provider
                          </div>
                        )}
                        <div>
                          <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-50 transition-colors">
                            {course.platform === 'Rising Brain' ? <GraduationCap className="text-indigo-600" /> : <BookOpen className="text-slate-400 group-hover:text-indigo-600" />}
                          </div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-2">{rec.skill}</p>
                          <h4 className="text-xl font-black text-slate-900 mb-4 leading-tight group-hover:text-indigo-600 transition-colors">{course.title}</h4>
                          <div className="flex items-center gap-2 mb-8">
                            <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-black rounded-lg uppercase tracking-wider">{course.platform}</span>
                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black rounded-lg uppercase tracking-wider">Free Access</span>
                          </div>
                        </div>
                        <a 
                          href={course.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-center group-hover:bg-indigo-600 transition-all flex items-center justify-center gap-2"
                        >
                          Enroll Now <ChevronRight className="w-5 h-5" />
                        </a>
                      </div>
                    ))
                  ))}
                  {(!data || (data.course_recommendations.length === 0)) && (
                    <div className="lg:col-span-3 py-20 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                      <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <Upload className="text-slate-300 w-8 h-8" />
                      </div>
                      <h4 className="text-xl font-black text-slate-900 mb-2">No Active Courses</h4>
                      <p className="text-slate-400 font-medium max-w-sm mx-auto">Upload your resume on the dashboard to receive personalized course recommendations.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentTab === 'career' && (
            <div className="space-y-10 animate-in fade-in duration-500 text-left">
              <div className="bg-slate-900 rounded-[3rem] p-12 relative overflow-hidden text-white flex flex-col md:flex-row items-center gap-12">
                 <div className="flex-1 z-10">
                    <span className="px-4 py-1 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 inline-block">Career Insights</span>
                    <h2 className="text-4xl font-black mb-6">Master Your Next Move</h2>
                    <p className="text-slate-400 font-medium mb-10 max-w-xl">We compare your profile with thousands of job descriptions to give you real-time matching scores and salary insights for the top tech roles.</p>
                    <div className="flex flex-wrap gap-4">
                       <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-4">
                          <TrendingUp className="text-emerald-400" />
                          <div>
                             <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Market Growth</p>
                             <p className="text-xl font-black">+18.5% YoY</p>
                          </div>
                       </div>
                       <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-4">
                          <Briefcase className="text-indigo-400" />
                          <div>
                             <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Open Positions</p>
                             <p className="text-xl font-black">1,240+ Active</p>
                          </div>
                       </div>
                    </div>
                 </div>
                 <div className="w-full md:w-1/3 z-10">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] shadow-2xl">
                       <h3 className="font-black mb-6 flex items-center gap-2">
                          High Match Roles
                       </h3>
                       <div className="space-y-4">
                          {data?.career_predictions.map((p, i) => (
                             <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:border-indigo-500 transition-colors">
                                <span className="text-sm font-bold truncate pr-4">{p.role}</span>
                                <span className="text-indigo-400 font-black">{p.score}%</span>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>
                 {/* Decorative blobs */}
                 <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600 rounded-full blur-[120px] opacity-20 -translate-y-1/2 translate-x-1/2" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                 <div className="bg-white rounded-[2rem] p-10 border border-slate-100 shadow-xl shadow-slate-100/30">
                    <h3 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                       <CheckCircle2 className="text-indigo-600" /> Interview Readiness
                    </h3>
                    <div className="space-y-6">
                       {[
                         { title: "Technical Foundation", status: "Strong", score: 85 },
                         { title: "Project Presence", status: "Developing", score: 62 },
                         { title: "Soft Skills Context", status: "Strong", score: 78 },
                         { title: "Tooling Proficiency", status: "Expert", score: 92 }
                       ].map((item, i) => (
                          <div key={i} className="space-y-3">
                             <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-800">{item.title}</span>
                                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                                   item.status === 'Strong' ? 'bg-emerald-100 text-emerald-700' : 
                                   item.status === 'Expert' ? 'bg-indigo-100 text-indigo-700' : 'bg-orange-100 text-orange-700'
                                }`}>{item.status}</span>
                             </div>
                             <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${item.status === 'Developing' ? 'bg-orange-400' : 'bg-indigo-600'}`} style={{ width: `${item.score}%` }} />
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>

                 <div className="bg-white rounded-[2rem] p-10 border border-slate-100 shadow-xl shadow-slate-100/30 flex flex-col">
                    <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
                       Salary Insights
                    </h3>
                    <p className="text-sm text-slate-500 font-medium mb-8">Estimated market value based on your current skill set and matched roles.</p>
                    <div className="flex-1 flex flex-col justify-center">
                       <div className="text-center mb-8">
                          <span className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Estimated Package</span>
                          <h2 className="text-5xl font-black text-slate-900 mt-2">$85k - $120k</h2>
                          <p className="text-indigo-600 font-bold mt-2 text-sm italic">Top 15% for Junior-Mid levels</p>
                       </div>
                       <div className="relative h-24 flex items-end justify-between px-4 pb-2 border-b border-slate-100">
                          {[30, 45, 60, 85, 95, 80, 50, 40].map((h, i) => (
                             <div key={i} className="w-6 bg-slate-100 rounded-t-lg transition-all hover:bg-indigo-200" style={{ height: `${h}%` }} />
                          ))}
                          <div className="absolute top-0 left-[62%] h-full w-0.5 bg-indigo-600/30 border-l border-dashed border-indigo-600" />
                          <div className="absolute -top-6 left-[62%] -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-black px-2 py-1 rounded">YOUR PROFILE</div>
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {currentTab === 'profile' && (
            <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500 text-left">
              <div className="bg-white rounded-[2.5rem] p-12 border border-slate-100 shadow-xl shadow-slate-100/30 flex flex-col md:flex-row items-center gap-10">
                 <div className="w-32 h-32 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-indigo-200 uppercase">
                    {userProfile?.name?.slice(0, 2) || 'MU'}
                 </div>
                 <div className="flex-1 text-center md:text-left">
                    <h2 className="text-3xl font-black text-slate-900 mb-2">{userProfile?.name || 'MSR User'}</h2>
                    <p className="text-slate-500 font-medium mb-6">{userProfile?.email || 'Loading...'}</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                       <span className="px-4 py-1 bg-indigo-50 text-indigo-600 text-xs font-black rounded-lg border border-indigo-100">Premium Account</span>
                       <span className="px-4 py-1 bg-slate-50 text-slate-500 text-xs font-black rounded-lg border border-slate-100">Member since 2026</span>
                    </div>
                 </div>
                 <button className="px-8 py-3 border-2 border-indigo-600 text-indigo-600 rounded-2xl font-black hover:bg-indigo-600 hover:text-white transition-all active:scale-95">
                    Edit Profile
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="bg-white rounded-3xl p-10 border border-slate-100 shadow-xl shadow-slate-100/30">
                    <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center justify-between">
                       <span className="flex items-center gap-3"><FileText className="text-indigo-600" /> Resume History</span>
                       {history.length > 0 && (
                         <button 
                           onClick={async () => {
                             if(confirm("Clear all history?")) {
                               for(const res of history) {
                                  await import('./services/api').then(m => m.deleteResume(res.id!));
                               }
                               setHistory([]);
                               setData(null);
                             }
                           }}
                           className="text-xs text-rose-500 font-bold hover:underline"
                         >
                           Clear All
                         </button>
                       )}
                    </h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                       {history.length > 0 ? history.map((doc, i) => (
                          <div key={doc.id || i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-500 transition-colors group relative cursor-pointer" onClick={() => { setData(doc); setCurrentTab('dashboard'); }}>
                             <div className="flex items-center gap-4">
                                <div className="p-2 bg-white rounded-xl shadow-sm group-hover:bg-indigo-50">
                                   <FileText className="w-5 h-5 text-slate-400 group-hover:text-indigo-600" />
                                </div>
                                <div>
                                   <p className="text-sm font-black text-slate-800 truncate max-w-[150px]">{doc.filename}</p>
                                   <p className="text-[10px] text-slate-400 font-bold">{doc.timestamp ? new Date(doc.timestamp).toLocaleDateString() : 'Recent'}</p>
                                </div>
                             </div>
                             <div className="flex items-center gap-3">
                                <span className="text-sm font-black text-indigo-600">{doc.scoring.total_score}%</span>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if(confirm("Delete this analysis?")) {
                                      import('./services/api').then(m => m.deleteResume(doc.id!));
                                      setHistory(history.filter(h => h.id !== doc.id));
                                      if (data?.id === doc.id) setData(null);
                                    }
                                  }}
                                  className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-rose-100 text-rose-500 rounded-lg transition-all"
                                >
                                  <AlertCircle className="w-4 h-4" />
                                </button>
                             </div>
                          </div>
                       )) : (
                         <div className="py-10 text-center">
                            <p className="text-sm text-slate-400 font-medium">No resume history found.</p>
                         </div>
                       )}
                    </div>
                 </div>

                 <div className="bg-white rounded-3xl p-10 border border-slate-100 shadow-xl shadow-slate-100/30">
                    <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                       <CheckCircle2 className="text-indigo-600" /> Account Security
                    </h3>
                    <div className="space-y-6">
                       <div className="flex items-center justify-between">
                          <div>
                             <p className="text-sm font-bold text-slate-800">Email Verification</p>
                             <p className="text-xs text-slate-400">Your email is verified</p>
                          </div>
                          <CheckCircle2 className="text-emerald-500 w-5 h-5" />
                       </div>
                       <hr className="border-slate-50" />
                       <div className="flex items-center justify-between">
                          <div>
                             <p className="text-sm font-bold text-slate-800">Password Management</p>
                             <p className="text-xs text-slate-400">Update your security credentials</p>
                          </div>
                          <button 
                            onClick={async () => {
                              const oldPass = prompt("Enter old password:");
                              if(!oldPass) return;
                              const newPass = prompt("Enter new password:");
                              if(!newPass) return;
                              try {
                                await import('./services/api').then(m => m.updatePassword({old_password: oldPass, new_password: newPass}));
                                alert("Password updated successfully!");
                              } catch (err: any) {
                                alert(err.response?.data?.detail || "Failed to update password");
                              }
                            }}
                            className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-black text-xs hover:bg-indigo-600 hover:text-white transition-all"
                          >
                            Update Password
                          </button>
                       </div>
                       <hr className="border-slate-50" />
                       <div className="flex items-center justify-between">
                          <div>
                             <p className="text-sm font-bold text-slate-800">Account Type</p>
                             <p className="text-xs text-slate-400">Premium Subscription Active</p>
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">Active</span>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="bg-rose-50 rounded-3xl p-8 border border-rose-100 flex items-center justify-between">
                 <div>
                    <h4 className="font-black text-rose-900">Danger Zone</h4>
                    <p className="text-sm text-rose-600 font-medium">Permanently delete your account and all resume data.</p>
                 </div>
                 <button className="px-6 py-3 bg-rose-600 text-white rounded-xl font-black hover:bg-rose-700 transition-all active:scale-95 shadow-lg shadow-rose-200">
                    Delete Account
                 </button>
              </div>
            </div>
          )}

          {currentTab === 'labs' && (
            <div className="space-y-10 animate-in fade-in duration-500 text-center py-20">
               <div className="max-w-xl mx-auto">
                  <div className="w-24 h-24 bg-indigo-100 rounded-[2rem] flex items-center justify-center text-indigo-600 mx-auto mb-8 animate-bounce">
                     <CheckCircle2 className="w-12 h-12" />
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 mb-6">Skill Labs is Coming Soon</h2>
                  <p className="text-lg text-slate-500 font-medium">We're building interactive practice environments and coding challenges tailord to your resume analysis. Get ready to sharpen your skills in real-time.</p>
                  <div className="mt-12 flex justify-center gap-4">
                     <button className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 transition-all">Notify Me</button>
                     <button className="px-10 py-4 border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all">Back to Dashboard</button>
                  </div>
               </div>
            </div>
          )}
        </main>

        <footer className="text-center py-12 border-t border-slate-100 bg-white">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">© 2026 MSR Skill Edge • Scaling the Future of EdTech with AI Intelligence</p>
        </footer>
      </div>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)}
        onSuccess={(_token) => {
          setIsAuthenticated(true);
          setShowAuthModal(false);
        }}
      />
    </div>
  );
}

export default App;
