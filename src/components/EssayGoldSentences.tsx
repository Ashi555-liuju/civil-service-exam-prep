import React, { useState, useEffect } from 'react';
import { Copy, BookMarked, Sparkles, Plus, Trash2, Check, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Sentence {
  id: string;
  authorName: string;
  category: string;
  content: string;
  source: string;
  createdAt?: string;
}

const PRESET_SENTENCES = [
  {
    id: "preset-1",
    authorName: "官方社论",
    category: "乡村振兴",
    content: "产业兴旺是乡村振兴的‘牛鼻子’。必须顺应产业发展规律，培育特色品牌，延伸产业链条，让广大农民在产业发展中获得更多收益、在劳动中创富。",
    source: "《人民日报》评论员文章"
  },
  {
    id: "preset-2",
    authorName: "习近平",
    category: "大政方针",
    content: "中国式现代化，是物质文明和精神文明相协调的现代化。推动高质量发展重在真抓实干，切实筑牢社会保障民生底线。",
    source: "重要讲话汇编"
  },
  {
    id: "preset-3",
    authorName: "时政要闻",
    category: "科技创新",
    content: "新质生产力以创新为主导，具有高科技、高效能、高质量特征，是符合新发展理念的先进生产力质态。科技重在自立自强，破解‘卡脖子’瓶颈。",
    source: "《求是》杂志"
  },
  {
    id: "preset-4",
    authorName: "社科名家",
    category: "生态文明",
    content: "绿水青山既是自然财富，又是经济财富。人不负青山，青山定不负人。走绿色低碳转型之路，是人与自然和谐共生的必然抉择。",
    source: "国家生态大纲指引"
  },
  {
    id: "preset-5",
    authorName: "官方评论",
    category: "民生保障",
    content: "治国有常，而利民为本。要把群众利益放在第一位。解决社会急难愁盼，推动共同富裕行稳致远，真正增进百姓暖心温度。",
    source: "新华网评"
  }
];

export default function EssayGoldSentences() {
  // sentences 保存用户新增的金句，来自后端 /api/sentences 接口。
  const [sentences, setSentences] = useState<Sentence[]>([]);
  // selectedCategory 控制右侧金句列表的分类筛选。
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  // copiedId 用于记录刚刚复制的金句 id，从而给按钮显示“已复制”的反馈。
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // 以下状态对应左侧“新增金句”表单，提交后会写入数据库。
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('乡村振兴');
  const [newSource, setNewSource] = useState('');
  const [authorName, setAuthorName] = useState('张明'); // default to Dev A
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const categories = ['全部', '乡村振兴', '科技创新', '生态文明', '民生保障', '大政方针'];

  // 从数据库读取自定义金句。预设金句放在前端，用户新增金句放在后端持久化。
  const loadSentences = async () => {
    try {
      const res = await fetch('/api/sentences');
      if (res.ok) {
        // 后端返回 app_items 中 collection=sentences 的记录列表。
        const data = await res.json();
        setSentences(data);
      }
    } catch (e) {
      console.error("加载自定义金句失败", e);
    }
  };

  useEffect(() => {
    loadSentences();
  }, []);

  // 一键复制金句到剪贴板，并短暂记录 copiedId 提供交互反馈。
  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // 新增金句：校验内容非空后，通过 POST /api/sentences 写入数据库。
  const handleAddSentence = async (e: React.FormEvent) => {
    e.preventDefault();
    // 空内容不提交，避免数据库中出现无意义的记录。
    if (!newContent.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/sentences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // authorName、category、content、source 会作为 payload 写入 app_items。
        body: JSON.stringify({
          authorName,
          category: newCategory,
          content: newContent,
          source: newSource || '申论模拟练习'
        })
      });

      if (res.ok) {
        // 新增成功后清空表单，并重新加载数据库列表，保证页面实时显示最新数据。
        setNewContent('');
        setNewSource('');
        loadSentences();
        setNotification("🌟 金句成功同步写入云数据库！");
        setTimeout(() => setNotification(null), 3000);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 删除自定义金句：根据 id 调用 DELETE 接口，后端会删除对应数据库记录。
  const handleDeleteSentence = async (id: string) => {
    if (!window.confirm("确定要从本地和数据库永久删除此条金句记录吗？")) return;
    try {
      const res = await fetch(`/api/sentences/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        loadSentences();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 合并系统预设金句和用户数据库金句，页面统一展示这一份列表。
  const allSentences = [...PRESET_SENTENCES, ...sentences];
  
  // 根据分类筛选金句；选择“全部”时展示预设和自定义的完整集合。
  const filteredSentences = selectedCategory === '全部' 
    ? allSentences 
    : allSentences.filter(s => s.category === selectedCategory);

  return (
    <div id="essay-gold-sentences-module" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left panel: Add custom sentences DB form */}
      <div className="lg:col-span-1 bg-amber-50/40 border border-amber-200/60 rounded-xl p-5 h-fit space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-amber-900 font-bold">
            <BookMarked className="w-5 h-5 text-amber-700" />
            <h3 className="text-base font-sans font-semibold">随手记金句本 (云端数据库同步)</h3>
          </div>
          <p className="text-xs text-amber-800/80 leading-relaxed">
            好记性不如烂笔头。你可以将在主流官媒上阅读到的优质句式写下来，一键录入云端数据库系统，随时调用、温习、导出。
          </p>
        </div>

        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800"
          >
            {notification}
          </motion.div>
        )}

        <form onSubmit={handleAddSentence} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-amber-950 block">录入人员 (小组成员)</label>
            <input 
              type="text" 
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="张明"
              className="w-full text-xs p-2.5 rounded-lg border border-amber-200 bg-white outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-amber-950 block">金句所属专题</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-amber-200 bg-white outline-none focus:border-amber-500 cursor-pointer"
            >
              {categories.slice(1).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-amber-950 block">金句内容 (申论万能套写式)</label>
            <textarea
              required
              rows={4}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="例：治国有常，而利民为本。各级党委要把老百姓最急难愁盼的民生痛点摆在最核心位置..."
              className="w-full text-xs p-2.5 rounded-lg border border-amber-200 bg-white outline-none focus:border-amber-500 leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-amber-950 block">文章出处 / 来源</label>
            <input 
              type="text"
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              placeholder="如：人民日报一版、半月谈"
              className="w-full text-xs p-2.5 rounded-lg border border-amber-200 bg-white outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !newContent.trim()}
            className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-amber-800 hover:bg-amber-900 px-4 py-2.5 rounded-lg transition disabled:opacity-45 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{isSubmitting ? '正在写入 DB...' : '一键写入云端备考库'}</span>
          </button>
        </form>
      </div>

      {/* Right panel: Filterable list of sentences */}
      <div className="lg:col-span-2 space-y-4">
        {/* Filter rail */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-stone-100 pb-3">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                selectedCategory === cat 
                  ? 'bg-stone-900 text-white shadow-xs' 
                  : 'bg-stone-50 text-stone-500 hover:bg-stone-100 hover:text-stone-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sentence grid cards */}
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredSentences.map((sent) => {
              const isPreset = sent.id.startsWith('preset-');
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={sent.id}
                  className="border border-stone-250/80 rounded-xl p-5 text-left bg-white relative hover:border-stone-400 group transition shadow-xs flex flex-col justify-between"
                >
                  <p className="text-stone-900 text-sm leading-relaxed text-justify pr-16 select-all font-serif italic">
                    “ {sent.content} ”
                  </p>

                  <div className="mt-4 pt-3.5 border-t border-dashed border-stone-100 flex items-center justify-between text-xs text-stone-400">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded">
                        {sent.category}
                      </span>
                      <span className="text-stone-500 font-medium">出处：{sent.source}</span>
                      <span className="text-stone-400">录入者：{sent.authorName}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(sent.id, sent.content)}
                        className="p-1 px-2.5 rounded border border-stone-200 hover:bg-stone-50 text-stone-600 hover:text-stone-900 text-[10px] items-center gap-1 inline-flex transition"
                        title="复制金句引用"
                      >
                        {copiedId === sent.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span className="text-emerald-600 font-bold">已复制!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>引用复制</span>
                          </>
                        )}
                      </button>

                      {!isPreset && (
                        <button
                          onClick={() => handleDeleteSentence(sent.id)}
                          className="p-1.5 text-stone-300 hover:text-red-500 transition rounded"
                          title="从数据库永久删除"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filteredSentences.length === 0 && (
            <div className="text-center py-12 flex flex-col items-center justify-center gap-2.5 bg-stone-50 rounded-xl border border-dashed border-stone-200">
              <BookMarked className="w-10 h-10 text-stone-300" />
              <div>
                <h4 className="text-stone-700 font-semibold text-sm">该分类无备考金句</h4>
                <p className="text-xs text-stone-400 mt-1">请在左侧表单手动记下一句，一键写入数据库！</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
