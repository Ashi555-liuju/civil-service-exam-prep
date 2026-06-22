import React, { useState, useEffect } from 'react';
import { MOCK_EXPERIENCES } from '../mockData';
import { ExperienceTimelineItem } from '../types';
import { 
  Calendar, Award, BookOpen, Flame, ChevronRight, CheckCircle, AlertTriangle, 
  ThumbsUp, Sparkles, Filter, Briefcase, HelpCircle, User, Star, Database, Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SuccessTimeline() {
  // selectedTag 控制左侧标签筛选，默认展示全部经验。
  const [selectedTag, setSelectedTag] = useState<string>('全部');
  // customExperiences 保存用户从数据库提交的自定义上岸经验。
  const [customExperiences, setCustomExperiences] = useState<ExperienceTimelineItem[]>([]);
  // activeStory 是当前正在展示详情的经验故事。
  const [activeStory, setActiveStory] = useState<ExperienceTimelineItem>(MOCK_EXPERIENCES[0]);

  // 以下是“发布经验”表单状态，提交后会写入 /api/experiences。
  const [author, setAuthor] = useState('王强'); // defaults to Dev C
  const [title, setTitle] = useState('');
  const [examType, setExamType] = useState('国家公务员考试');
  const [scoreStats, setScoreStats] = useState('深圳税务局 142.5分进面');
  const [overallTips, setOverallTips] = useState('');
  const [milestones, setMilestones] = useState([
    { stage: "第一轮夯实理论", months: "2个月", schedule: "每天精背申论高分公式，研学时政；刷完行测全真50题大表。", materials: ["申论金句笔记本", "往年国考真题大表"], traps: ["盲目买模拟试卷浪费时间"] }
  ]);
  const [materialRatings, setMaterialRatings] = useState([
    { name: "行测常识口袋书", rating: 5, comment: "提干迅速，适合排队碎片时间背诵", isTrap: false }
  ]);

  const [dbStatus, setDbStatus] = useState<string>("正在比对...");

  // 从数据库读取自定义经验，并同步数据库状态。
  const fetchExperiences = async () => {
    try {
      const res = await fetch('/api/experiences');
      if (res.ok) {
        // list 是后端 app_items(collection=experiences) 返回的 JSON 数组。
        const list = await res.json();
        // 将数据库记录映射成与内置 MOCK_EXPERIENCES 一致的数据结构。
        const mappedList: ExperienceTimelineItem[] = list.map((item: any) => ({
          id: item.id,
          author: item.author,
          title: item.title,
          examType: item.examType,
          stats: item.scoreStats || item.stats || "未录入",
          tags: item.tags || ["自主经验分享"],
          overallTips: item.overallTips,
          milestones: item.milestones || [],
          materialRatings: item.materialRatings || []
        }));
        // 更新自定义经验后，allStories 会自动合并并重新渲染页面。
        setCustomExperiences(mappedList);
      }
      const infoRes = await fetch('/api/db/status');
      if (infoRes.ok) {
        // 显示当前数据库中的自定义经验数量，方便演示数据已持久化。
        const info = await infoRes.json();
        setDbStatus(`🟢 数据库运行中已同步 (${info.stats.experiencesCount} 篇自定义上岸经验)`);
      }
    } catch (e) {
      console.error(e);
      setDbStatus("🔴 DB 连接离线");
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  // 发布上岸经验：把表单、阶段计划和资料评价写入数据库。
  const handlePostExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    // 标题和总体建议是经验的关键内容，缺失时不提交。
    if (!title || !overallTips) return;

    try {
      const res = await fetch('/api/experiences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // 后端会为这条经验补充 id 和 createdAt，再写入 app_items 表。
        body: JSON.stringify({
          author,
          title,
          examType,
          stats: scoreStats,
          tags: ["学霸推荐", "多层级避坑"],
          overallTips,
          milestones,
          materialRatings
        })
      });

      if (res.ok) {
        // 提交成功后清空主要输入，并重新拉取经验列表，让新经验立即显示。
        setTitle('');
        setOverallTips('');
        fetchExperiences();
        alert("✨ 功不唐捐！您的公考上岸经验红黑榜已安全备份并同步至学校数据库！");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 合并系统内置经验和用户自定义经验，后续筛选、时间轴、资料榜都基于该数组。
  const allStories = [...MOCK_EXPERIENCES, ...customExperiences];

  // 聚合所有经验的标签，并用 Set 去重，生成左侧筛选按钮。
  const tagsSet = new Set<string>();
  tagsSet.add('全部');
  allStories.forEach(exp => {
    (exp.tags || []).forEach(t => tagsSet.add(t));
  });
  const allTags = Array.from(tagsSet);

  // 根据当前标签筛选经验；选择“全部”时不做过滤。
  const filteredExperiences = selectedTag === '全部'
    ? allStories
    : allStories.filter(exp => (exp.tags || []).includes(selectedTag));

  // 从所有经验中抽取资料评价，形成推荐资料和避坑资料的红黑榜。
  const materialList: { name: string; score: number; comment: string; isTrap: boolean; author: string }[] = [];
  allStories.forEach(exp => {
    (exp.materialRatings || []).forEach(rate => {
      // 每条资料评价都保留资料名、评分、评论、是否避坑和来源作者。
      materialList.push({
        name: rate.name,
        score: rate.rating,
        comment: rate.comment,
        isTrap: rate.isTrap,
        author: exp.author
      });
    });
  });


  return (
    <div id="success-timeline-container" className="space-y-6">
      
      {/* 1. Header descriptive banner */}
      <div className="border-b border-stone-100 pb-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-left">
        <div>
          <h2 className="text-xl font-sans font-bold text-stone-900 tracking-tight">上岸经验时间轴与避坑榜 🏆</h2>
          <p className="text-xs text-stone-500 mt-0.5">多角度切片解析公考学霸作息与备战资料。看看过来人的时间管理和资料红黑榜。</p>
        </div>
        <div className="flex items-center gap-2 bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-stone-700">
          <Database className="w-4 h-4 text-violet-600 animate-pulse" />
          <span>{dbStatus}</span>
        </div>
      </div>

      {/* Grid wrapper */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidenav query tags */}
        <div className="lg:col-span-1 bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-4 h-fit text-left">
          
          <div className="space-y-1">
            <h3 className="font-sans font-semibold text-stone-800 text-xs tracking-wider uppercase flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-stone-600" /> 学霸背景分类筛选
            </h3>
            <p className="text-[10px] text-stone-400">对齐您的备考现实，看最适合您的指南</p>
          </div>

          <div className="flex flex-wrap lg:flex-col gap-1.5 pt-1">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSelectedTag(tag);
                  // Auto focus first matching experience if any
                  const firstMatch = MOCK_EXPERIENCES.find(exp => tag === '全部' || exp.tags.includes(tag));
                  if (firstMatch) setActiveStory(firstMatch);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs text-left transition w-fit lg:w-full ${
                  selectedTag === tag 
                    ? 'bg-stone-900 text-stone-10 font-semibold shadow-xs' 
                    : 'text-stone-600 bg-white border border-stone-200 hover:bg-stone-100 hover:text-stone-900'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>

          <div className="border-t border-stone-200 pt-3 space-y-2">
            <h4 className="font-sans font-semibold text-stone-800 text-xs">学霸精选档案列表</h4>
            <div className="flex flex-col gap-1.5">
              {filteredExperiences.map((exp) => (
                <button
                  key={exp.id}
                  onClick={() => setActiveStory(exp)}
                  className={`p-2 rounded text-left transition text-xs border ${
                    activeStory.id === exp.id 
                      ? 'border-stone-400 bg-stone-100/50 font-medium text-stone-950' 
                      : 'border-transparent text-stone-500 hover:text-stone-800 hover:bg-stone-100/40'
                  }`}
                >
                  <div className="font-semibold truncate">{exp.author}</div>
                  <div className="text-[10px] text-stone-400 truncate mt-0.5">{exp.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic active story view */}
        <div className="lg:col-span-3 space-y-6 text-left">
          
          {/* Timeline details */}
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-6">
            
            {/* Upper bio bar */}
            <div className="border-b border-stone-100 pb-4 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold bg-amber-100 text-amber-805 px-2 py-0.5 rounded">
                  {activeStory.examType}上岸者
                </span>
                <span className="text-[10px] font-mono bg-stone-900 text-white px-2 py-0.5 rounded">
                  分数线：{activeStory.stats}
                </span>
              </div>
              <h3 className="font-sans font-bold text-stone-900 text-base leading-tight">
                {activeStory.title}
              </h3>
              <p className="text-xs text-stone-500 leading-relaxed italic block pl-2 border-l-2 border-stone-300">
                学霸说：“{activeStory.overallTips}”
              </p>
            </div>

            {/* Stages Vertical Chronology */}
            <div className="space-y-4">
              <h4 className="font-sans font-bold text-stone-800 text-xs uppercase tracking-wider">备考阶段时间轴分布</h4>
              
              <div className="relative border-l border-stone-200 pl-5 ml-2.5 space-y-6">
                {activeStory.milestones.map((mil, i) => (
                  <div key={i} className="relative space-y-1.5">
                    
                    {/* Ring timeline mark */}
                    <span className="absolute -left-[25px] top-1.5 w-2.5 h-2.5 bg-stone-900 rounded-full border-2 border-white shadow-xs" />
                    
                    <div className="flex items-center gap-2">
                      <h5 className="font-sans font-bold text-stone-950 text-xs">
                        {mil.stage}
                      </h5>
                      <span className="text-[10px] text-stone-400 font-mono font-medium bg-stone-100 px-1.5 py-0.2 rounded">
                        周期: {mil.months}
                      </span>
                    </div>

                    <p className="text-xs text-stone-600 leading-relaxed text-justify">
                      <strong className="text-stone-900 block font-medium mb-0.5">📅 作息与任务：</strong>
                      {mil.schedule}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
                      <div className="bg-stone-50 border border-stone-205 p-3 rounded-lg text-justify text-stone-600">
                        <strong className="text-emerald-800 font-semibold flex items-center gap-1 mb-1"><BookOpen className="w-3.5 h-3.5" /> 推荐必啃资料物料：</strong>
                        <ul className="list-disc pl-4 space-y-0.5">
                          {mil.materials.map((mat, mIdx) => <li key={mIdx}>{mat}</li>)}
                        </ul>
                      </div>

                      <div className="bg-amber-50/40 border border-amber-205 p-3 rounded-lg text-justify text-amber-900">
                        <strong className="text-amber-800 font-semibold flex items-center gap-1 mb-1"><AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> 前辈告诫避坑红线：</strong>
                        <ul className="list-disc pl-4 space-y-0.5 text-amber-850/80">
                          {mil.traps.map((trp, tIdx) => <li key={tIdx}>{trp}</li>)}
                        </ul>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* In-story material reviews */}
            <div className="border-t border-stone-100 pt-4 space-y-3">
              <h4 className="font-sans font-bold text-stone-850 text-xs">该考生使用的复习资料测评</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeStory.materialRatings.map((rate, rIdx) => (
                  <div key={rIdx} className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                    rate.isTrap 
                      ? 'border-red-200 bg-red-50/30' 
                      : 'border-emerald-200 bg-emerald-50/20'
                  }`}>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className={`font-semibold ${rate.isTrap ? 'text-red-900' : 'text-emerald-950'}`}>{rate.name}</span>
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: 5 }).map((_, starI) => (
                            <Star 
                              key={starI} 
                              className={`w-3 h-3 ${starI < rate.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-200'}`} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-[11px] text-stone-500 leading-relaxed text-justify">{rate.comment}</p>
                    </div>

                    <span className={`text-[9px] font-bold mt-2 px-2 py-0.5 rounded w-fit ${
                      rate.isTrap ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {rate.isTrap ? '⚠️ 雷品避坑' : '🔥 神仙强推'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Aggregated Avoid-Trap Board */}
          <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 space-y-4">
            <h4 className="font-sans font-bold text-stone-900 text-sm flex items-center gap-2">
              <Flame className="w-4 h-4 text-red-500" />
              备考资料与网课综合分“避坑红黑榜”
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Green list (Strong recommends) */}
              <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2.5">
                <span className="text-emerald-850 bg-emerald-50 text-[10px] font-bold px-2.5 py-1 rounded border border-emerald-100 w-fit block">
                  公认五星红榜资料 (Recommends)
                </span>
                <div className="divide-y divide-stone-105 text-xs">
                  {materialList.filter(m => !m.isTrap).map((m, idx) => (
                    <div key={idx} className="py-2.5 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-stone-900">{m.name}</span>
                        <span className="text-[10px] text-stone-400 font-medium">推荐自: {m.author.split('（')[0]}</span>
                      </div>
                      <p className="text-[11px] text-stone-500 leading-relaxed text-justify">{m.comment}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Red list (Trapped items) */}
              <div className="bg-white border border-stone-205 rounded-xl p-4 space-y-2.5">
                <span className="text-red-850 bg-red-50 text-[10px] font-bold px-2.5 py-1 rounded border border-red-100 w-fit block">
                  考生强烈吐槽黑榜资料 (Traps)
                </span>
                <div className="divide-y divide-stone-105 text-xs">
                  {materialList.filter(m => m.isTrap).map((m, idx) => (
                    <div key={idx} className="py-2.5 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-red-900">{m.name}</span>
                        <span className="text-[10px] text-stone-400 font-medium">评测自: {m.author.split('（')[0]}</span>
                      </div>
                      <p className="text-[11px] text-stone-500 leading-relaxed text-justify">{m.comment}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Form to submit custom experience */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-4">
            <h4 className="font-sans font-bold text-stone-900 text-sm flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-violet-600 font-bold" />
              发布我的公考备考/上岸避坑指南 (写入云端)
            </h4>
            
            <form onSubmit={handlePostExperience} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-stone-700">
              <div className="space-y-1">
                <label className="block">分享者名称 / 花名</label>
                <input 
                  type="text" 
                  required
                  value={author} 
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="王强" 
                  className="w-full text-xs p-2.5 rounded-lg border border-stone-250 bg-white outline-none focus:border-stone-600"
                />
              </div>

              <div className="space-y-1">
                <label className="block">经验指南标题</label>
                <input 
                  type="text" 
                  required
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例：二战省考145分，常识与申论破局经验..." 
                  className="w-full text-xs p-2.5 rounded-lg border border-stone-250 bg-white outline-none focus:border-stone-600"
                />
              </div>

              <div className="space-y-1">
                <label className="block">分数背景成果 (如深圳税务 142分)</label>
                <input 
                  type="text" 
                  value={scoreStats} 
                  onChange={(e) => setScoreStats(e.target.value)}
                  placeholder="如：行测 75 / 申论 71 分" 
                  className="w-full text-xs p-2.5 rounded-lg border border-stone-250 bg-white outline-none focus:border-stone-600"
                />
              </div>

              <div className="space-y-1">
                <label className="block">备考总心法 / 核心建议</label>
                <input 
                  type="text" 
                  required
                  value={overallTips} 
                  onChange={(e) => setOverallTips(e.target.value)}
                  placeholder="例：绝不搞题海战术，整理纠错本，重在归纳政策金句与公式..." 
                  className="w-full text-xs p-2.5 rounded-lg border border-stone-250 bg-white outline-none focus:border-stone-600"
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2.5 pt-2">
                <button
                  type="submit"
                  className="bg-stone-900 hover:bg-stone-850 text-white font-semibold py-2 px-4 rounded-lg text-xs transition shadow-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>发布并载入数据库</span>
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}
