import React from 'react';
import { useApp } from '../context/AppContext';
import { HeroSection } from '../components/HeroSection';
import { BiographySection } from '../components/BiographySection';
import { WaqfDepartments } from '../components/WaqfDepartments';
import { DuaSection } from '../components/DuaSection';
import {
  Layers,
  BookOpen,
  Video,
  Image as ImageIcon,
  Compass,
  ArrowLeft,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';

export const HomePage: React.FC = () => {
  const { lang, t, resources, setActiveTab, setSelectedCategory, setSelectedType } = useApp();

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const bookCount = resources.filter((r) => r.type === 'book').length;
  const videoCount = resources.filter((r) => r.type === 'video').length;
  const imageCount = resources.filter((r) => r.type === 'image').length;

  const portals = [
    {
      id: 'all',
      title: lang === 'ar' ? 'جميع المواد والوسائط' : lang === 'de' ? 'Alle Materialien & Medien' : 'All Materials & Media',
      subtitle: lang === 'ar'
        ? 'تصفح شامل لكافة محتويات الوقف مع إمكانيات التصفية والبحث المتقدم'
        : lang === 'de'
        ? 'Umfassendes Archiv aller Waqf-Ressourcen mit praktischen Filtern'
        : 'Comprehensive archive of all waqf resources with rich filters',
      icon: Layers,
      count: resources.length,
      countLabel: lang === 'ar' ? 'مادة وقفيّة' : lang === 'de' ? 'Waqf-Werke' : 'items',
      buttonText: lang === 'ar' ? 'استعراض كافة المواد' : lang === 'de' ? 'Alle Medien anzeigen' : 'Browse All Media',
      action: () => {
        setSelectedCategory('all');
        setSelectedType('all');
        setActiveTab('all');
      },
      highlight: true,
      accentBg: 'bg-[#C5A021]/15',
      accentColor: 'text-[#C5A021]',
      borderHover: 'hover:border-[#C5A021]'
    },
    {
      id: 'books',
      title: t.nav.books,
      subtitle: lang === 'ar'
        ? 'مصاحف شريفة، كتب تفاسير، أذكار، ومراجع جراحة الأعصاب للتحميل المباشر'
        : lang === 'de'
        ? 'Digitale Koranausgaben, Tafsir, Adhkar und Lehrwerke der Neurochirurgie zum freien Download'
        : 'Digital Qurans, Tafseer, Adhkar, and neurosurgery textbooks for free download',
      icon: BookOpen,
      count: bookCount,
      countLabel: lang === 'ar' ? 'كتاب ومستند' : lang === 'de' ? 'Bücher & Dokumente' : 'books',
      buttonText: lang === 'ar' ? 'تصفح مكتبة الكتب' : lang === 'de' ? 'Bücher erkunden' : 'Explore Books',
      action: () => {
        setSelectedCategory('all');
        setActiveTab('books');
      },
      accentBg: 'bg-emerald-500/10',
      accentColor: 'text-emerald-700 dark:text-emerald-400',
      borderHover: 'hover:border-emerald-500'
    },
    {
      id: 'videos',
      title: t.nav.videos,
      subtitle: lang === 'ar'
        ? 'محاضرات علمية، دروس دعوية، وتوثيقات مرئية عالية الجودة'
        : lang === 'de'
        ? 'Wissenschaftliche Fachvorträge, islamische Lektionen und Videodokumentationen'
        : 'Scientific lectures, Islamic lessons, and high definition video archives',
      icon: Video,
      count: videoCount,
      countLabel: lang === 'ar' ? 'مقطع مرئي' : lang === 'de' ? 'Videos & Vorträge' : 'videos',
      buttonText: lang === 'ar' ? 'مشاهدة المرئيات' : lang === 'de' ? 'Videos ansehen' : 'Watch Videos',
      action: () => {
        setSelectedCategory('all');
        setActiveTab('videos');
      },
      accentBg: 'bg-blue-500/10',
      accentColor: 'text-blue-700 dark:text-blue-400',
      borderHover: 'hover:border-blue-500'
    },
    {
      id: 'gallery',
      title: t.nav.gallery,
      subtitle: lang === 'ar'
        ? 'معرض صور ووثائق توثق المسيرة الأكاديمية والنشاط الطلابي والمجتمعي'
        : lang === 'de'
        ? 'Fotogalerie und Dokumente über den akademischen Werdegang und studentisches Engagement'
        : 'Photo gallery and documents documenting the academic and community milestones',
      icon: ImageIcon,
      count: imageCount,
      countLabel: lang === 'ar' ? 'وثيقة وصورة' : lang === 'de' ? 'Fotos & Dokumente' : 'photos',
      buttonText: lang === 'ar' ? 'معاينة المعرض' : lang === 'de' ? 'Galerie ansehen' : 'View Gallery',
      action: () => {
        setSelectedCategory('all');
        setActiveTab('gallery');
      },
      accentBg: 'bg-amber-500/10',
      accentColor: 'text-amber-700 dark:text-amber-400',
      borderHover: 'hover:border-amber-500'
    }
  ];

  return (
    <div className="space-y-0 pb-16">
      
      {/* 1. Hero Section (Title, Hadith, Memorial Image, About Waqf, Search & Quick Links) */}
      <HeroSection />

      {/* 2. Navigation Hub / Content Portals (بوابات الانتقال المباشر لأقسام ومواد الوقف) */}
      <section className="py-12 sm:py-16 border-b editorial-border bg-white/60 dark:bg-[#181514]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C5A021]/15 border border-[#C5A021]/30 text-[#C5A021] text-xs font-bold uppercase tracking-wider rounded-full shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A021]" />
              <span>{lang === 'ar' ? 'بوابات محتوى الوقف' : lang === 'de' ? 'Waqf-Themenportale' : 'Waqf Navigation Hub'}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial italic">
              {lang === 'ar' ? '🧭 الانتقال إلى أقسام ومكتبات الوقف' : lang === 'de' ? '🧭 Zu den Fachbereichen & Bibliotheken' : 'Explore Waqf Sections & Libraries'}
            </h2>
            <p className="text-xs sm:text-sm text-[#221F1D]/70 dark:text-[#FAF7EE]/70 font-sans leading-relaxed">
              {lang === 'ar'
                ? 'اختر القسم الذي ترغب في تصفحه، جميع المواد متاحة مجاناً لوجه الله تعالى بصيغ متعددة'
                : lang === 'de'
                ? 'Wählen Sie einen Bereich zum Durchstöbern. Alle Materialien sind als freier Waqf kostenlos zugänglich.'
                : 'Select the section you wish to explore. All materials are freely accessible.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {portals.map((portal, index) => {
              const Icon = portal.icon;
              return (
                <motion.div
                  key={portal.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  onClick={portal.action}
                  className={`group p-6 bg-white/85 dark:bg-[#1f1c1b]/85 border ${
                    portal.highlight
                      ? 'border-[#C5A021] ring-1 ring-[#C5A021]/30 shadow-md'
                      : 'editorial-border'
                  } ${portal.borderHover} rounded-2xl transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-5 shadow-xs hover:shadow-lg hover:-translate-y-1.5 backdrop-blur-xs relative overflow-hidden`}
                >
                  {portal.highlight && (
                    <div className="absolute top-0 end-0 bg-[#C5A021] text-slate-950 text-[10px] font-black px-3 py-1 rounded-bl-xl shadow-2xs">
                      {lang === 'ar' ? 'شامل لكافة المواد' : lang === 'de' ? 'Gesamtübersicht' : 'All-in-One'}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${portal.accentBg} ${portal.accentColor} group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-mono font-bold px-2.5 py-1 bg-stone-100 dark:bg-stone-800 text-[#221F1D]/80 dark:text-[#FAF7EE]/80 rounded-lg">
                        {portal.count} {portal.countLabel}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold font-serif-editorial text-[#221F1D] dark:text-[#FAF7EE] group-hover:text-[#C5A021] transition-colors">
                      {portal.title}
                    </h3>

                    <p className="text-xs text-[#221F1D]/70 dark:text-[#FAF7EE]/70 leading-relaxed font-sans line-clamp-3">
                      {portal.subtitle}
                    </p>
                  </div>

                  <div className={`pt-4 border-t editorial-border flex items-center justify-between text-xs font-bold ${
                    portal.highlight ? 'text-[#C5A021]' : 'text-[#221F1D] dark:text-[#FAF7EE] group-hover:text-[#C5A021]'
                  }`}>
                    <span>{portal.buttonText}</span>
                    <ArrowIcon className="w-4 h-4 group-hover:-translate-x-1.5 rtl:group-hover:-translate-x-1.5 ltr:group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Quick Banner to Biography */}
          <div className="p-5 sm:p-6 bg-radial from-[#C5A021]/15 to-[#C5A021]/5 border border-[#C5A021]/40 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-center sm:text-start">
              <div className="w-11 h-11 rounded-xl bg-[#C5A021] text-slate-950 flex items-center justify-center shrink-0 shadow-2xs">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold font-serif-editorial text-[#221F1D] dark:text-[#FAF7EE]">
                  {lang === 'ar' ? 'سيرة الفقيدة الدكتورة أبرار بن رمضان ورؤية الوقف' : lang === 'de' ? 'Biografie von Dr. Abrar Ben Ramadan & Stiftungsvision' : 'Biography of the Late Dr. Abrar Ben Ramadan & Waqf Mission'}
                </h3>
                <p className="text-xs text-[#221F1D]/70 dark:text-[#FAF7EE]/70 mt-0.5">
                  {lang === 'ar' ? 'محطات المسيرة العلمية في جراحة الأعصاب، وتأسيس الرابطة الإسلامية للطلاب في ألمانيا' : lang === 'de' ? 'Ihr wissenschaftlicher Weg in der Neurochirurgie und die Gründung der Muslimischen Hochschulgruppe in Deutschland' : 'Her medical career in neurosurgery and founding the Muslim Student Association in Germany'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('about')}
              className="shrink-0 px-5 py-2.5 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer rounded-xl transition-all shadow-xs flex items-center gap-2"
            >
              <span>{lang === 'ar' ? 'قراءة السيرة العطرة' : lang === 'de' ? 'Biografie lesen' : 'Read Biography'}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </section>

      {/* 3. Waqf Departments Cards */}
      <WaqfDepartments />

      {/* 4. Biography & Memory Section */}
      <BiographySection />

      {/* 5. Dua for the Deceased & Interactive Dua Wall */}
      <DuaSection />

    </div>
  );
};
