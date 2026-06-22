import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Lock, Flame, Award, Database, RefreshCw, Send, CheckCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StudyTask {
  id: string;
  timeSlot: string;
  taskName: string;
  completed: boolean;
  notes: string;
}

export default function DailyPrepTasklist() {
  // username 和 checkInMsg 是每日打卡表单输入，提交后写入 checkins 集合。
  const [username, setUsername] = useState('自律自强'); // Default username
  const [checkInMsg, setCheckInMsg] = useState('今天又是奋斗的一天，申论真题已攻克！');
  // tasks 保存每日任务列表，来自 /api/study/tasks。
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  // checkInsCount 和 recentCheckins 用于展示累计打卡次数和近期打卡动态。
  const [checkInsCount, setCheckInsCount] = useState(0);
  const [recentCheckins, setRecentCheckins] = useState<any[]>([]);
  const [dbStatus, setDbStatus] = useState("正在同步中...");

  // 统一加载任务列表、打卡记录和数据库状态，是该模块的数据入口。
  const loadData = async () => {
    try {
      // 1. 读取每日任务列表，数据库中对应 app_items(collection=studyTasks)。
      const resTasks = await fetch('/api/study/tasks');
      if (resTasks.ok) {
        const data = await resTasks.json();
        // 将后端任务数据映射成页面卡片需要的 StudyTask 结构。
        const mappedTasks: StudyTask[] = data.map((t: any, idx: number) => {
          // 如果数据库没有配置时间段，则按索引分配默认复习时间。
          const defaultTimeSlots = ["08:00 - 10:00", "14:00 - 17:00", "19:00 - 21:30"];
          return {
            id: t.id,
            timeSlot: t.timeSlot || defaultTimeSlots[idx % 3] || "日常任务",
            // 兼容 text 和 taskName 两种字段，避免初始化数据字段不同导致页面空白。
            taskName: t.text || t.taskName || "备考日常事务",
            // 兼容 checked 和 completed 两种完成状态字段。
            completed: typeof t.checked !== 'undefined' ? t.checked : !!t.completed,
            notes: t.notes || "请在对应的学习区间内，全身心沉浸自律备考，保持高强度真题攻克。"
          };
        });
        setTasks(mappedTasks);
      }
      
      // 2. 读取历史打卡记录，数据库中对应 app_items(collection=checkins)。
      const resCheckins = await fetch('/api/study/checkins');
      if (resCheckins.ok) {
        const data = await resCheckins.json();
        // recentCheckins 用于页面列表展示，长度用于统计打卡总数。
        setRecentCheckins(data);
        setCheckInsCount(data.length);
      }

      const resStatus = await fetch('/api/db/status');
      if (resStatus.ok) {
        // 数据库状态接口返回 checkinsCount，用于提示当前连接和持久化状态。
        const status = await resStatus.json();
        setDbStatus(`🟢 数据库已连通 (打卡总数 ${status.stats.checkinsCount} 次)`);
      }
    } catch (e) {
      console.error(e);
      setDbStatus("🔴 DB 连接离线");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // 切换任务完成状态。先前端乐观更新，再调用后端同步数据库。
  const handleToggleTaskStatus = async (taskId: string) => {
    // 乐观更新：点击后立即切换页面状态，让用户先看到反馈。
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
    
    try {
      // 后端根据 taskId 找到任务并取反 checked/completed 字段。
      await fetch(`/api/study/tasks/${taskId}/toggle`, {
        method: 'POST'
      });
      // 同步成功后重新读取数据库数据，保证最终状态一致。
      loadData();
    } catch (e) {
      console.error("Failed to sync task toggle status with database", e);
    }
  };

  // 提交每日打卡。后端会为记录补充 id 和当天日期。
  const handleCheckInNow = async (e: React.FormEvent) => {
    e.preventDefault();
    // 空打卡内容不提交，避免数据库产生无效记录。
    if (!checkInMsg.trim()) return;

    try {
      const res = await fetch('/api/study/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // username 和 message 会作为 payload 写入 checkins 集合。
        body: JSON.stringify({
          username,
          message: checkInMsg
        })
      });
      if (res.ok) {
        // 打卡成功后清空输入框，并刷新列表显示最新记录。
        setCheckInMsg('');
        loadData();
        alert("🎉 打卡打气成功！自律苦修，功不唐捐！打卡已记入本地持久化数据库！");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="daily-prep-tasklist-container" className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      
      {/* Sidenav Stats & Checkin Trigger */}
      <div className="lg:col-span-1 bg-[#fbfbf9] border border-stone-200 rounded-xl p-5 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-sans font-bold text-stone-900 text-sm">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-400 animate-bounce" />
            <span>自律公考备考能量池</span>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold">
            每日精进
          </span>
        </div>

        {/* Big visual score / days counter */}
        <div className="bg-stone-900 text-white rounded-xl p-4 text-center space-y-1 shadow-sm relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-16 h-16 bg-white/5 rounded-full" />
          <span className="text-[10px] text-stone-400 tracking-wider font-semibold uppercase block">
            持久自律打卡总天数 (云端累计)
          </span>
          <span className="text-3xl font-bold font-mono text-amber-300 block">{checkInsCount} 天</span>
          <p className="text-[9px] text-stone-400 mt-1">千锤百炼才能登峰造极，持之以恒定能金榜题名！</p>
        </div>

        {/* Check in Form card */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-3">
          <span className="text-stone-800 font-bold text-xs flex items-center gap-1">
            <Award className="w-4 h-4 text-amber-600" />
            每日能量打卡打气
          </span>

          <form onSubmit={handleCheckInNow} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] text-stone-400 font-semibold block">备考学员花名</label>
              <input 
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="赵磊"
                className="w-full text-xs p-2 rounded-md border border-stone-250 bg-white outline-none focus:border-stone-800 font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-stone-400 font-semibold block">打气心声、目标</label>
              <textarea
                required
                rows={3}
                value={checkInMsg}
                onChange={(e) => setCheckInMsg(e.target.value)}
                placeholder="例如：今天行测错题本分析完毕，申论大作文已完成框架！加油！"
                className="w-full text-xs p-2 rounded-md border border-stone-250 bg-white outline-none focus:border-stone-800 resize-none font-medium text-stone-700"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-stone-900 hover:bg-stone-850 text-white font-semibold py-2 rounded-lg text-xs transition shadow-xs flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5 text-amber-300" />
              <span>开始上岸打卡打气 ✨</span>
            </button>
          </form>
        </div>

        {/* Sync panel */}
        <div className="bg-stone-100/60 rounded-xl p-3 text-[10px] text-stone-500 font-mono flex items-center justify-between border border-stone-200">
          <span className="flex items-center gap-1">
            <Database className="w-3.5 h-3.5 text-stone-600" />
            {dbStatus}
          </span>
          <button 
            type="button" 
            onClick={loadData}
            title="手动强制刷新"
            className="hover:text-stone-900 text-stone-400 transition"
          >
            <RefreshCw className="w-3 h-3 hover:rotate-45 transition-transform" />
          </button>
        </div>
      </div>

      {/* Main Core Task Chronology List */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Core daily workflow scheduler */}
        <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-stone-100 pb-3">
            <div>
              <h4 className="font-sans font-bold text-stone-900 text-sm flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-indigo-600" />
                高能公考标准作息日程 & 复习进度表
              </h4>
              <p className="text-[10px] text-stone-400 mt-0.5">每日必啃，点击勾选即可进行数据库云存档</p>
            </div>
            <span className="text-[10px] text-stone-500 font-bold bg-stone-100 px-2 py-0.5 rounded">
              数据源: database.json
            </span>
          </div>

          {/* Time timeline nodes list */}
          <div className="space-y-4">
            {tasks.map((task) => (
              <div 
                key={task.id} 
                onClick={() => handleToggleTaskStatus(task.id)}
                className={`group border rounded-xl p-4 transition-all duration-200 cursor-pointer flex items-start gap-4 ${
                  task.completed 
                    ? 'bg-emerald-50/40 border-emerald-250' 
                    : 'bg-white border-stone-200 hover:border-stone-400 hover:shadow-xs'
                }`}
              >
                {/* Dynamic Checkbox */}
                <div className="pt-0.5 shrink-0">
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                    task.completed 
                      ? 'bg-emerald-600 border-emerald-600 text-white' 
                      : 'border-stone-300 bg-white group-hover:border-stone-500'
                  }`}>
                    {task.completed && <CheckCircle className="w-4 h-4 text-white fill-white" />}
                  </div>
                </div>

                {/* Info Text details */}
                <div className="space-y-1 text-left flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-1.5 py-0.5 rounded">
                      {task.timeSlot}
                    </span>
                    <h5 className={`font-sans font-bold text-xs transition ${
                      task.completed ? 'line-through text-stone-400' : 'text-stone-905'
                    }`}>
                      {task.taskName}
                    </h5>
                  </div>
                  <p className="text-[11px] text-stone-500 font-medium leading-relaxed">
                    {task.notes}
                  </p>
                </div>
              </div>
            ))}

            {tasks.length === 0 && (
              <div className="text-center py-8 text-xs text-stone-400">正在与云端服务器数据库同步排演任务列表...</div>
            )}
          </div>
        </div>

        {/* Dynamic checkins database streaming registry */}
        <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4 shadow-xs">
          <h4 className="font-sans font-bold text-stone-900 text-xs flex items-center gap-1.5 border-b border-stone-100 pb-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            上岸经验打卡广场 (实时同步 database.json 库内记录)
          </h4>

          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {recentCheckins.map((chk, idx) => (
              <div key={chk.id || idx} className="bg-stone-50 border border-stone-100 rounded-xl p-3 space-y-1 text-xs">
                <div className="flex justify-between items-center text-stone-600">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-stone-900 border border-stone-300 text-[10px] text-stone-50 font-bold flex items-center justify-center">
                      {(chk.username || "学").slice(0, 1)}
                    </div>
                    <span className="font-bold text-stone-800">{chk.username || "自律先锋"}</span>
                  </div>

                  <span className="text-[10px] text-stone-400 font-mono">{chk.date || "2026-06-10"}</span>
                </div>

                <p className="text-xs text-stone-700 leading-relaxed font-sans font-medium pl-6 text-justify">
                  “ {chk.message || chk.summary || "努力备考，持之以恒！"} ”
                </p>
              </div>
            ))}

            {recentCheckins.length === 0 && (
              <p className="text-[10px] text-stone-400 text-center py-4">广场暂无记录。在左边完成打卡，即可成为第一位备考先锋！</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
