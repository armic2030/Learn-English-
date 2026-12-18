import React from 'react';
import {
  Compass,
  BookMarked,
  GraduationCap,
  Puzzle,
  LineChart,
  Award,
  MessagesSquare,
} from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const tabs = [
    { id: 'units', label: 'الوحدات', icon: Compass },
    { id: 'vocabulary', label: 'المفردات', icon: BookMarked },
    { id: 'dialogues', label: 'محادثات', icon: MessagesSquare },
    { id: 'functions-lab', label: 'الأساليب', icon: GraduationCap },
    { id: 'exams', label: 'الامتحانات', icon: Award },
    { id: 'dashboard', label: 'التقرير', icon: LineChart },
  ];

  return (
    <nav
      className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1 py-1 flex items-center justify-around shadow-lg"
      aria-label="التنقل السريع للهاتف"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all min-w-[56px] min-h-[44px] cursor-pointer ${
              isActive
                ? 'text-indigo-600 font-black'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div
              className={`p-1 rounded-lg transition-colors ${
                isActive ? 'bg-indigo-50 text-indigo-600' : ''
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-medium">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
