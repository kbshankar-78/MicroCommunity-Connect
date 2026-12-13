import React, { useState } from 'react';
import {
  Upload,
  BarChart3,
  Heart,
  Star,
  MessageSquare,
  TrendingUp,
  Award,
  AlertCircle,
  Smartphone,
  Monitor,
  Send,
  PlusCircle,
  Images
} from 'lucide-react';
import { CAPTION_LANGUAGES } from '../data/seedData';
import VideoVisualCanvas from './VideoVisualCanvas';

function preparePhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read the selected photo.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Unable to read the selected photo.'));
        return;
      }

      const image = new Image();
      image.onerror = () => reject(new Error('The selected file is not a valid image.'));
      image.onload = () => {
        const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Photo processing is unavailable in this browser.'));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function CommunityStudioView({
  myCommunities,
  videos,
  posts,
  onCreatePost,
  onUploadVideo,
  onReplyComment,
  onOpenCreateCommunity,
  onPlayVideo
}) {
  const [selectedCommId, setSelectedCommId] = useState(myCommunities[0]?.id || '');
  const [studioTab, setStudioTab] = useState('dashboard'); // 'dashboard' | 'upload' | 'comments'

  // Upload Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [orientation, setOrientation] = useState('landscape');
  const [duration, setDuration] = useState('06:15');
  const [tagsText, setTagsText] = useState('');
  const [videoFileUrl, setVideoFileUrl] = useState('');
  const [videoFileName, setVideoFileName] = useState('');
  const [captionLanguage, setCaptionLanguage] = useState(CAPTION_LANGUAGES[0].code);
  const [captionTracks, setCaptionTracks] = useState({});
  const [captionFileNames, setCaptionFileNames] = useState({});
  const [captionError, setCaptionError] = useState('');
  const [postCaption, setPostCaption] = useState('');
  const [postImageData, setPostImageData] = useState('');
  const [postFileName, setPostFileName] = useState('');
  const [postError, setPostError] = useState('');

  // Reply state
  const [replyDrafts, setReplyDrafts] = useState({});

  if (myCommunities.length === 0) {
    return (
      <div className="bg-white rounded-3xl border-2 border-sage p-10 text-center max-w-xl mx-auto space-y-4 shadow-md">
        <h2 className="font-display text-2xl font-bold text-forest-dark">
          You Haven’t Created a Community Yet
        </h2>
        <p className="text-sm text-slate-600">
          Turn your profile into a Community Head to upload both Portrait &amp; Landscape videos and track your community’s performance in Studio.
        </p>
        <button
          type="button"
          onClick={onOpenCreateCommunity}
          className="px-6 py-3 rounded-full bg-terracotta text-cream text-sm font-bold inline-flex items-center gap-2 shadow-md"
        >
          <PlusCircle className="w-4 h-4" /> Create Your Community
        </button>
      </div>
    );
  }

  const activeComm =
    myCommunities.find((c) => c.id === selectedCommId) || myCommunities[0];
  const commVideos = videos.filter((v) => v.communityId === activeComm.id);
  const commPosts = posts.filter((post) => post.communityId === activeComm.id);

  // Studio Analytics Computations
  const totalViews = commVideos.reduce((acc, v) => acc + v.views, 0);
  const totalComments = commVideos.reduce((acc, v) => acc + v.comments.length, 0);
  const avgRating =
    commVideos.length > 0
      ? (
          commVideos.reduce((acc, v) => acc + Number(v.rating), 0) / commVideos.length
        ).toFixed(2)
      : '5.0';

  const sortedByRating = [...commVideos].sort((a, b) => b.rating - a.rating);
  const bestRatedVideo = sortedByRating[0];
  const leastRatedVideo = sortedByRating[sortedByRating.length - 1];

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFileName(file.name);
      setVideoFileUrl(URL.createObjectURL(file));
    }
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (Object.keys(captionTracks).length > 0 && !videoFileUrl) {
      setCaptionError('Select a video file before publishing its caption tracks.');
      return;
    }

    onUploadVideo({
      communityId: activeComm.id,
      title: title.trim(),
      description:
        description.trim() ||
        `Authentic ${orientation} showcase uploaded by ${activeComm.name}.`,
      orientation,
      duration: duration || (orientation === 'portrait' ? '00:55' : '08:30'),
      tags: tagsText
        ? tagsText.split(',').map((t) => t.trim())
        : [activeComm.category, 'MCConnect Original'],
      customVideoUrl: videoFileUrl || null,
      captionTracks
    });

    setTitle('');
    setDescription('');
    setTagsText('');
    setVideoFileUrl('');
    setVideoFileName('');
    setCaptionTracks({});
    setCaptionFileNames({});
    setCaptionError('');
    setStudioTab('dashboard');
  };

  const handleCaptionFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const language = captionLanguage;
    if (!file.name.toLowerCase().endsWith('.vtt')) {
      setCaptionError('Choose a WebVTT (.vtt) caption file.');
      e.target.value = '';
      return;
    }

    try {
      const content = await file.text();
      if (!content.trimStart().startsWith('WEBVTT')) {
        throw new Error('This file does not contain valid WebVTT captions.');
      }
      setCaptionTracks((previous) => ({ ...previous, [language]: content }));
      setCaptionFileNames((previous) => ({ ...previous, [language]: file.name }));
      setCaptionError('');
    } catch (error) {
      setCaptionError(error.message);
    }
    e.target.value = '';
  };

  const handlePostPhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPostImageData('');
    setPostFileName('');
    if (!file.type.startsWith('image/')) {
      setPostError('Choose an image file to create a photo post.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setPostError('Choose a photo smaller than 12 MB.');
      return;
    }

    setPostError('');
    try {
      setPostImageData(await preparePhoto(file));
      setPostFileName(file.name);
    } catch (error) {
      setPostError(error.message);
    }
  };

  const handlePostSubmit = (e) => {
    e.preventDefault();
    if (!postImageData) {
      setPostError('Select a photo before publishing your post.');
      return;
    }
    onCreatePost({
      communityId: activeComm.id,
      caption: postCaption.trim(),
      imageData: postImageData
    });
    setPostCaption('');
    setPostImageData('');
    setPostFileName('');
    setPostError('');
  };

  return (
    <div className="space-y-6">
      {/* Studio Top Banner */}
      <div className="bg-forest text-cream rounded-3xl p-6 sm:p-8 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-sage">
            MCConnect Creator &amp; Community Manager
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Community Studio — {activeComm.name}
          </h1>
          <p className="text-xs text-cream/85 mt-1">
            Track real honors (“Interested”), Best &amp; Least Rated videos, audience comments, and publish Portrait/Landscape videos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {myCommunities.length > 1 && (
            <select
              value={activeComm.id}
              onChange={(e) => setSelectedCommId(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-forest-dark border border-sage text-xs font-bold text-cream"
            >
              {myCommunities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setStudioTab('upload')}
            className="px-4 py-2.5 rounded-full bg-terracotta hover:bg-terracotta/90 text-cream text-xs font-bold flex items-center gap-2 shadow-md"
          >
            <Upload className="w-4 h-4" /> Upload Video
          </button>
        </div>
      </div>

      {/* Studio Sub-Navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'dashboard', label: '📊 Performance & Stats' },
          { id: 'upload', label: '🎬 Upload Portrait / Landscape Video' },
          { id: 'posts', label: `🖼️ Photo Posts (${commPosts.length})` },
          { id: 'comments', label: `💬 Comments & Replies (${totalComments})` }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStudioTab(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              studioTab === tab.id
                ? 'bg-forest text-cream shadow-sm'
                : 'bg-white border border-sage text-slate-700 hover:bg-sage/20'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: STUDIO ANALYTICS DASHBOARD */}
      {studioTab === 'dashboard' && (
        <div className="space-y-6">
          {/* 4 Core KPI Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-sage p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>TOTAL INTERESTED HONORS</span>
                <Heart className="w-4 h-4 text-terracotta fill-terracotta" />
              </div>
              <div className="font-display text-3xl font-bold text-forest-dark mt-2">
                {activeComm.interestedCount}
              </div>
              <div className="text-[11px] text-forest font-semibold mt-1">
                +18% authentic honors this week
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-sage p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>COMMUNITY VIDEO VIEWS</span>
                <TrendingUp className="w-4 h-4 text-forest" />
              </div>
              <div className="font-display text-3xl font-bold text-forest-dark mt-2">
                {totalViews.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                Across {commVideos.length} published videos
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-sage p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>AVERAGE CRAFT RATING</span>
                <Star className="w-4 h-4 text-terracotta fill-terracotta" />
              </div>
              <div className="font-display text-3xl font-bold text-forest-dark mt-2">
                {avgRating} ★
              </div>
              <div className="text-[11px] text-slate-600 mt-1">
                Audience appreciation score
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-sage p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>AUDIENCE COMMENTS</span>
                <MessageSquare className="w-4 h-4 text-forest" />
              </div>
              <div className="font-display text-3xl font-bold text-forest-dark mt-2">
                {totalComments}
              </div>
              <div className="text-[11px] text-terracotta font-semibold mt-1">
                Direct community reflections
              </div>
            </div>
          </div>

          {/* Best Rated vs Least Rated Highlights */}
          {commVideos.length > 0 && (
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border-2 border-forest p-5 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest">
                  <Award className="w-4 h-4" /> Best Rated Video
                </div>
                <h3 className="font-bold text-base text-slate-900 mt-2">
                  {bestRatedVideo.title}
                </h3>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-600">
                  <span className="font-bold text-terracotta">
                    ★ {bestRatedVideo.rating} ({bestRatedVideo.ratingCount} ratings)
                  </span>
                  <span>{bestRatedVideo.views.toLocaleString()} views</span>
                  <span className="uppercase">{bestRatedVideo.orientation}</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-sage p-5 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-terracotta">
                  <AlertCircle className="w-4 h-4" /> Least Rated / Needs Focus
                </div>
                <h3 className="font-bold text-base text-slate-900 mt-2">
                  {leastRatedVideo.title}
                </h3>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-600">
                  <span className="font-bold text-slate-800">
                    ★ {leastRatedVideo.rating} ({leastRatedVideo.ratingCount} ratings)
                  </span>
                  <span>{leastRatedVideo.views.toLocaleString()} views</span>
                  <span className="uppercase">{leastRatedVideo.orientation}</span>
                </div>
              </div>
            </div>
          )}

          {/* Video Performance Table */}
          <div className="bg-white rounded-2xl border border-sage p-5 shadow-sm overflow-x-auto">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-forest" />
              <h3 className="font-display text-lg font-bold text-forest-dark">
                All Published Content Performance
              </h3>
            </div>

            {commVideos.length === 0 ? (
              <p className="text-xs text-slate-600 py-4">
                No videos uploaded yet. Click <strong>Upload Video</strong> above to publish your first Portrait or Landscape video!
              </p>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-sage/60 text-slate-500 uppercase">
                    <th className="py-2.5 pr-4">Video</th>
                    <th className="py-2.5 px-3">Format</th>
                    <th className="py-2.5 px-3">Views</th>
                    <th className="py-2.5 px-3">Rating</th>
                    <th className="py-2.5 px-3">Comments</th>
                    <th className="py-2.5 pl-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage/30">
                  {commVideos.map((v) => (
                    <tr key={v.id} className="hover:bg-cream/60">
                      <td className="py-3 pr-4 font-bold text-slate-900 max-w-xs truncate">
                        {v.title}
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cream border border-sage font-semibold">
                          {v.orientation === 'portrait' ? (
                            <>
                              <Smartphone className="w-3 h-3 text-terracotta" /> 9:16
                            </>
                          ) : (
                            <>
                              <Monitor className="w-3 h-3 text-forest" /> 16:9
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold">{v.views.toLocaleString()}</td>
                      <td className="py-3 px-3 font-bold text-terracotta">★ {v.rating}</td>
                      <td className="py-3 px-3">{v.comments.length}</td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => onPlayVideo(v.id)}
                          className="text-forest font-bold hover:underline"
                        >
                          Watch
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: UPLOAD PORTRAIT & LANDSCAPE VIDEOS */}
      {studioTab === 'upload' && (
        <div className="bg-white rounded-3xl border-2 border-sage p-6 sm:p-8 max-w-3xl shadow-md">
          <h3 className="font-display text-xl font-bold text-forest-dark mb-1">
            Upload Community Video (Portrait or Landscape)
          </h3>
          <p className="text-xs text-slate-600 mb-5">
            Choose whether your craft looks best in <strong>16:9 Landscape</strong> (full performances, tutorials) or <strong>9:16 Portrait</strong> (close-up handwork, dawn timelapses).
          </p>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            {/* Orientation Selector Cards */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`p-4 rounded-2xl border-2 text-left transition ${
                  orientation === 'landscape'
                    ? 'border-forest bg-forest/10'
                    : 'border-sage/50 bg-cream'
                }`}
              >
                <Monitor className="w-6 h-6 text-forest mb-1.5" />
                <div className="font-bold text-sm text-forest-dark">Landscape Video (16:9)</div>
                <div className="text-[11px] text-slate-600">
                  Ideal for full ballads, workshops &amp; documentaries
                </div>
              </button>

              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`p-4 rounded-2xl border-2 text-left transition ${
                  orientation === 'portrait'
                    ? 'border-terracotta bg-terracotta/10'
                    : 'border-sage/50 bg-cream'
                }`}
              >
                <Smartphone className="w-6 h-6 text-terracotta mb-1.5" />
                <div className="font-bold text-sm text-forest-dark">Portrait Video (9:16)</div>
                <div className="text-[11px] text-slate-600">
                  Ideal for vertical craft reels, poetry &amp; close-ups
                </div>
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Video Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Traditional Temple Bell Rhythm & Story Session"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Local Video File (Optional MP4/WebM)
                </label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="w-full text-xs bg-cream border border-sage rounded-xl p-2"
                />
                {videoFileName && (
                  <span className="text-[11px] text-forest font-semibold mt-1 block">
                    Attached: {videoFileName}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Duration</label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="05:40"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Story &amp; Cultural Context
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share the background of this performance or craft..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-sm"
              />
            </div>

            <div className="rounded-2xl border border-sage bg-white p-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Add Closed Captions (Optional WebVTT)
                </label>
                <p className="text-[11px] text-slate-500">
                  Attach a .vtt caption file for each language you have available.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <select
                  aria-label="Caption file language"
                  value={captionLanguage}
                  onChange={(e) => setCaptionLanguage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-cream border border-sage text-xs"
                >
                  {CAPTION_LANGUAGES.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.label}
                    </option>
                  ))}
                </select>
                <input
                  type="file"
                  accept=".vtt,text/vtt"
                  onChange={handleCaptionFileChange}
                  aria-label="Upload WebVTT caption file"
                  className="w-full text-xs bg-cream border border-sage rounded-xl p-2"
                />
              </div>
              {captionError && (
                <p role="alert" className="text-xs font-semibold text-terracotta">
                  {captionError}
                </p>
              )}
              {Object.keys(captionTracks).length > 0 && (
                <p className="text-[11px] font-semibold text-forest">
                  Captions added: {Object.entries(captionFileNames)
                    .map(([code, fileName]) => {
                      const label = CAPTION_LANGUAGES.find(
                        (language) => language.code === code
                      )?.label;
                      return label ? `${label} (${fileName})` : null;
                    })
                    .filter(Boolean)
                    .join(', ')}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Discovery Tags (Comma separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Villupattu, Tamil Heritage, Acoustic"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-sm"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-forest hover:bg-forest-dark text-cream text-xs font-bold flex items-center gap-2 shadow-md"
            >
              <Upload className="w-4 h-4" /> Publish to MCConnect Feed
            </button>
          </form>
        </div>
      )}

      {studioTab === 'posts' && (
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          <form
            onSubmit={handlePostSubmit}
            className="bg-white rounded-3xl border-2 border-sage p-6 sm:p-8 shadow-md space-y-4"
          >
            <div>
              <h3 className="font-display text-xl font-bold text-forest-dark">
                Create a Community Photo Post
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Share a photo to introduce your community, upcoming events, or your work.
              </p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Community Photo *</label>
              <input
                type="file"
                accept="image/*"
                required={!postImageData}
                onChange={handlePostPhotoChange}
                className="w-full text-xs bg-cream border border-sage rounded-xl p-2"
              />
              {postFileName && (
                <span className="text-[11px] text-forest font-semibold mt-1 block">
                  Attached: {postFileName}
                </span>
              )}
            </div>
            {postImageData && (
              <img
                src={postImageData}
                alt="Photo post preview"
                className="max-h-64 w-full rounded-xl border border-sage object-cover"
              />
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Caption</label>
              <textarea
                rows={3}
                value={postCaption}
                onChange={(e) => setPostCaption(e.target.value)}
                placeholder="Tell people what makes your community special..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sage text-sm"
              />
            </div>
            {postError && <p role="alert" className="text-xs font-semibold text-terracotta">{postError}</p>}
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-forest hover:bg-forest-dark text-cream text-xs font-bold flex items-center gap-2 shadow-md"
            >
              <Images className="w-4 h-4" /> Publish Photo Post
            </button>
          </form>

          <section className="bg-white rounded-3xl border border-sage p-6 shadow-sm space-y-4">
            <h3 className="font-display text-lg font-bold text-forest-dark">
              Published Posts ({commPosts.length})
            </h3>
            {commPosts.length === 0 ? (
              <p className="text-xs text-slate-600">Your community has not published any photo posts yet.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {commPosts.map((post) => (
                  <article key={post.id} className="overflow-hidden rounded-2xl border border-sage">
                    <img src={post.imageData} alt={post.caption || 'Community post'} className="aspect-square w-full object-cover" />
                    {post.caption && <p className="p-3 text-xs text-slate-700">{post.caption}</p>}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: COMMENTS MODERATION & REPLIES */}
      {studioTab === 'comments' && (
        <div className="bg-white rounded-3xl border border-sage p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-lg font-bold text-forest-dark">
            Audience Comments Across {activeComm.name}
          </h3>

          {commVideos.every((v) => v.comments.length === 0) ? (
            <p className="text-xs text-slate-600">No comments received yet on your videos.</p>
          ) : (
            commVideos.map((v) =>
              v.comments.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl bg-cream border border-sage/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-forest-dark">
                      {c.user} <span className="font-normal text-slate-500">on “{v.title}”</span>
                    </span>
                    <span className="text-slate-500">{c.time}</span>
                  </div>
                  <p className="text-sm text-slate-800">{c.text}</p>

                  {c.reply ? (
                    <div className="text-xs bg-white p-2.5 rounded-xl border-l-4 border-terracotta">
                      <strong className="text-terracotta">Your Studio Reply:</strong> {c.reply}
                    </div>
                  ) : (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={replyDrafts[c.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts({ ...replyDrafts, [c.id]: e.target.value })
                        }
                        placeholder="Reply as Community Head..."
                        className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-sage text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!replyDrafts[c.id]?.trim()) return;
                          onReplyComment(v.id, c.id, replyDrafts[c.id].trim());
                          setReplyDrafts({ ...replyDrafts, [c.id]: '' });
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-forest text-cream text-xs font-bold flex items-center gap-1"
                      >
                        <Send className="w-3 h-3" /> Reply
                      </button>
                    </div>
                  )}
                </div>
              ))
            )
          )}
        </div>
      )}
    </div>
  );
}
