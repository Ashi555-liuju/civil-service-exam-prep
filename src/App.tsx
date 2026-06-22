import { useState, useEffect } from 'react';
import CurrentPoliticsQuizzer from './components/CurrentPoliticsQuizzer';
import EssayGoldSentences from './components/EssayGoldSentences';
import JobIntelligence from './components/JobIntelligence';
import AdmissionPredictor from './components/AdmissionPredictor';
import SuccessTimeline from './components/SuccessTimeline';
import DailyPrepTasklist from './components/DailyPrepTasklist';
import { 
  BookOpen, Compass, Sparkles, Filter, Code, Award, CheckCircle2, ListTodo, TrendingUp, HelpCircle, GraduationCap, Users
} from 'lucide-react';

export default function App() {
  // activeTab 是整个前端的模块路由状态，点击顶部导航后切换六个业务模块。
  const [activeTab, setActiveTab] = useState<'politics' | 'sentences' | 'jobs' | 'predictor' | 'timeline' | 'tasklist'>('politics');
  // wrongCount 用于在顶部显示当前本地错题数量，数据来自时政模块的 localStorage。
  const [wrongCount, setWrongCount] = useState(0);

  // 当用户切换模块或窗口重新获得焦点时，读取错题本数量，刷新顶部统计。
  useEffect(() => {
    const updateStats = () => {
      // 时政专题研学模块把错题保存到 civil_wrong_records。
      const data = localStorage.getItem('civil_wrong_records');
      if (data) {
        try {
          const parsed = JSON.parse(data);
          setWrongCount(parsed.length);
        } catch (e) {
          setWrongCount(0);
        }
      } else {
        setWrongCount(0);
      }
    };

    // 首次进入页面先统计一次，之后监听 focus，便于从其他页面回来时同步。
    updateStats();
    window.addEventListener('focus', updateStats);
    return () => window.removeEventListener('focus', updateStats);
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-stone-100 text-stone-903 flex flex-col font-sans select-none antialiased">
      
      {/* 1. Upper Premium Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo brand */}
          <div className="flex items-center gap-2.5 text-left">
            <div className="bg-stone-900 text-white p-2 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="font-sans font-extrabold text-stone-900 text-base tracking-tight block">一站式公考通关辅助系统 (6大经典模块)</span>
              <span className="text-[10px] text-stone-400 font-mono font-medium block">Civil Service Exam Intelligent Prep Platform v2.1.0</span>
            </div>
          </div>

          {/* Quick Info Indicator */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex flex-col items-end text-right border-l border-stone-200 pl-3">
              <span className="text-[10px] text-stone-400 font-medium">我的待纠错时政</span>
              <span className="text-xs font-mono font-bold text-stone-850">{wrongCount} 道需温习</span>
            </div>
          </div>

        </div>
      </header>

      {/* 2. 六大模块导航栏：每个按钮只负责切换 activeTab，不直接处理业务数据 */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            
            {/* Tab 1: politics */}
            <button
              id="tab-politics"
              onClick={() => setActiveTab('politics')}
              className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all duration-200 ${
                activeTab === 'politics'
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                  : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                <BookOpen className="w-4 h-4" />
                <span>时政专题研学</span>
              </div>
              <span className={`text-[10px] font-sans block ${activeTab === 'politics' ? 'text-emerald-100' : 'text-stone-400'}`}>
                最新焦点与高频考题
              </span>
            </button>

            {/* Tab 2: sentences */}
            <button
              id="tab-sentences"
              onClick={() => setActiveTab('sentences')}
              className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all duration-200 ${
                activeTab === 'sentences'
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                  : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                <Award className="w-4 h-4" />
                <span>申论政策金句</span>
              </div>
              <span className={`text-[10px] font-sans block ${activeTab === 'sentences' ? 'text-emerald-100' : 'text-stone-400'}`}>
                高分逻辑与亮眼句式
              </span>
            </button>

            {/* Tab 3: jobs */}
            <button
              id="tab-jobs"
              onClick={() => setActiveTab('jobs')}
              className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all duration-200 ${
                activeTab === 'jobs'
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                  : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                <Compass className="w-4 h-4" />
                <span>招考竞争情报</span>
              </div>
              <span className={`text-[10px] font-sans block ${activeTab === 'jobs' ? 'text-emerald-100' : 'text-stone-400'}`}>
                条件匹配与往年数据
              </span>
            </button>

            {/* Tab 4: predictor */}
            <button
              id="tab-predictor"
              onClick={() => setActiveTab('predictor')}
              className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all duration-200 ${
                activeTab === 'predictor'
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                  : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                <TrendingUp className="w-4 h-4" />
                <span>名次进面预测</span>
              </div>
              <span className={`text-[10px] font-sans block ${activeTab === 'predictor' ? 'text-emerald-100' : 'text-stone-400'}`}>
                成绩精算与面线概率
              </span>
            </button>

            {/* Tab 5: timeline */}
            <button
              id="tab-timeline"
              onClick={() => setActiveTab('timeline')}
              className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all duration-200 ${
                activeTab === 'timeline'
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                  : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                <HelpCircle className="w-4 h-4" />
                <span>备考金牌避坑</span>
              </div>
              <span className={`text-[10px] font-sans block ${activeTab === 'timeline' ? 'text-emerald-100' : 'text-stone-400'}`}>
                上岸大牛红黑指南书
              </span>
            </button>

            {/* Tab 6: tasklist */}
            <button
              id="tab-tasklist"
              onClick={() => setActiveTab('tasklist')}
              className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all duration-200 ${
                activeTab === 'tasklist'
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                  : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                <ListTodo className="w-4 h-4" />
                <span>自律每日打卡</span>
              </div>
              <span className={`text-[10px] font-sans block ${activeTab === 'tasklist' ? 'text-emerald-100' : 'text-stone-400'}`}>
                复习计划与沉浸倒数
              </span>
            </button>

          </div>
        </div>
      </div>

      {/* 3. 主工作区：根据 activeTab 条件渲染对应模块，实现单页应用式切换 */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {activeTab === 'politics' && <CurrentPoliticsQuizzer />}
        {activeTab === 'sentences' && <EssayGoldSentences />}
        {activeTab === 'jobs' && <JobIntelligence />}
        {activeTab === 'predictor' && <AdmissionPredictor />}
        {activeTab === 'timeline' && <SuccessTimeline />}
        {activeTab === 'tasklist' && <DailyPrepTasklist />}
      </main>

      {/* 4. Elegant Minimal Footer */}
      <footer className="bg-white border-t border-stone-200 mt-12 py-5 text-center text-xs text-stone-400 space-y-1">
        <p>© 2026 公考信息智能化通关系统. 纯粹实干设计，六个子模块，无瑕承接，完美联动安全本地存储与云端数据。</p>
        <p className="font-mono text-[9px] text-stone-350">Supported by Express persistent JSON DB & React standard state synchronization.</p>
      </footer>

    </div>
  );
}
