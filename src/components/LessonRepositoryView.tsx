import React, { useState } from 'react';
import { 
  FolderArchive, 
  Search, 
  Filter, 
  FileDown, 
  Trash2, 
  Copy, 
  Eye, 
  FileEdit, 
  Calendar, 
  Clock, 
  Sparkles, 
  Plus, 
  Layers, 
  Award,
  Tag
} from 'lucide-react';
import { LessonPlan, AgeGroup, ActivityType, AppSettings } from '../types';
import { AGE_GROUPS_CONFIG } from '../services/curriculumData';
import { exportLessonPlanToDocx } from '../services/docxExport';

interface LessonRepositoryViewProps {
  lessons: LessonPlan[];
  onSelectLesson: (lesson: LessonPlan) => void;
  onDeleteLesson: (id: string) => void;
  onCloneLesson: (lesson: LessonPlan) => void;
  onCreateNew: () => void;
  settings: AppSettings;
}

export const LessonRepositoryView: React.FC<LessonRepositoryViewProps> = ({
  lessons,
  onSelectLesson,
  onDeleteLesson,
  onCloneLesson,
  onCreateNew,
  settings,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterAge, setFilterAge] = useState<string>('ALL');
  const [filterFormat, setFilterFormat] = useState<string>('ALL');

  const filteredLessons = lessons.filter((l) => {
    const matchesSearch = 
      l.lessonName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.mainTheme.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.subTheme.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.teacherName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesAge = filterAge === 'ALL' || l.ageGroup === filterAge;
    const matchesFormat = filterFormat === 'ALL' || l.planFormat === filterFormat;

    return matchesSearch && matchesAge && matchesFormat;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header bar */}
      <div className="rounded-3xl bg-slate-900/90 border-2 border-purple-500/40 p-6 sm:p-8 space-y-4 glow-border-purple">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Kho dữ liệu số</span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-950 text-purple-300 border border-purple-800">
                {lessons.length} Giáo án
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">KHO GIÁO ÁN MẦM NON 388</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Quản lý, tìm kiếm, nhân bản, chỉnh sửa và tải về các giáo án đạt chuẩn chuyên môn cấp tỉnh.
            </p>
          </div>

          <button
            id="btn-repo-create-new"
            onClick={onCreateNew}
            className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:from-amber-300 hover:to-orange-400 shadow-lg shadow-orange-500/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Soạn giáo án mới</span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
          
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm theo tên bài dạy, chủ đề, giáo viên..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-purple-400 placeholder-slate-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={filterAge}
              onChange={(e) => setFilterAge(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-purple-400"
            >
              <option value="ALL">Tất cả độ tuổi</option>
              {AGE_GROUPS_CONFIG.map((a) => (
                <option key={a.id} value={a.id}>{a.label}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={filterFormat}
              onChange={(e) => setFilterFormat(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-purple-400"
            >
              <option value="ALL">Tất cả hình thức</option>
              <option value="khong-du-an">Không theo dự án</option>
              <option value="theo-du-an">Theo dự án (STEAM)</option>
            </select>
          </div>

        </div>
      </div>

      {/* Lesson List Cards Grid */}
      {filteredLessons.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
          <FolderArchive className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-300">Không tìm thấy giáo án nào</h3>
          <p className="text-xs text-slate-500">Hãy thử tìm kiếm với từ khóa khác hoặc bấm nút Soạn giáo án mới.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLessons.map((lesson) => (
            <div
              key={lesson.id}
              id={`lesson-card-${lesson.id}`}
              className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-400/80 p-5 space-y-4 shadow-lg hover:shadow-purple-950/30 transition-all duration-200 flex flex-col justify-between group"
            >
              <div className="space-y-3">
                
                {/* Badges */}
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                    {lesson.ageGroupLabel}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                    lesson.planFormat === 'theo-du-an' 
                      ? 'bg-amber-950 text-amber-300 border border-amber-800' 
                      : 'bg-slate-800 text-slate-300'
                  }`}>
                    {lesson.planFormat === 'theo-du-an' ? 'STEAM' : 'Tiêu chuẩn'}
                  </span>
                </div>

                {/* Lesson Title */}
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white group-hover:text-amber-300 transition-colors line-clamp-2">
                    {lesson.lessonName}
                  </h3>
                  <p className="text-xs text-cyan-400 font-medium mt-0.5">
                    Lĩnh vực: {lesson.activityTypeLabel}
                  </p>
                </div>

                {/* Meta details */}
                <div className="space-y-1 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
                  <p className="truncate"><span className="text-slate-500">Chủ đề:</span> {lesson.mainTheme} - {lesson.subTheme}</p>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-amber-400" /> {lesson.duration}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-purple-400" /> {lesson.teachingDate}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 font-medium">GV: {lesson.teacherName}</p>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                
                <button
                  onClick={() => onSelectLesson(lesson)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Xem & Sửa</span>
                </button>

                <button
                  onClick={() => exportLessonPlanToDocx(lesson, settings)}
                  className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all cursor-pointer"
                  title="Tải file Word (.docx)"
                >
                  <FileDown className="w-4 h-4 text-blue-400" />
                </button>

                <button
                  onClick={() => onCloneLesson(lesson)}
                  className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all cursor-pointer"
                  title="Sao chép giáo án"
                >
                  <Copy className="w-4 h-4 text-amber-400" />
                </button>

                <button
                  onClick={() => {
                    if (window.confirm(`Bạn có chắc chắn muốn xóa giáo án "${lesson.lessonName}" không?`)) {
                      onDeleteLesson(lesson.id);
                    }
                  }}
                  className="p-2 rounded-xl text-rose-400 hover:text-rose-300 bg-rose-950/40 hover:bg-rose-950/80 border border-rose-900 transition-all cursor-pointer"
                  title="Xóa giáo án"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
