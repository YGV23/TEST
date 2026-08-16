import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Sparkles, Send, Quote, CheckCircle2, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface DuaEntry {
  id: string;
  name: string;
  country: string;
  message: string;
  timestamp: string;
  likesCount: number;
}

export const DuaSection: React.FC = () => {
  const { lang, t, addToast } = useApp();

  const [duas, setDuas] = useState<DuaEntry[]>([
    {
      id: 'dua-1',
      name: 'طالب علم ومستفيد',
      country: 'ليبيا',
      message: 'رحمكِ الله يا دكتورة أبرار وجعل هذا الوقف العلمي الشامل ونشر القرآن والعلوم الطبية في ميزان حسناتكِ ونوراً لقبرك إلى يوم نلقى الله.',
      timestamp: 'منذ قليل',
      likesCount: 142
    },
    {
      id: 'dua-2',
      name: 'عضو برابطة MHG',
      country: 'ألمانيا - ماغديبورغ',
      message: 'كنتِ نعم القدوة والأخت للجميع في جامعة أوتو فون جيريكه. اللهم اجعل أثرك العاطر شفيعاً لكِ، واغفر لجميع موتى المسلمين.',
      timestamp: 'اليوم',
      likesCount: 98
    },
    {
      id: 'dua-3',
      name: 'محب للخير',
      country: 'سويسرا',
      message: 'اللهم وسّع مدخلها، واغسلها بالماء والثلج والبرد، ونقها من الخطايا والذنوب كما ينقى الثوب الأبيض من الدنس.',
      timestamp: 'أمس',
      likesCount: 115
    }
  ]);

  const [authorName, setAuthorName] = useState('');
  const [authorCountry, setAuthorCountry] = useState('');
  const [duaText, setDuaText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const quickPresets = [
    'اللهم اغفر لها وارحمها وعافها واعفُ عنها',
    'اللهم اجعل قبرها روضة من رياض الجنة',
    'جزاكم الله خير الجزاء ونفع بهذا الوقف المبارك',
    'اللهم اجعل عملها هذا صدقة جارية ونوراً في قبرها'
  ];

  const handleAddDua = (e: React.FormEvent) => {
    e.preventDefault();
    if (!duaText.trim()) return;

    const newDua: DuaEntry = {
      id: `dua-${Date.now()}`,
      name: authorName.trim() || (lang === 'ar' ? 'زائر كريم' : 'Noble Visitor'),
      country: authorCountry.trim() || (lang === 'ar' ? 'فاعل خير' : 'Benefactor'),
      message: duaText.trim(),
      timestamp: lang === 'ar' ? 'الآن' : 'Just now',
      likesCount: 1
    };

    setDuas([newDua, ...duas]);
    setDuaText('');
    setAuthorName('');
    setAuthorCountry('');
    setSubmitted(true);
    addToast(lang === 'ar' ? '🤲 تم إضافة دعائك وكلمات الوفاء لمساحة الأثر بنجاح!' : '🤲 Your prayer and tribute have been added successfully!');

    setTimeout(() => {
      setSubmitted(false);
    }, 4000);
  };

  const handleAmen = (id: string) => {
    setDuas(
      duas.map((d) => (d.id === id ? { ...d, likesCount: d.likesCount + 1 } : d))
    );
    addToast(lang === 'ar' ? 'آمين يارب العالمين 🤍' : 'Ameen ya Rabb 🤍');
  };

  return (
    <section className="py-14 sm:py-16 border-b editorial-border bg-stone-100/60 dark:bg-[#181615] text-[#221F1D] dark:text-[#FAF7EE] relative overflow-hidden transition-colors duration-200">
      
      {/* Decorative Light Golden Overlay */}
      <div className="absolute top-0 end-0 w-96 h-96 bg-[#C5A021]/10 dark:bg-[#C5A021]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        
        {/* MAIN DUA FOR THE DECEASED */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-4 max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C5A021]/20 border border-[#C5A021]/40 text-[#C5A021] text-xs font-bold uppercase tracking-wider rounded-full shadow-2xs">
            <Heart className="w-3.5 h-3.5 fill-[#C5A021]" />
            <span>{t.dua.badge}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold font-serif-editorial text-[#221F1D] dark:text-[#FAF7EE] italic">
            {t.dua.title}
          </h2>

          <div className="p-6 sm:p-8 bg-white/90 dark:bg-[#201d1c]/90 border-2 border-[#C5A021] relative space-y-4 shadow-md rounded-2xl backdrop-blur-xs">
            <Quote className="w-10 h-10 text-[#C5A021]/30 absolute top-3 start-3" />
            <p className="text-base sm:text-xl font-serif-editorial font-bold text-[#221F1D] dark:text-[#FAF7EE] leading-relaxed italic text-center">
              {t.dua.mainDuaText}
            </p>
          </div>
        </motion.div>

        {/* INTERACTIVE DUA & TRIBUTE WALL FORM & MESSAGES */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start pt-6 border-t editorial-border">
          
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-5 bg-white/85 dark:bg-[#201d1c]/85 p-6 border editorial-border rounded-2xl space-y-4 shadow-xs backdrop-blur-xs"
          >
            <div className="space-y-1">
              <h3 className="text-lg font-bold font-serif-editorial text-[#221F1D] dark:text-[#FAF7EE] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#C5A021]" />
                <span>{t.dua.wallTitle}</span>
              </h3>
              <p className="text-xs text-[#221F1D]/70 dark:text-[#FAF7EE]/70 font-sans">
                {t.dua.wallDesc}
              </p>
            </div>

            {/* Quick Preset Dua Chips */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] text-[#221F1D]/60 dark:text-[#FAF7EE]/60 font-semibold block">
                {lang === 'ar' ? 'أدعية جاهزة للاختيار السريع:' : 'Quick Blessing Presets:'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickPresets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDuaText(preset)}
                    className="text-[11px] px-2.5 py-1 bg-stone-100 dark:bg-stone-800 hover:bg-[#C5A021]/20 hover:text-[#C5A021] border editorial-border rounded-lg text-start transition-colors cursor-pointer"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddDua} className="space-y-3 font-sans text-xs pt-1">
              <div>
                <label className="block text-[#221F1D] dark:text-[#FAF7EE] font-bold mb-1">{t.dua.namePlaceholder}:</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder={t.dua.namePlaceholder}
                  className="w-full p-2.5 bg-stone-50/80 dark:bg-[#181615]/80 border editorial-border text-[#221F1D] dark:text-[#FAF7EE] rounded-xl focus:outline-none focus:border-[#C5A021] focus:ring-1 focus:ring-[#C5A021]/30 transition-all"
                />
              </div>

              <div>
                <label className="block text-[#221F1D] dark:text-[#FAF7EE] font-bold mb-1">{t.dua.duaPlaceholder}: <span className="text-red-500">*</span></label>
                <textarea
                  required
                  rows={3}
                  value={duaText}
                  onChange={(e) => setDuaText(e.target.value)}
                  placeholder={t.dua.duaPlaceholder}
                  className="w-full p-2.5 bg-stone-50/80 dark:bg-[#181615]/80 border editorial-border text-[#221F1D] dark:text-[#FAF7EE] rounded-xl focus:outline-none focus:border-[#C5A021] focus:ring-1 focus:ring-[#C5A021]/30 resize-none transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-2 rounded-xl shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.dua.sendBtn}</span>
              </button>

              {submitted && (
                <div className="p-2.5 bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/40 text-[11px] font-bold flex items-center gap-1.5 justify-center rounded-xl animate-in fade-in duration-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.dua.privacyNotice}</span>
                </div>
              )}
            </form>
          </motion.div>

          {/* Messages Feed */}
          <motion.div
            initial={{ opacity: 0, x: 15 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-7 space-y-4"
          >
            <h3 className="text-base font-bold font-serif-editorial text-[#221F1D] dark:text-[#FAF7EE] flex items-center gap-2 border-b editorial-border pb-2">
              <Sparkles className="w-4 h-4 text-[#C5A021]" />
              <span>{t.dua.wallTitle} ({duas.length})</span>
            </h3>

            <div className="space-y-3 max-h-96 overflow-y-auto pe-1">
              {duas.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-white/90 dark:bg-[#201d1c]/90 border editorial-border space-y-2 hover:border-[#C5A021] transition-colors rounded-xl shadow-2xs"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#221F1D] dark:text-[#FAF7EE]">{item.name}</span>
                      <span className="px-2 py-0.5 bg-stone-200 dark:bg-stone-800 text-[#221F1D] dark:text-[#FAF7EE] text-[10px] rounded font-bold">
                        {item.country}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#221F1D]/60 dark:text-[#FAF7EE]/60 font-mono">{item.timestamp}</span>
                  </div>

                  <p className="text-xs text-[#221F1D]/90 dark:text-[#FAF7EE]/90 leading-relaxed font-sans italic">
                    "{item.message}"
                  </p>

                  <div className="pt-2 flex items-center justify-between border-t editorial-border text-[11px]">
                    <button
                      onClick={() => handleAmen(item.id)}
                      className="px-3 py-1.5 bg-stone-100 dark:bg-stone-800 hover:bg-[#C5A021] hover:text-slate-950 text-[#221F1D] dark:text-[#FAF7EE] rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Heart className="w-3 h-3 fill-current text-rose-500" />
                      <span>آمين ({item.likesCount})</span>
                    </button>
                    <span className="text-[10px] text-[#221F1D]/60 dark:text-[#FAF7EE]/60 font-sans">دعاء مبارك</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
};

