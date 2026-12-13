import React, { useState, useEffect } from 'react';
import {
  Globe,
  Menu,
  Search,
  Heart,
  Star,
  MapPin,
  Smartphone,
  Monitor,
  LayoutDashboard,
  Sparkles,
  Play,
  ChevronRight
} from 'lucide-react';
import {
  DEMO_ACCOUNT,
  INTEREST_CATEGORIES,
  INITIAL_COMMUNITIES,
  INITIAL_VIDEOS
} from './data/seedData';
import LoginPage from './components/LoginPage';
import VideoVisualCanvas from './components/VideoVisualCanvas';
import IndiaMapView, { calculateDistanceKm } from './components/IndiaMapView';
import CommunityChannelView from './components/CommunityChannelView';
import VideoPlayerModal from './components/VideoPlayerModal';
import CreateCommunityModal from './components/CreateCommunityModal';
import CommunityStudioView from './components/CommunityStudioView';
import RightMenuDrawer from './components/RightMenuDrawer';

const STORAGE_KEYS = {
  USER: 'mcconnect_user_v1',
  COMMUNITIES: 'mcconnect_communities_v1',
  VIDEOS: 'mcconnect_videos_v1',
  POSTS: 'mcconnect_posts_v1',
  INTERESTED: 'mcconnect_interested_v1',
  SETTINGS: 'mcconnect_settings_v1'
};

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [communities, setCommunities] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMMUNITIES);
      return saved ? JSON.parse(saved) : INITIAL_COMMUNITIES;
    } catch {
      return INITIAL_COMMUNITIES;
    }
  });

  const [videos, setVideos] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.VIDEOS);
      return saved ? JSON.parse(saved) : INITIAL_VIDEOS;
    } catch {
      return INITIAL_VIDEOS;
    }
  });

  const [posts, setPosts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.POSTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [interestedIds, setInterestedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INTERESTED);
      return saved ? JSON.parse(saved) : ['comm-villupattu-madurai'];
    } catch {
      return ['comm-villupattu-madurai'];
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return saved
        ? JSON.parse(saved)
        : {
            videoQuality: 'Auto (1080p HD)',
            autoplayVideos: true,
            dataSaverMode: false,
            meetupAlerts: true,
            shareExactGps: true
          };
    } catch {
      return {
        videoQuality: 'Auto (1080p HD)',
        autoplayVideos: true,
        dataSaverMode: false,
        meetupAlerts: true,
        shareExactGps: true
      };
    }
  });

  // Navigation & UI States
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'interests' | 'map' | 'channel' | 'studio'
  const [selectedCategory, setSelectedCategory] = useState('All Communities');
  const [isArtMenuOpen, setIsArtMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChannelId, setActiveChannelId] = useState(null);
  const [playingVideoId, setPlayingVideoId] = useState(null);
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const [captionLanguage, setCaptionLanguage] = useState('hi');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [userGps, setUserGps] = useState({
    label: DEMO_ACCOUNT.city,
    lat: DEMO_ACCOUNT.lat,
    lng: DEMO_ACCOUNT.lng
  });

  // Persist changes
  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.USER);
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMMUNITIES, JSON.stringify(communities));
  }, [communities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INTERESTED, JSON.stringify(interestedIds));
  }, [interestedIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  if (!user) {
    return (
      <LoginPage
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          showToast(`Welcome to MCConnect, ${loggedInUser.username}!`);
        }}
      />
    );
  }

  const myCommunities = communities.filter((c) => c.ownerId === user.id);

  // Toggle "Interested" Honor Feature
  const handleToggleInterested = (communityId) => {
    const already = interestedIds.includes(communityId);
    const comm = communities.find((c) => c.id === communityId);

    setInterestedIds((prev) =>
      already ? prev.filter((id) => id !== communityId) : [...prev, communityId]
    );

    setCommunities((prev) =>
      prev.map((c) =>
        c.id === communityId
          ? { ...c, interestedCount: Math.max(0, c.interestedCount + (already ? -1 : 1)) }
          : c
      )
    );

    showToast(
      already
        ? `Removed Interested honor from ${comm?.name}`
        : `Honored ${comm?.name} as Interested! Added to Your Interests.`
    );
  };

  // Play Video & Increment View Count
  const handlePlayVideo = (videoId) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, views: v.views + 1 } : v))
    );
    setPlayingVideoId(videoId);
  };

  // Rate Video (updates Best Rated / Least Rated in Community Studio)
  const handleRateVideo = (videoId, stars) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId) return v;
        const newCount = v.ratingCount + 1;
        const newAvg = Number(((v.rating * v.ratingCount + stars) / newCount).toFixed(1));
        return { ...v, rating: newAvg, ratingCount: newCount };
      })
    );
    showToast(`Rated ${stars} ★ — Community Studio stats updated!`);
  };

  // Add Audience Comment
  const handleAddComment = (videoId, text) => {
    const newComment = {
      id: 'c-' + Date.now(),
      user: `${user.username} (${user.userId})`,
      text,
      time: 'Just now',
      reply: null
    };
    setVideos((prev) =>
      prev.map((v) =>
        v.id === videoId ? { ...v, comments: [newComment, ...v.comments] } : v
      )
    );
    showToast('Comment posted to community thread!');
  };

  // Community Head Reply in Studio
  const handleReplyComment = (videoId, commentId, replyText) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== videoId) return v;
        return {
          ...v,
          comments: v.comments.map((c) =>
            c.id === commentId ? { ...c, reply: replyText } : c
          )
        };
      })
    );
    showToast('Community Head reply published!');
  };

  // Create New Community -> Turns Normal User into Community Head
  const handleCreateCommunity = (formData) => {
    const newComm = {
      id: 'comm-' + Date.now(),
      ownerId: user.id,
      name: formData.name,
      handle: '@' + formData.name.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 18),
      category: formData.category,
      description: formData.description,
      members: formData.members,
      contact: formData.contact,
      locationText: formData.locationText,
      state: formData.state,
      district: formData.district,
      lat: formData.lat,
      lng: formData.lng,
      locationAccuracy: formData.accuracy,
      interestedCount: 1,
      bannerGradient: 'from-forest via-terracotta to-forest-dark'
    };

    setCommunities((prev) => [newComm, ...prev]);
    setInterestedIds((prev) => [...prev, newComm.id]);
    setActiveTab('studio');
    showToast(`🎉 "${newComm.name}" created! You are now a Community Head.`);
  };

  // Upload Portrait or Landscape Video
  const handleUploadVideo = (videoData) => {
    const newVid = {
      id: 'vid-' + Date.now(),
      communityId: videoData.communityId,
      title: videoData.title,
      description: videoData.description,
      orientation: videoData.orientation,
      duration: videoData.duration,
      views: 1,
      rating: 5.0,
      ratingCount: 1,
      uploadedAt: 'Just now',
      tags: videoData.tags,
      visualMotif: videoData.orientation === 'portrait' ? 'kolam' : 'villupattu',
      customVideoUrl: videoData.customVideoUrl,
      captionTracks: videoData.captionTracks || {},
      notes: [261.63, 329.63, 392.0, 523.25],
      comments: []
    };

    setVideos((prev) => [newVid, ...prev]);
    showToast(`Published ${videoData.orientation} video "${newVid.title}" to feed!`);
  };

  const handleCreatePost = (postData) => {
    const newPost = {
      id: 'post-' + Date.now(),
      communityId: postData.communityId,
      caption: postData.caption,
      imageData: postData.imageData,
      createdAt: 'Just now'
    };
    setPosts((prev) => [newPost, ...prev]);
    showToast('Community photo post published!');
  };

  // Filtered Feed Videos (Algorithm-Free Chronological Discovery)
  const feedVideos = videos.filter((v) => {
    const comm = communities.find((c) => c.id === v.communityId);
    if (!comm) return false;
    const matchesCat =
      selectedCategory === 'All Communities' || comm.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      v.title.toLowerCase().includes(q) ||
      comm.name.toLowerCase().includes(q) ||
      comm.locationText.toLowerCase().includes(q) ||
      v.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  const landscapeVideos = feedVideos.filter((v) => v.orientation === 'landscape');
  const portraitVideos = feedVideos.filter((v) => v.orientation === 'portrait');

  const navigatePortraitVideo = (direction) => {
    if (portraitVideos.length < 2) return;
    const currentIndex = portraitVideos.findIndex((video) => video.id === playingVideoId);
    if (currentIndex < 0) return;
    const nextIndex =
      (currentIndex + direction + portraitVideos.length) % portraitVideos.length;
    handlePlayVideo(portraitVideos[nextIndex].id);
  };

  const interestedCommunities = communities.filter((c) => interestedIds.includes(c.id));
  const activePlayingVideo = videos.find((v) => v.id === playingVideoId);
  const activePlayingCommunity = communities.find(
    (c) => c.id === activePlayingVideo?.communityId
  );

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* TOP NAVIGATION BAR — Left: Globe Symbol (India Map) + MCConnect | Right: 3-Bars Menu */}
      <header className="sticky top-0 z-40 bg-forest text-cream shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* LEFT: Globe Icon (India GPS Map) + Brand Name MCConnect */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              title="Open Interactive India GPS Map"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition shadow-sm ${
                activeTab === 'map'
                  ? 'bg-terracotta text-cream ring-2 ring-cream'
                  : 'bg-forest-dark hover:bg-terracotta text-cream'
              }`}
            >
              <Globe className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('feed')}
              className="text-left group"
            >
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-cream group-hover:text-sage transition">
                MCConnect
              </span>
              <span className="hidden sm:block text-[10px] uppercase tracking-widest text-sage font-semibold -mt-1">
                Micro-Community Network
              </span>
            </button>
          </div>

          {/* CENTER: YouTube-Style Clean Search Bar */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-forest absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== 'feed') setActiveTab('feed');
                }}
                placeholder="Search Villupattu, Kolam, Madurai, Kochi..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-cream text-slate-900 text-xs font-medium placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-terracotta"
              />
            </div>
          </div>

          {/* RIGHT: Primary Section Pills + Profile + 3-Bars Hamburger Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            <nav className="flex items-center gap-1 bg-forest-dark/70 p-1 rounded-full">
              <button
                type="button"
                onClick={() => setActiveTab('feed')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  activeTab === 'feed'
                    ? 'bg-cream text-forest-dark'
                    : 'text-cream/90 hover:text-white'
                }`}
              >
                Explore
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('interests')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition ${
                  activeTab === 'interests'
                    ? 'bg-terracotta text-cream'
                    : 'text-cream/90 hover:text-white'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Your Interests</span>
                <span className="bg-black/25 px-1.5 rounded-full text-[10px]">
                  {interestedIds.length}
                </span>
              </button>

              {myCommunities.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('studio')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold hidden lg:inline-flex items-center gap-1 transition ${
                    activeTab === 'studio'
                      ? 'bg-terracotta text-cream'
                      : 'bg-sage/25 text-cream hover:bg-sage/40'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Studio</span>
                </button>
              )}
            </nav>

            {/* 3-Bars Hamburger Button (Settings, Account, Create Community) */}
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Open Account and Settings Menu"
              className="flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-full bg-forest-dark hover:bg-terracotta border border-sage/50 text-cream transition"
            >
              <span className="w-6 h-6 rounded-full bg-sage text-forest-dark font-bold text-xs flex items-center justify-center">
                {user.username.charAt(0).toUpperCase()}
              </span>
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 flex-1">
        {/* STAGE 2 & 3: YOUTUBE-INSPIRED ALGORITHM-FREE VIDEO FEED */}
        {activeTab === 'feed' && (
          <div className="space-y-8">
            {/* Mobile Search + Category Filter Ribbon */}
            <div className="space-y-3">
              <div className="md:hidden relative">
                <Search className="w-4 h-4 text-forest absolute left-3.5 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search communities, crafts, cities..."
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-sage text-xs"
                />
              </div>

              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <button
                      type="button"
                      aria-expanded={isArtMenuOpen}
                      onClick={() => setIsArtMenuOpen((open) => !open)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-sage/70 px-4 py-2 text-xs font-bold text-forest-dark hover:bg-sage/25"
                    >
                      Art
                      <ChevronRight
                        className={`h-3.5 w-3.5 transition-transform ${
                          isArtMenuOpen ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                    {isArtMenuOpen && (
                      <div className="absolute left-0 top-full z-30 mt-2 max-h-80 w-72 overflow-y-auto rounded-2xl border border-sage bg-white p-2 shadow-xl">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory('All Communities');
                            setIsArtMenuOpen(false);
                          }}
                          className={`w-full rounded-xl px-3 py-2 text-left text-xs font-bold ${
                            selectedCategory === 'All Communities'
                              ? 'bg-forest text-cream'
                              : 'text-slate-700 hover:bg-sage/20'
                          }`}
                        >
                          All Art
                        </button>
                        {INTEREST_CATEGORIES.map((category) => (
                          <button
                            key={category}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(category);
                              setIsArtMenuOpen(false);
                            }}
                            className={`w-full rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                              selectedCategory === category
                                ? 'bg-forest text-cream'
                                : 'text-slate-700 hover:bg-sage/20'
                            }`}
                          >
                            {category}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {selectedCategory !== 'All Communities' && (
                    <span className="max-w-52 truncate rounded-full bg-sage/25 px-3 py-1.5 text-[11px] font-semibold text-forest-dark">
                      {selectedCategory}
                    </span>
                  )}
                </div>

                <span className="text-[11px] font-bold text-forest bg-sage/25 px-3 py-1 rounded-full">
                  Zero-Algorithm Equal Feed • {feedVideos.length} Performances
                </span>
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Portrait shorts stay compact in a dedicated left rail */}
              {portraitVideos.length > 0 && (
                <section className="space-y-3 lg:col-span-4">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-terracotta" />
                    <h2 className="font-display text-lg font-bold text-forest-dark">
                      Shorts &amp; Reels
                    </h2>
                  </div>

                  <div className="feed-column-scroll space-y-4">
                    {portraitVideos.map((video) => {
                      const comm = communities.find((c) => c.id === video.communityId);
                      if (!comm) return null;

                      return (
                        <article
                          key={video.id}
                          className="mx-auto w-full max-w-[25rem] overflow-hidden rounded-2xl border border-sage bg-white shadow-sm"
                        >
                          <div
                            onClick={() => handlePlayVideo(video.id)}
                            className="relative aspect-[9/16] max-h-[34rem] w-full cursor-pointer"
                          >
                            <VideoVisualCanvas video={video} community={comm} compact hideMeta />
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setActiveChannelId(comm.id);
                                setActiveTab('channel');
                              }}
                              className="absolute bottom-3 left-3 max-w-[80%] truncate rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm"
                            >
                              {comm.name}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Landscape videos form the primary, scrollable feed */}
              <section className={`space-y-3 ${portraitVideos.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-forest" />
                  <h2 className="font-display text-lg font-bold text-forest-dark">
                    Community Performances
                  </h2>
                </div>
              </div>

              <div className="feed-column-scroll space-y-5">
                {landscapeVideos.map((video) => {
                  const comm = communities.find((c) => c.id === video.communityId);
                  if (!comm) return null;
                  const isInterested = interestedIds.includes(comm.id);
                  const distKm = calculateDistanceKm(
                    userGps.lat,
                    userGps.lng,
                    comm.lat,
                    comm.lng
                  );

                  return (
                    <article
                      key={video.id}
                      className="bg-white rounded-2xl border border-sage overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                    >
                      <div
                        onClick={() => handlePlayVideo(video.id)}
                        className="aspect-video w-full cursor-pointer overflow-hidden"
                      >
                        <VideoVisualCanvas video={video} community={comm} />
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span className="font-semibold text-forest flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {comm.locationText.split(',')[0]} •{' '}
                              {distKm} km
                            </span>
                            <span>{video.uploadedAt}</span>
                          </div>

                          <h3
                            onClick={() => handlePlayVideo(video.id)}
                            className="font-bold text-sm text-slate-900 hover:text-forest cursor-pointer line-clamp-2 leading-snug"
                          >
                            {video.title}
                          </h3>

                          <p className="text-xs leading-relaxed text-slate-600 line-clamp-2">
                            {video.description}
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveChannelId(comm.id);
                              setActiveTab('channel');
                            }}
                            className="text-xs font-semibold text-slate-600 hover:text-terracotta transition block text-left"
                          >
                            {comm.name}
                          </button>
                        </div>

                        <div className="pt-3 border-t border-sage/30 flex items-center justify-between gap-2">
                          <div className="text-[11px] text-slate-600 flex items-center gap-2">
                            <span>{video.views.toLocaleString()} views</span>
                            <span className="font-bold text-terracotta flex items-center gap-0.5">
                              <Star className="w-3 h-3 fill-terracotta" /> {video.rating}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleInterested(comm.id)}
                            className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition ${
                              isInterested
                                ? 'bg-terracotta text-cream shadow-xs'
                                : 'bg-cream border border-terracotta text-terracotta hover:bg-terracotta/10'
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${isInterested ? 'fill-cream' : ''}`}
                            />
                            <span>
                              {isInterested ? 'Interested ✓' : 'Interested'} ({comm.interestedCount})
                            </span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              </section>
            </div>
          </div>
        )}

        {/* STAGE 3: "YOUR INTERESTS" HONORED COMMUNITIES AREA */}
        {activeTab === 'interests' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-sage p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta">
                  <Sparkles className="w-3.5 h-3.5" /> Honor-Based Discovery
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-forest-dark mt-1">
                  Your Interests ({interestedCommunities.length})
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Every micro-community you honored with <strong>“Interested”</strong> is saved here so their authentic voice never gets lost in mainstream feeds.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('feed')}
                className="px-4 py-2 rounded-full bg-forest text-cream text-xs font-bold"
              >
                Discover More Communities
              </button>
            </div>

            {interestedCommunities.length === 0 ? (
              <div className="bg-white rounded-2xl border border-sage p-10 text-center space-y-3">
                <p className="text-sm text-slate-700">
                  You haven’t marked any community as <strong>Interested</strong> yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('feed')}
                  className="px-5 py-2.5 rounded-full bg-terracotta text-cream text-xs font-bold"
                >
                  Explore Videos &amp; Honor Artists
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {interestedCommunities.map((comm) => {
                  const commVids = videos.filter((v) => v.communityId === comm.id);
                  return (
                    <div
                      key={comm.id}
                      className="bg-white rounded-2xl border-2 border-sage p-5 shadow-sm flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-forest bg-sage/30 px-2.5 py-0.5 rounded-full">
                            {comm.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleInterested(comm.id)}
                            className="text-xs font-bold text-terracotta flex items-center gap-1"
                          >
                            <Heart className="w-3.5 h-3.5 fill-terracotta" /> Interested ✓
                          </button>
                        </div>

                        <h3 className="font-display text-lg font-bold text-forest-dark">
                          {comm.name}
                        </h3>
                        <p className="text-xs text-slate-600 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-terracotta" /> {comm.locationText}
                        </p>
                        <p className="text-xs text-slate-700 line-clamp-2">{comm.description}</p>
                      </div>

                      <div className="pt-3 border-t border-sage/40 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">
                          {commVids.length} Videos • {comm.interestedCount} Honors
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChannelId(comm.id);
                            setActiveTab('channel');
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-forest text-cream text-xs font-bold flex items-center gap-1"
                        >
                          <Play className="w-3 h-3" /> Open Channel
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STAGE 4: INTERACTIVE INDIA GPS MAP */}
        {activeTab === 'map' && (
          <IndiaMapView
            communities={communities}
            videos={videos}
            interestedIds={interestedIds}
            onToggleInterested={handleToggleInterested}
            onOpenChannel={(commId) => {
              setActiveChannelId(commId);
              setActiveTab('channel');
            }}
            onPlayVideo={handlePlayVideo}
            userGps={userGps}
            onUpdateUserGps={setUserGps}
            showToast={showToast}
          />
        )}

        {/* COMMUNITY CHANNEL VIEW (Triggered from Map Pin or Video Card) */}
        {activeTab === 'channel' && (
          <CommunityChannelView
            community={communities.find((c) => c.id === activeChannelId)}
            videos={videos.filter((v) => v.communityId === activeChannelId)}
            posts={posts.filter((post) => post.communityId === activeChannelId)}
            isInterested={interestedIds.includes(activeChannelId)}
            onToggleInterested={handleToggleInterested}
            onPlayVideo={handlePlayVideo}
            onBack={() => setActiveTab('feed')}
            onLocateOnMap={() => setActiveTab('map')}
          />
        )}

        {/* COMMUNITY HEAD STUDIO (YouTube Studio Equivalent) */}
        {activeTab === 'studio' && (
          <CommunityStudioView
            myCommunities={myCommunities}
            videos={videos}
            posts={posts}
            onCreatePost={handleCreatePost}
            onUploadVideo={handleUploadVideo}
            onReplyComment={handleReplyComment}
            onOpenCreateCommunity={() => setIsCreateModalOpen(true)}
            onPlayVideo={handlePlayVideo}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="py-5 px-6 border-t border-sage/50 bg-white/60 text-center text-xs text-slate-600">
        <strong>MCConnect</strong> — Preserving the Lost Voice of Micro-Communities • Built with React, TailwindCSS &amp; Supabase
      </footer>

      {/* VIDEO PLAYER THEATER MODAL */}
      <VideoPlayerModal
        video={activePlayingVideo}
        community={activePlayingCommunity}
        isInterested={interestedIds.includes(activePlayingCommunity?.id)}
        onToggleInterested={handleToggleInterested}
        onRateVideo={handleRateVideo}
        onAddComment={handleAddComment}
        onOpenChannel={(commId) => {
          setActiveChannelId(commId);
          setActiveTab('channel');
        }}
        captionsEnabled={captionsEnabled}
        captionLanguage={captionLanguage}
        onToggleCaptions={() => setCaptionsEnabled((enabled) => !enabled)}
        onCaptionLanguageChange={setCaptionLanguage}
        onNavigateReel={navigatePortraitVideo}
        canNavigateReel={portraitVideos.length > 1}
        onClose={() => setPlayingVideoId(null)}
        showToast={showToast}
      />

      {/* CREATE COMMUNITY MODAL */}
      <CreateCommunityModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateCommunity={handleCreateCommunity}
        showToast={showToast}
      />

      {/* RIGHT 3-BARS HAMBURGER DRAWER (Account, Create Community, Studio, Settings) */}
      <RightMenuDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        user={user}
        myCommunities={myCommunities}
        settings={settings}
        onUpdateSettings={setSettings}
        onOpenCreateCommunity={() => setIsCreateModalOpen(true)}
        onOpenStudio={() => setActiveTab('studio')}
        onLogout={() => {
          setIsDrawerOpen(false);
          setUser(null);
        }}
      />

      {/* TOAST FEEDBACK */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-forest-dark text-cream border border-sage px-4 py-3 rounded-2xl shadow-xl text-xs font-bold">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
