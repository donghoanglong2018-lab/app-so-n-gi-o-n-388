import React, { useState } from 'react';
import { 
  UserCheck, 
  ShieldCheck, 
  KeyRound, 
  Award, 
  Users, 
  Check, 
  Mail, 
  Phone, 
  Briefcase, 
  Building 
} from 'lucide-react';
import { UserProfile, UserRole, AppSettings } from '../types';

interface AccountViewProps {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  settings: AppSettings;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  setUser,
  settings,
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [fullName, setFullName] = useState<string>(user.fullName);
  const [email, setEmail] = useState<string>(user.email);
  const [phone, setPhone] = useState<string>(user.phone);
  const [assignedClass, setAssignedClass] = useState<string>(user.assignedClass);

  const rolesConfig: { role: UserRole; title: string; desc: string; permissions: string[] }[] = [
    {
      role: 'ADMIN',
      title: 'Quản trị viên hệ thống',
      desc: 'Toàn quyền cấu hình hệ thống, quản lý cơ sở dữ liệu và người dùng.',
      permissions: ['Toàn quyền hệ thống', 'Quản trị người dùng & phân quyền', 'Sao lưu & Phục hồi dữ liệu']
    },
    {
      role: 'PRINCIPAL',
      title: 'Ban giám hiệu (Hiệu trưởng / Phó HT)',
      desc: 'Chỉ đạo phát triển CT nhà trường, phê duyệt kế hoạch năm học và thẩm định giáo án.',
      permissions: ['Phê duyệt KHGD toàn trường', 'Thẩm định giáo án giáo viên', 'Đánh giá chất lượng chuyên môn']
    },
    {
      role: 'HEAD_OF_DEPARTMENT',
      title: 'Tổ trưởng chuyên môn',
      desc: 'Hướng dẫn sinh hoạt chuyên môn, điều phối kế hoạch khối và hỗ trợ giáo viên.',
      permissions: ['Duyệt kế hoạch tổ / khối', 'Sinh hoạt chuyên môn nghiên cứu bài học', 'Hướng dẫn kỹ năng sư phạm']
    },
    {
      role: 'TEACHER',
      title: 'Giáo viên mầm non',
      desc: 'Trực tiếp thiết kế giáo án, xây dựng kế hoạch lớp học, tổ chức hoạt động và đánh giá trẻ.',
      permissions: ['Soạn giáo án AI 388', 'Lập kế hoạch tháng / tuần / ngày', 'Quản lý hồ sơ lớp học & đánh giá trẻ']
    },
  ];

  const handleSwitchRole = (newRole: UserRole) => {
    const rConfig = rolesConfig.find(r => r.role === newRole);
    setUser(prev => ({
      ...prev,
      role: newRole,
      roleTitle: rConfig?.title || 'Giáo viên',
    }));
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setUser(prev => ({
      ...prev,
      fullName,
      email,
      phone,
      assignedClass,
    }));
    setIsEditing(false);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Title section */}
      <div className="rounded-3xl bg-slate-900/90 border-2 border-pink-500/40 p-6 sm:p-8 space-y-4 glow-border-pink">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-pink-400">Phân quyền & Hồ sơ</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-pink-950 text-pink-300 border border-pink-800">
                4 Cấp Phân Quyền
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">TÀI KHOẢN & PHÂN QUYỀN HỆ THỐNG</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Quản lý vai trò chuyên môn theo đúng phân cấp quản lý giáo dục mầm non Việt Nam.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700">
            <img 
              src={user.avatarUrl} 
              alt={user.fullName}
              className="w-12 h-12 rounded-full object-cover border-2 border-amber-400"
            />
            <div className="text-left">
              <h3 className="text-sm font-black text-white">{user.fullName}</h3>
              <p className="text-xs text-amber-400 font-semibold">{user.roleTitle}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Role Switching Matrix */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-amber-400" />
            <span>Chuyển đổi Vai trò Chuyên môn (Kiểm tra Phân quyền)</span>
          </h3>
          <span className="text-xs text-slate-400">Nhấn vào thẻ vai trò để chuyển quyền</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rolesConfig.map((r) => {
            const isCurrent = user.role === r.role;
            return (
              <div
                key={r.role}
                id={`role-card-${r.role}`}
                onClick={() => handleSwitchRole(r.role)}
                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between space-y-3 ${
                  isCurrent
                    ? 'bg-gradient-to-br from-pink-950/80 to-slate-900 border-pink-400 shadow-xl shadow-pink-500/20 scale-[1.02]'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-xl ${isCurrent ? 'bg-pink-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-pink-500/20 text-pink-300 border border-pink-500/50">
                        Đang chọn
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-white text-base">{r.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{r.desc}</p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Quyền hạn:</p>
                  {r.permissions.map((p, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span className="truncate">{p}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* User Profile Details Form */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-cyan-400" />
              <span>Thông tin Cá nhân Giáo viên</span>
            </h3>
            <p className="text-xs text-slate-400">Thông tin này được hiển thị tự động trên góc ký tên giáo án và kế hoạch.</p>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer"
          >
            {isEditing ? 'Hủy bỏ' : 'Chỉnh sửa'}
          </button>
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300 uppercase">Họ và tên:</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300 uppercase">Email:</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300 uppercase">Số điện thoại:</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300 uppercase">Lớp phụ trách:</label>
              <input
                type="text"
                value={assignedClass}
                onChange={(e) => setAssignedClass(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl font-bold text-sm bg-pink-500 hover:bg-pink-400 text-slate-950 shadow-md cursor-pointer"
              >
                Lưu thông tin
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-500">Họ và tên</span>
              <p className="font-bold text-white">{user.fullName}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-500">Email liên hệ</span>
              <p className="font-bold text-white truncate">{user.email}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-500">Số điện thoại</span>
              <p className="font-bold text-white">{user.phone}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-500">Lớp phụ trách</span>
              <p className="font-bold text-white">{user.assignedClass}</p>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
