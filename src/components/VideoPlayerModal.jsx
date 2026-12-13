import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Heart,
  Star,
  MessageSquare,
  Send,
  Volume2,
  VolumeX,
  MapPin,
  Share2,
  Subtitles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { CAPTION_LANGUAGES } from '../data/seedData';
import VideoVisualCanvas from './VideoVisualCanvas';

export default function VideoPlayerModal({
  video,
  community,
  isInterested,
  onToggleInterested,
  onRateVideo,
  onAddComment,
  onOpenChannel,
  captionsEnabled,
  captionLanguage,
  onToggleCaptions,
  onCaptionLanguageChange,
  onNavigateReel,
  canNavigateReel,
  onClose,
  showToast
}) {
  const [commentText, setCommentText] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [soundActive, setSoundActive] = useState(false);
  const audioCtxRef = useRef(null);
  const videoRef = useRef(null);
  const reelStageRef = useRef(null);
  const timerRef = useRef(null);
  const wheelNavTimeRef = useRef(0);
  const touchStartYRef = useRef(null);
  const [captionSources, setCaptionSources] = useState([]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const sources = Object.entries(video?.captionTracks || {}).map(([code, content]) => {
      const language = CAPTION_LANGUAGES.find((item) => item.code === code);
      return {
        code,
        label: language?.label || code,
        src: URL.createObjectURL(new Blob([content], { type: 'text/vtt' }))
      };
    });
    setCaptionSources(sources);
    return () => sources.forEach((source) => URL.revokeObjectURL(source.src));
  }, [video?.id, video?.captionTracks]);

  useEffect(() => {
    const media = videoRef.current;
    if (!media) return;
    Array.from(media.textTracks).forEach((track) => {
      track.mode =
        captionsEnabled && track.language === captionLanguage ? 'showing' : 'disabled';
    });
  }, [video?.id, captionSources, captionsEnabled, captionLanguage]);

  useEffect(() => {
    setCommentText('');
    setUserRating(0);
    setSoundActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }, [video?.id]);

  useEffect(() => {
    if (video?.orientation !== 'portrait' || !canNavigateReel) return undefined;
    const handleKeyDown = (event) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      ) {
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        event.preventDefault();
        onNavigateReel(1);
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        event.preventDefault();
        onNavigateReel(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [video?.orientation, canNavigateReel, onNavigateReel]);

  useEffect(() => {
    const stage = reelStageRef.current;
    if (video?.orientation !== 'portrait' || !canNavigateReel || !stage) return undefined;
    const handleWheel = (event) => {
      if (Math.abs(event.deltaY) < 20 || Date.now() - wheelNavTimeRef.current < 600) return;
      event.preventDefault();
      wheelNavTimeRef.current = Date.now();
      onNavigateReel(event.deltaY > 0 ? 1 : -1);
    };
    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, [video?.orientation, canNavigateReel, onNavigateReel]);

  if (!video || !community) return null;

  const toggleFolkAudioPreview = () => {
    if (soundActive) {
      setSoundActive(false);
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    setSoundActive(true);
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current && AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      const notes = video.notes || [220, 261.63, 329.63, 392.0];
      let idx = 0;
      const playStep = () => {
        if (!audioCtxRef.current) return;
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[idx % notes.length], audioCtxRef.current.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtxRef.current.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0008, audioCtxRef.current.currentTime + 0.75);
        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);
        osc.start();
        osc.stop(audioCtxRef.current.currentTime + 0.8);
        idx++;
      };
      playStep();
      timerRef.current = setInterval(playStep, 820);
    } catch {
      // Visual playback continues
    }
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(video.id, commentText.trim());
    setCommentText('');
  };

  const handleRating = (star) => {
    setUserRating(star);
    onRateVideo(video.id, star);
  };

  const handleReelTouchEnd = (event) => {
    if (video.orientation !== 'portrait' || !canNavigateReel || touchStartYRef.current === null) {
      return;
    }
    const deltaY = touchStartYRef.current - event.changedTouches[0].clientY;
    touchStartYRef.current = null;
    if (Math.abs(deltaY) > 50) onNavigateReel(deltaY > 0 ? 1 : -1);
  };

  const activeCaption = CAPTION_LANGUAGES.find((language) => language.code === captionLanguage);
  const selectedCaptionAvailable = captionSources.some(
    (source) => source.code === captionLanguage
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-cream border-2 border-sage rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Top Modal Header */}
        <div className="sticky top-0 z-20 bg-cream/95 backdrop-blur-md px-6 py-3.5 border-b border-sage/50 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2.5 py-0.5 rounded-full bg-forest text-cream text-[11px] font-bold shrink-0">
              {video.orientation === 'portrait' ? '9:16 Portrait' : '16:9 Landscape'}
            </span>
            <h3 className="font-bold text-sm sm:text-base text-forest-dark truncate">{video.title}</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              if (timerRef.current) clearInterval(timerRef.current);
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white border border-sage flex items-center justify-center text-slate-700 hover:bg-terracotta hover:text-cream transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid lg:grid-cols-12 gap-6">
          {/* Left: Video Stage & Community Action Bar */}
          <div className="lg:col-span-7 space-y-4">
            <div
              ref={reelStageRef}
              onTouchStart={(event) => {
                touchStartYRef.current = event.touches[0].clientY;
              }}
              onTouchEnd={handleReelTouchEnd}
              style={
                video.orientation === 'portrait'
                  ? { height: 'min(72vh, 640px)', width: 'min(40.5vh, 360px)' }
                  : undefined
              }
              className={`relative w-full rounded-2xl overflow-hidden border-2 border-forest shadow-md mx-auto ${
                video.orientation === 'landscape' ? 'h-[320px] sm:h-[360px]' : 'max-w-full'
              }`}
            >
              {video.customVideoUrl ? (
                <video
                  key={video.id}
                  ref={videoRef}
                  src={video.customVideoUrl}
                  controls
                  autoPlay
                  muted={video.orientation === 'portrait'}
                  playsInline
                  className="w-full h-full object-cover bg-black"
                >
                  {captionSources.map((source) => (
                    <track
                      key={source.code}
                      kind="captions"
                      src={source.src}
                      srcLang={source.code}
                      label={source.label}
                      onLoad={() => {
                        const media = videoRef.current;
                        if (!media) return;
                        Array.from(media.textTracks).forEach((track) => {
                          track.mode =
                            captionsEnabled && track.language === captionLanguage
                              ? 'showing'
                              : 'disabled';
                        });
                      }}
                    />
                  ))}
                </video>
              ) : (
                <div
                  onClick={toggleFolkAudioPreview}
                  className="w-full h-full cursor-pointer"
                  aria-label={soundActive ? 'Pause folk audio preview' : 'Play folk audio preview'}
                >
                  <VideoVisualCanvas video={video} community={community} isPlaying={soundActive} />
                </div>
              )}

              {video.orientation === 'portrait' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenChannel(community.id);
                    }}
                    className="absolute bottom-3 left-3 right-14 truncate rounded-full bg-black/60 px-3 py-1.5 text-left text-xs font-bold text-white backdrop-blur-sm"
                  >
                    {community.name}
                  </button>
                  {canNavigateReel && (
                    <div className="absolute right-2 top-1/2 flex -translate-y-1/2 flex-col gap-2">
                      <button
                        type="button"
                        aria-label="Previous reel"
                        onClick={() => onNavigateReel(-1)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
                      >
                        <ChevronUp className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next reel"
                        onClick={() => onNavigateReel(1)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
                      >
                        <ChevronDown className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sage/60 bg-white px-3 py-2.5">
              <button
                type="button"
                onClick={onToggleCaptions}
                aria-pressed={captionsEnabled}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  captionsEnabled ? 'bg-forest text-cream' : 'bg-cream text-forest-dark'
                }`}
              >
                <Subtitles className="h-4 w-4" />
                CC {captionsEnabled ? 'On' : 'Off'}
              </button>
              <select
                aria-label="Caption language"
                value={captionLanguage}
                onChange={(event) => onCaptionLanguageChange(event.target.value)}
                className="rounded-lg border border-sage bg-cream px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                {CAPTION_LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.label}
                  </option>
                ))}
              </select>
              {captionsEnabled && (
                <span role="status" className="text-[11px] text-slate-500">
                  {selectedCaptionAvailable
                    ? `${activeCaption?.label} captions enabled`
                    : `No ${activeCaption?.label || 'selected language'} captions for this video`}
                </span>
              )}
            </div>

            {!video.customVideoUrl && (
              <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-xl border border-sage/60 text-xs">
                <span className="text-slate-600">
                  Interactive Acoustic Folk Preview ({soundActive ? 'Playing ambient chime' : 'Click to listen'})
                </span>
                <button
                  type="button"
                  onClick={toggleFolkAudioPreview}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest text-cream font-bold"
                >
                  {soundActive ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{soundActive ? 'Mute Audio' : 'Play Folk Audio'}</span>
                </button>
              </div>
            )}

            {/* Community Channel Strip + Interested Honor Button */}
            <div className="bg-white rounded-2xl border border-sage p-4 flex flex-wrap items-center justify-between gap-4">
              <div
                onClick={() => {
                  onClose();
                  onOpenChannel(community.id);
                }}
                className="cursor-pointer group"
              >
                <div className="font-display font-bold text-base text-forest-dark group-hover:text-terracotta transition">
                  {community.name}
                </div>
                <div className="text-xs text-slate-600 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-forest" /> {community.locationText}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleInterested(community.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition shadow-sm ${
                    isInterested
                      ? 'bg-terracotta text-cream'
                      : 'bg-cream border-2 border-terracotta text-terracotta hover:bg-terracotta/10'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isInterested ? 'fill-cream' : ''}`} />
                  <span>
                    {isInterested ? 'Interested ✓' : 'Interested'} ({community.interestedCount})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => showToast('Community video link copied to clipboard!')}
                  className="p-2 rounded-full bg-cream border border-sage text-slate-700 hover:bg-sage/25"
                  title="Share Video"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Description & Star Rating Box (Feeds Community Studio Best/Least Rated Stats) */}
            <div className="bg-white rounded-2xl border border-sage p-4 space-y-3">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{video.description}</p>

              <div className="pt-3 border-t border-sage/40 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold text-forest-dark">
                  Honor &amp; Rate This Performance (Updates Community Studio):
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRating(star)}
                      className="p-1 hover:scale-110 transition"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= (userRating || Math.round(video.rating))
                            ? 'text-terracotta fill-terracotta'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-slate-700">
                    {video.rating} ★ ({video.ratingCount} ratings)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Comments & Community Head Replies */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-sage p-4 flex flex-col justify-between max-h-[560px]">
            <div className="space-y-3 overflow-y-auto pr-1">
              <div className="flex items-center gap-2 pb-2 border-b border-sage/40">
                <MessageSquare className="w-4 h-4 text-forest" />
                <h4 className="font-bold text-sm text-forest-dark">
                  Audience Reflections ({video.comments.length})
                </h4>
              </div>

              {video.comments.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Be the first to share encouragement or ask a craft question!
                </p>
              ) : (
                video.comments.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-cream border border-sage/40 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-forest-dark">{c.user}</span>
                      <span className="text-slate-500">{c.time}</span>
                    </div>
                    <p className="text-xs text-slate-800">{c.text}</p>
                    {c.reply && (
                      <div className="pl-3 border-l-2 border-terracotta text-[11px] text-slate-700 bg-white/70 p-2 rounded-r-lg">
                        <span className="font-bold text-terracotta block">
                          Community Head Reply:
                        </span>
                        {c.reply}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleCommentSubmit} className="mt-4 pt-3 border-t border-sage/40 flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a thoughtful comment..."
                className="flex-1 px-3 py-2 rounded-xl bg-cream border border-sage text-xs focus:outline-none focus:border-forest"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-forest hover:bg-forest-dark text-cream text-xs font-bold flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
