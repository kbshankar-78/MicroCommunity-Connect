import React from 'react';
import { Play, Smartphone, Monitor } from 'lucide-react';

export default function VideoVisualCanvas({
  video,
  community,
  isPlaying = false,
  compact = false,
  hideMeta = false
}) {
  const motif = video.visualMotif || 'kolam';

  const bgStyles = {
    villupattu: 'from-[#285930] via-[#3a7d44] to-[#df6d14]',
    kolam: 'from-[#3a7d44] via-[#518f58] to-[#9dc08b]',
    indigo: 'from-[#1e3f28] via-[#3a7d44] to-[#2c5e3b]',
    sketch: 'from-[#5a7d56] via-[#9dc08b] to-[#df6d14]',
    poetry: 'from-[#df6d14] via-[#7c4d25] to-[#285930]',
    botany: 'from-[#3a7d44] to-[#9dc08b]',
    vinyl: 'from-[#233827] via-[#3a7d44] to-[#df6d14]'
  };

  const gradient = bgStyles[motif] || bgStyles.kolam;

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center overflow-hidden select-none text-cream`}
    >
      {/* Decorative Geometric Cultural SVG Overlay */}
      <svg
        className={`absolute inset-0 w-full h-full opacity-25 ${isPlaying ? 'animate-pulse' : ''}`}
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="72" stroke="#f8f5e9" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="100" cy="100" r="46" stroke="#df6d14" strokeWidth="2" />
        <path d="M100 20 L180 100 L100 180 L20 100 Z" stroke="#f8f5e9" strokeWidth="1.2" />
      </svg>

      {!hideMeta && (
        <>
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-cream">
            {video.orientation === 'portrait' ? (
              <>
                <Smartphone className="w-3 h-3 text-terracotta" />
                <span>9:16 Portrait</span>
              </>
            ) : (
              <>
                <Monitor className="w-3 h-3 text-sage" />
                <span>16:9 Landscape</span>
              </>
            )}
          </div>
          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-[11px] font-mono font-bold text-cream">
            {video.duration}
          </div>
        </>
      )}

      {/* Center Play Emblem */}
      <div
        className={`z-10 flex flex-col items-center text-center px-4 ${
          compact ? 'scale-90' : ''
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-cream/95 text-forest-dark flex items-center justify-center shadow-lg mb-2">
          <Play className="w-5 h-5 fill-forest-dark ml-0.5" />
        </div>
        {!compact && (
          <span className="text-[11px] font-semibold uppercase tracking-widest text-cream/90 bg-black/30 px-2.5 py-0.5 rounded-full">
            {community?.category || 'Micro-Community'}
          </span>
        )}
      </div>
    </div>
  );
}
