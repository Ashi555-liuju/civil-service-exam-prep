import { useState, useEffect } from 'react';
import { MOCK_HOTSPOTS, MOCK_QUIZZES } from '../mockData';
import { Hotspot, QuizQuestion, WrongRecord } from '../types';
import { BookOpen, Sparkles, CheckCircle, XCircle, Trash2, ArrowRight, BookMarked, HelpCircle, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function CurrentPoliticsQuizzer() {
  // activeTab 控制模块内部的三个视图：专题学习、刷题练习、错题本。
  const [activeTab, setActiveTab] = useState<'learn' | 'quiz' | 'wrong-book'>('learn');
  // selectedCategory 用于热点专题分类筛选，例如科技创新、乡村振兴等。
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  // selectedHotspot 保存用户当前点开的时政专题，用于展示详情和启动专项测验。
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  
  // 以下是刷题流程状态：题目列表、当前题号、用户答案、提交状态和正确数。
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [fillBlankAnswer, setFillBlankAnswer] = useState<string>('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // wrongRecords 是错题本数据，持久化到浏览器 localStorage，便于本机复盘。
  const [wrongRecords, setWrongRecords] = useState<WrongRecord[]>([]);

  // 组件加载时读取本地错题本。这里使用 localStorage，是为了让错题复盘响应快、实现轻量。
  useEffect(() => {
    const data = localStorage.getItem('civil_wrong_records');
    if (data) {
      try {
        setWrongRecords(JSON.parse(data));
      } catch (e) {
        setWrongRecords([]);
      }
    }
  }, []);

  // 保存错题本时同时更新 React 状态和 localStorage，保证页面和本地缓存一致。
  const saveWrongRecords = (records: WrongRecord[]) => {
    setWrongRecords(records);
    localStorage.setItem('civil_wrong_records', JSON.stringify(records));
  };

  const categories = ['全部', '科技创新', '乡村振兴', '大政方针', '民生保障'];

  // 按专题分类筛选热点；选择“全部”时直接展示所有热点。
  const filteredHotspots = selectedCategory === '全部' 
    ? MOCK_HOTSPOTS 
    : MOCK_HOTSPOTS.filter(h => h.category === selectedCategory);

  // 根据当前热点启动专项测验；没有传入热点 id 时启动综合练习。
  const startQuizForHotspot = (hotspotId?: string) => {
    let questions = [];
    if (hotspotId) {
      // 只加载与该热点绑定的题目，实现“看完专题立刻刷对应题”的学习闭环。
      questions = MOCK_QUIZZES.filter(q => q.hotspotId === hotspotId);
    }
    // 如果该热点没有专属题目，则回退到完整题库，避免用户进入空白练习页。
    if (questions.length === 0) {
      questions = [...MOCK_QUIZZES];
    }
    
    // 重置刷题进度和答题状态，保证每次进入练习都是新的答题流程。
    setCurrentQuiz(questions);
    setQuizIndex(0);
    setSelectedAnswer('');
    setFillBlankAnswer('');
    setHasSubmitted(false);
    setCorrectCount(0);
    setQuizFinished(false);
    setActiveTab('quiz');
  };

  // 提交答案并即时判分：单选题比较选项，填空题比较去空格后的文本。
  const handleAnswerSubmit = () => {
    // 已提交过或尚未作答时直接返回，避免重复判分。
    if (hasSubmitted || (!selectedAnswer && !fillBlankAnswer)) return;
    
    const question = currentQuiz[quizIndex];
    let correct = false;
    
    if (question.type === 'select-single') {
      // 单选题：用户选择的选项字母必须与标准答案完全一致。
      correct = selectedAnswer === question.correctAnswer;
    } else {
      // 填空题：去掉首尾空格后比较答案，降低输入空格带来的误判。
      correct = fillBlankAnswer.trim() === question.correctAnswer.trim();
    }
    
    setIsCorrect(correct);
    setHasSubmitted(true);
    
    if (correct) {
      setCorrectCount(prev => prev + 1);
    } else {
      // 答错时构造错题记录，保存题干、用户答案、正确答案和时间戳。
      const recordId = `wr-${Date.now()}`;
      const newRecord: WrongRecord = {
        id: recordId,
        questionId: question.id,
        questionText: question.question,
        userAnswer: question.type === 'select-single' ? selectedAnswer : fillBlankAnswer,
        correctAnswer: question.correctAnswer,
        timestamp: Date.now()
      };
      
      // 用 questionId 做去重，同一道题只进入错题本一次，防止重复堆积。
      if (!wrongRecords.some(r => r.questionId === question.id)) {
        saveWrongRecords([newRecord, ...wrongRecords]);
      }
    }
  };

  // 切换到下一题；如果已经是最后一题，则进入练习完成页。
  const handleNextQuestion = () => {
    if (quizIndex + 1 < currentQuiz.length) {
      setQuizIndex(prev => prev + 1);
      setSelectedAnswer('');
      setFillBlankAnswer('');
      setHasSubmitted(false);
    } else {
      setQuizFinished(true);
    }
  };

  // 从错题本删除单条记录，并同步更新 localStorage。
  const deleteWrongRecord = (id: string) => {
    const next = wrongRecords.filter(r => r.id !== id);
    saveWrongRecords(next);
  };

  // 清空错题本前二次确认，避免误删复盘资料。
  const clearWrongBook = () => {
    if (window.confirm('您确定要清空错题本吗？')) {
      saveWrongRecords([]);
    }
  };

  return (
    <div id="politics-quizzer-container" className="grid grid-cols-1 md:grid-cols-4 gap-6">
      
      {/* Category or navigation rail */}
      <div className="md:col-span-1 bg-stone-50 border border-stone-200 rounded-xl p-4 flex flex-col gap-3 h-fit">
        <h3 className="font-sans font-semibold text-stone-800 text-sm tracking-wider uppercase mb-1">导航模块</h3>
        <button 
          id="btn-nav-learn"
          onClick={() => { setActiveTab('learn'); setSelectedHotspot(null); }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition ${
            activeTab === 'learn' 
              ? 'bg-stone-800 text-white font-medium shadow-sm' 
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>时政专题研学</span>
        </button>

        <button 
          id="btn-nav-quiz"
          onClick={() => { if (currentQuiz.length === 0) startQuizForHotspot(); else setActiveTab('quiz'); }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition ${
            activeTab === 'quiz' 
              ? 'bg-stone-800 text-white font-medium shadow-sm' 
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>全真模拟刷题</span>
        </button>

        <button 
          id="btn-nav-wrong"
          onClick={() => setActiveTab('wrong-book')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-left transition ${
            activeTab === 'wrong-book' 
              ? 'bg-stone-800 text-white font-medium shadow-sm' 
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <BookMarked className="w-4 h-4" />
            <span>智能错题本</span>
          </div>
          {wrongRecords.length > 0 && (
            <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
              {wrongRecords.length}
            </span>
          )}
        </button>

        {activeTab === 'learn' && (
          <div className="mt-4 pt-4 border-t border-stone-200">
            <h4 className="font-sans font-semibold text-stone-800 text-xs tracking-wider uppercase mb-2">时政分类</h4>
            <div className="flex flex-col gap-1.5">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1.5 rounded text-xs text-left transition ${
                    selectedCategory === cat 
                      ? 'bg-stone-200 text-stone-950 font-medium' 
                      : 'text-stone-500 hover:text-stone-800 hover:bg-neutral-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main interaction board */}
      <div className="md:col-span-3 bg-white border border-stone-200 rounded-xl p-6 shadow-sm">
        
        {/* TAB 1: 时政研学 */}
        {activeTab === 'learn' && (
          <div>
            {!selectedHotspot ? (
              <div className="space-y-4">
                <div className="border-b border-stone-100 pb-4 mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-sans font-bold text-stone-900 tracking-tight">每日重磅时政提炼</h2>
                    <p className="text-xs text-stone-500 mt-1">智能聚合各大权威官媒高频考点，避开无用琐碎信息</p>
                  </div>
                  <button 
                    onClick={() => startQuizForHotspot()}
                    className="flex items-center gap-1.5 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 rounded-lg transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>一键开启全时政刷题</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {filteredHotspots.map(hs => (
                    <div 
                      key={hs.id} 
                      className="border border-stone-200 rounded-lg p-5 hover:border-stone-400 transition cursor-pointer flex flex-col justify-between"
                      onClick={() => setSelectedHotspot(hs)}
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-stone-100 text-stone-600 rounded">
                            {hs.category}
                          </span>
                          <span className="text-xs text-stone-400 font-mono">{hs.date}</span>
                        </div>
                        <h3 className="font-sans font-semibold text-stone-900 text-base hover:text-stone-800 transition">
                          {hs.title}
                        </h3>
                        <p className="text-xs text-stone-500 mt-2 line-clamp-2 leading-relaxed">
                          {hs.summary}
                        </p>
                      </div>
                      
                      <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-400">
                        <span>来源: {hs.source}</span>
                        <span className="text-stone-800 font-medium hover:underline flex items-center gap-1">
                          研读考点要点与刷题 <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Hotspot detail view */}
                <button 
                  onClick={() => setSelectedHotspot(null)}
                  className="text-xs text-stone-500 hover:text-stone-800 font-semibold mb-2 flex items-center gap-1"
                >
                  ← 返回时政列表
                </button>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                      专题：{selectedHotspot.category}
                    </span>
                    <span className="text-xs text-stone-400 font-mono">{selectedHotspot.date}</span>
                    <span className="text-xs text-stone-400">来源：{selectedHotspot.source}</span>
                  </div>
                  <h1 className="text-2xl font-sans font-bold text-stone-900 leading-tight">
                    {selectedHotspot.title}
                  </h1>
                </div>

                {/* Core points (Highlighter) */}
                <div className="bg-amber-50/70 border border-amber-200/60 rounded-xl p-5 space-y-3">
                  <h3 className="font-sans font-semibold text-amber-900 text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    潜在考点与金句提炼 (申论与选择高频值)
                  </h3>
                  <ul className="space-y-2">
                    {selectedHotspot.keyPoints.map((kp, idx) => (
                      <li key={idx} className="text-xs text-amber-900 leading-relaxed flex items-start gap-1.5">
                        <span className="text-amber-500 font-bold font-mono mt-0.5">{idx + 1}.</span>
                        <span>{kp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-sans font-semibold text-stone-800 text-sm flex items-center gap-1.5 border-b border-stone-200 pb-1.5">
                    <FileText className="w-4 h-4 text-stone-500" />
                    时政深度正文
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed text-justify whitespace-pre-line">
                    {selectedHotspot.content}
                  </p>
                </div>

                {/* Start related quizzing directly */}
                <div className="pt-4 border-t border-stone-100 flex justify-end gap-3">
                  <button 
                    onClick={() => startQuizForHotspot(selectedHotspot.id)}
                    className="flex items-center gap-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs px-4 py-2 rounded-lg font-semibold transition shadow-sm"
                  >
                    <span>针对此专题进行测验 🎯</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 时政刷题 */}
        {activeTab === 'quiz' && (
          <div>
            {currentQuiz.length === 0 ? (
              <div className="text-center py-12 flex flex-col items-center justify-center gap-3">
                <HelpCircle className="w-12 h-12 text-stone-300" />
                <h3 className="text-stone-700 font-semibold text-base">暂无可用题目</h3>
                <button 
                  onClick={() => startQuizForHotspot()}
                  className="bg-stone-900 text-white text-xs px-4 py-2 rounded-lg mt-2 font-semibold hover:bg-stone-800"
                >
                  一键加载时政预测题库
                </button>
              </div>
            ) : !quizFinished ? (
              <div className="space-y-6">
                {/* Progress bar */}
                <div className="flex items-center justify-between text-xs text-stone-500 font-mono">
                  <span>时政预测专项练习</span>
                  <span>{quizIndex + 1} / {currentQuiz.length}</span>
                </div>
                <div className="w-full bg-stone-100 h-1 rounded-full overflow-hidden">
                  <div 
                    className="bg-stone-800 h-1 transition-all duration-300" 
                    style={{ width: `${((quizIndex + 1) / currentQuiz.length) * 100}%` }}
                  />
                </div>

                {/* Question view */}
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5">
                    <span className="bg-stone-100 text-stone-800 font-bold border border-stone-200 px-2 py-0.5 rounded text-[10px]">
                      {currentQuiz[quizIndex].type === 'select-single' ? '单选题' : '填空题'}
                    </span>
                    <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/60 font-medium px-2 py-0.5 rounded">
                      #{currentQuiz[quizIndex].tag}
                    </span>
                  </div>
                  <h2 className="text-stone-900 font-sans font-semibold text-base leading-relaxed">
                    {currentQuiz[quizIndex].question}
                  </h2>
                </div>

                {/* Input selectors */}
                {currentQuiz[quizIndex].type === 'select-single' ? (
                  <div className="flex flex-col gap-3">
                    {currentQuiz[quizIndex].options?.map((opt) => {
                      const letter = opt.substring(0, 1);
                      const isSelected = selectedAnswer === letter;
                      
                      // Highlight on submit
                      let cardStyle = 'border-stone-200 hover:border-stone-400 bg-stone-50 text-stone-800';
                      if (isSelected) {
                        cardStyle = 'border-stone-900 bg-stone-900 text-white';
                      }
                      
                      if (hasSubmitted) {
                        const isCorrectOption = letter === currentQuiz[quizIndex].correctAnswer;
                        if (isCorrectOption) {
                          cardStyle = 'border-emerald-500 bg-emerald-500 text-white';
                        } else if (isSelected && !isCorrect) {
                          cardStyle = 'border-red-500 bg-red-500 text-white';
                        } else {
                          cardStyle = 'opacity-60 border-stone-100 bg-stone-50 text-stone-400';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          disabled={hasSubmitted}
                          onClick={() => setSelectedAnswer(letter)}
                          className={`w-full p-3.5 rounded-lg border text-xs text-left transition ${cardStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      disabled={hasSubmitted}
                      value={fillBlankAnswer}
                      onChange={(e) => setFillBlankAnswer(e.target.value)}
                      placeholder="请在此输入您的精炼答案..."
                      className="w-full border border-stone-300 rounded-lg p-3 text-xs outline-none focus:border-stone-900 focus:ring-1 focus:ring-stone-900 transition"
                    />
                    {hasSubmitted && (
                      <div className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                        isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
                      }`}>
                        {isCorrect ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        <span>正确答案: <strong className="font-mono">{currentQuiz[quizIndex].correctAnswer}</strong></span>
                      </div>
                    )}
                  </div>
                )}

                {/* Submitting and Next Controls */}
                <div className="pt-4 border-t border-stone-100 flex justify-between items-center">
                  <div>
                    {hasSubmitted && (
                      <span className={`text-xs font-semibold ${isCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
                        {isCorrect ? '回答正确！积分 +1' : '回答错误，已自动收录入错题本'}
                      </span>
                    )}
                  </div>

                  {!hasSubmitted ? (
                    <button
                      onClick={handleAnswerSubmit}
                      disabled={!selectedAnswer && !fillBlankAnswer}
                      className="bg-stone-950 hover:bg-stone-850 text-white disabled:opacity-40 text-xs px-4 py-2 rounded-lg font-semibold transition"
                    >
                      提交答案
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="bg-stone-950 hover:bg-stone-850 text-white text-xs px-4 py-2 rounded-lg font-semibold transition flex items-center gap-1"
                    >
                      <span>{quizIndex + 1 === currentQuiz.length ? '完成做题' : '下一题'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Explanation text on submit */}
                {hasSubmitted && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-stone-50 border border-stone-200/80 rounded-xl p-4 mt-4 space-y-2"
                  >
                    <h4 className="font-sans font-bold text-stone-900 text-xs text-left">考点透析、考题讲解:</h4>
                    <p className="text-xs text-stone-600 leading-relaxed text-justify">
                      {currentQuiz[quizIndex].explanation}
                    </p>
                  </motion.div>
                )}
              </div>
            ) : (
              <div className="text-center py-10 space-y-4">
                <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
                <div className="space-y-1">
                  <h2 className="text-stone-900 font-sans font-bold text-lg">练习结束</h2>
                  <p className="text-stone-500 text-xs">您已完成该专题测验，继续保持，厚积薄发！</p>
                </div>
                <div className="max-w-xs mx-auto border border-stone-200 bg-stone-50 p-4 rounded-xl">
                  <div className="flex justify-around text-stone-800">
                    <div>
                      <div className="text-2xl font-bold font-mono text-stone-950">{currentQuiz.length}</div>
                      <div className="text-[10px] text-stone-400 font-medium">总题数</div>
                    </div>
                    <div className="border-r border-stone-200 h-8 self-center" />
                    <div>
                      <div className="text-2xl font-bold font-mono text-emerald-600">{correctCount}</div>
                      <div className="text-[10px] text-stone-400 font-medium font-sans">答对</div>
                    </div>
                    <div className="border-r border-stone-200 h-8 self-center" />
                    <div>
                      <div className="text-2xl font-bold font-mono text-red-500">{currentQuiz.length - correctCount}</div>
                      <div className="text-[10px] text-stone-400 font-medium font-sans">错题</div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 justify-center pt-2">
                  <button
                    onClick={() => startQuizForHotspot()}
                    className="border border-stone-300 text-stone-700 bg-white hover:bg-stone-50 text-xs px-4 py-2 rounded-lg font-semibold transition"
                  >
                    再来一组
                  </button>
                  <button
                    onClick={() => setActiveTab('learn')}
                    className="bg-stone-900 text-white text-xs px-4 py-2 rounded-lg font-semibold transition"
                  >
                    返回专题研读
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: 错题本 */}
        {activeTab === 'wrong-book' && (
          <div className="space-y-4">
            <div className="border-b border-stone-100 pb-4 mb-2 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-sans font-bold text-stone-900 tracking-tight">智能错题本</h2>
                <p className="text-xs text-stone-500 mt-1">自动归档错题。温故而知新，掌握错题即可突破瓶颈。</p>
              </div>
              {wrongRecords.length > 0 && (
                <button
                  onClick={clearWrongBook}
                  className="text-stone-500 hover:text-stone-800 text-xs flex items-center gap-1 font-medium bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded transition"
                >
                  <Trash2 className="w-3.5 h-3.5 text-stone-500" />
                  <span>一键清空错题本</span>
                </button>
              )}
            </div>

            {wrongRecords.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center justify-center gap-3 bg-stone-50 rounded-xl border border-dashed border-stone-200">
                <BookMarked className="w-12 h-12 text-stone-300" />
                <div>
                  <h3 className="text-stone-700 font-semibold text-sm">错题本干干净净！</h3>
                  <p className="text-xs text-stone-400 mt-1">您的时政理论知识底子很厚实，请继续保持</p>
                </div>
                <button
                  onClick={() => startQuizForHotspot()}
                  className="bg-stone-900 text-white text-xs px-4 py-2 rounded-lg font-semibold mt-1"
                >
                  去刷题练习
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {wrongRecords.map((rec) => {
                  return (
                    <div 
                      key={rec.id} 
                      className="border border-stone-200 rounded-lg p-5 relative bg-stone-50/50 hover:bg-white transition flex flex-col justify-between"
                    >
                      <button
                        onClick={() => deleteWrongRecord(rec.id)}
                        className="absolute top-4 right-4 text-stone-400 hover:text-red-500 transition"
                        title="已掌握，从错题本清除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 bg-red-100 text-red-800 rounded">
                            高频错题归档
                          </span>
                          <span className="text-[10px] text-stone-400 font-mono">
                            记录时间：{new Date(rec.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        
                        <p className="text-stone-900 font-sans font-semibold text-sm leading-relaxed pr-6 text-left">
                          {rec.questionText}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 rounded bg-red-50/40 border border-red-100 text-red-800 flex items-center gap-1.5">
                            <XCircle className="w-4 h-4 text-red-500" />
                            <span>您的历史答案: <strong className="font-mono">{rec.userAnswer || '空/未作答'}</strong></span>
                          </div>
                          
                          <div className="p-2.5 rounded bg-emerald-50/40 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                            <span>标准答案为: <strong className="font-mono">{rec.correctAnswer}</strong></span>
                          </div>
                        </div>

                        {/* Extra help button toggling the specific question explanation */}
                        <div className="pt-2 text-stone-500 text-xs bg-stone-100/50 p-3 rounded leading-relaxed text-justify">
                          <strong>解析提示：</strong>
                          {MOCK_QUIZZES.find(q => q.id === rec.questionId)?.explanation || "题目配套解析请参看对应时政大纲深度指正。"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
