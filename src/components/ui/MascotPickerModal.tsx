import React, { useMemo, useState } from 'react';
import { Check, Search, Sparkles, X } from 'lucide-react';
import {
  MASCOT_GUILDS,
  MASCOT_GUILD_MAP,
  MASCOTS,
  resolveMascot,
  type MascotGuildId,
} from '../../data/mascots.ts';
import { playCorrectSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { DuoButton } from './DuoButton.tsx';

interface MascotPickerModalProps {
  onClose: () => void;
}

type GuildFilter = 'all' | MascotGuildId;

export const MascotPickerModal: React.FC<MascotPickerModalProps> = ({ onClose }) => {
  const { state, setSelectedMascot } = useAppStore();
  const [previewId, setPreviewId] = useState<string>(state.selectedMascot);
  const [guildFilter, setGuildFilter] = useState<GuildFilter>('all');
  const [query, setQuery] = useState('');

  const previewMascot = resolveMascot(previewId);
  const previewGuild = MASCOT_GUILD_MAP[previewMascot.guild];

  const filteredMascots = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MASCOTS.filter((m) => {
      if (guildFilter !== 'all' && m.guild !== guildFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.speciesVi.toLowerCase().includes(q) ||
        m.titleVi.toLowerCase().includes(q)
      );
    });
  }, [guildFilter, query]);

  const handleConfirm = () => {
    setSelectedMascot(previewMascot.id);
    playCorrectSound(state.soundEnabled);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-sm p-0 sm:p-4">
      <div className="relative flex flex-col w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-t-3xl sm:rounded-3xl bg-slate-50 dark:bg-[#0E1726] border-2 border-slate-200 dark:border-slate-700 shadow-2xl animate-pop">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#58CC02] to-emerald-600 text-white">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-6 w-6 text-amber-200" />
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider opacity-90">
                Chọn Linh Vật Đồng Hành
              </div>
              <h2 className="text-lg sm:text-xl font-black">50 Linh Vật Biệt Đội PyHero</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng chọn linh vật"
            className="h-9 w-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nội dung cuộn */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Spotlight linh vật đang xem */}
          <div
            style={{ borderColor: previewMascot.accentColor }}
            className="rounded-3xl border-2 bg-white dark:bg-[#131F2E] p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]"
          >
            <div
              style={{ backgroundColor: previewMascot.bgTint }}
              className="h-28 w-28 sm:h-32 sm:w-32 shrink-0 rounded-3xl flex items-center justify-center p-2 shadow-inner"
            >
              <img
                src={previewMascot.imageSrc}
                alt={`${previewMascot.name} - ${previewMascot.speciesVi}`}
                className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(15,23,42,0.2)] animate-float select-none"
              />
            </div>

            <div className="text-center sm:text-left space-y-1.5 flex-1">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <span
                  style={{ backgroundColor: previewMascot.accentColor }}
                  className="rounded-xl px-3 py-0.5 text-xs font-black uppercase text-white"
                >
                  {previewGuild.label} • {previewMascot.speciesVi}
                </span>
                {state.selectedMascot === previewMascot.id && (
                  <span className="rounded-xl bg-emerald-100 dark:bg-emerald-950 px-2.5 py-0.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
                    Đang đồng hành
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {previewMascot.name}{' '}
                <span className="text-sm sm:text-base font-extrabold text-slate-500 dark:text-slate-400">
                  — {previewMascot.titleVi}
                </span>
              </h3>
              <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
                {previewMascot.bioVi}
              </p>
              <p className="text-xs font-extrabold italic text-emerald-700 dark:text-emerald-300">
                “{previewMascot.quoteVi}”
              </p>
            </div>
          </div>

          {/* Thanh tìm kiếm & lọc 5 Biệt đội */}
          <div className="space-y-2.5">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên linh vật (ví dụ: Capu, Axo, Byte, Mochi, Kitsu...)"
                className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] pl-10 pr-4 py-2.5 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#58CC02]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setGuildFilter('all')}
                className={`rounded-xl border-2 px-3 py-1.5 text-xs font-black transition-all cursor-pointer ${
                  guildFilter === 'all'
                    ? 'bg-emerald-50 border-[#58CC02] text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-400 dark:text-emerald-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-[#131F2E] dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                Tất cả ({MASCOTS.length})
              </button>
              {MASCOT_GUILDS.map((guild) => {
                const active = guildFilter === guild.id;
                const count = MASCOTS.filter((m) => m.guild === guild.id).length;
                return (
                  <button
                    key={guild.id}
                    type="button"
                    onClick={() => setGuildFilter(guild.id)}
                    style={
                      active
                        ? {
                            borderColor: guild.accentColor,
                            backgroundColor: guild.bgTint,
                            color: guild.accentColor,
                          }
                        : undefined
                    }
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-black transition-all cursor-pointer ${
                      active
                        ? ''
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-[#131F2E] dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {guild.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lưới 50 Linh Vật */}
          {filteredMascots.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 py-8 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
              Không tìm thấy linh vật nào phù hợp với “{query}”.
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3">
              {filteredMascots.map((mascot) => {
                const active = previewMascot.id === mascot.id;
                return (
                  <button
                    key={mascot.id}
                    type="button"
                    onClick={() => setPreviewId(mascot.id)}
                    className={`relative flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-[#58CC02] shadow-[0_4px_0_#46A302] dark:bg-emerald-950/50 dark:border-emerald-400 dark:shadow-[0_4px_0_#064E3B] -translate-y-0.5'
                        : 'bg-white border-slate-200 shadow-[0_3px_0_#E2E8F0] hover:bg-slate-50 dark:bg-[#131F2E] dark:border-slate-700 dark:shadow-[0_3px_0_#090F1A] dark:hover:bg-slate-800'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-[#58CC02] text-white flex items-center justify-center shadow-xs">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                    <div
                      style={{ backgroundColor: mascot.bgTint }}
                      className="h-16 w-16 rounded-2xl p-1.5 flex items-center justify-center"
                    >
                      <img
                        src={mascot.imageSrc}
                        alt={mascot.name}
                        loading="lazy"
                        className="h-full w-full object-contain select-none"
                      />
                    </div>
                    <div className="text-center leading-tight w-full">
                      <div className="text-xs font-black text-slate-900 dark:text-white truncate">
                        {mascot.name}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate">
                        {mascot.speciesVi}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] flex items-center justify-between gap-3">
          <DuoButton type="button" variant="outline" onClick={onClose}>
            Đóng
          </DuoButton>
          <DuoButton type="button" variant="green" size="lg" className="flex-1" onClick={handleConfirm}>
            ĐỒNG HÀNH CÙNG {previewMascot.name.toUpperCase()}!
          </DuoButton>
        </div>
      </div>
    </div>
  );
};
