import React, { useState } from 'react';
import {
  ArrowLeft,
  Heart,
  MapPin,
  Users,
  Phone,
  Star,
  Smartphone,
  Monitor,
  Video,
  Images
} from 'lucide-react';
import VideoVisualCanvas from './VideoVisualCanvas';

export default function CommunityChannelView({
  community,
  videos,
  posts,
  isInterested,
  onToggleInterested,
  onPlayVideo,
  onBack,
  onLocateOnMap
}) {
  const [formatFilter, setFormatFilter] = useState('all'); // 'all' | 'landscape' | 'portrait'

  if (!community) return null;

  const filteredVideos = videos.filter((v) =>
    formatFilter === 'all' ? true : v.orientation === formatFilter
  );

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-bold text-forest hover:text-terracotta transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Feed / Map</span>
      </button>

      {/* Channel Header Banner (YouTube Channel Style) */}
      <div className="bg-white rounded-3xl border-2 border-sage overflow-hidden shadow-md">
        <div className="h-36 bg-gradient-to-r from-forest via-forest-dark to-terracotta relative p-6 flex items-end">
          <span className="px-3 py-1 rounded-full bg-cream/90 text-forest-dark text-xs font-bold">
            {community.category}
          </span>
        </div>

        <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-forest-dark">
                {community.name}
              </h1>
              <span className="text-xs font-mono text-slate-500">{community.handle}</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{community.description}</p>

            <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-terracotta" /> {community.locationText}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-forest" /> {community.members}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-forest" /> {community.contact}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onLocateOnMap}
              className="px-4 py-2.5 rounded-full bg-cream border border-sage text-forest-dark text-xs font-bold hover:bg-sage/25 transition"
            >
              📍 Pin on India Map
            </button>
            <button
              type="button"
              onClick={() => onToggleInterested(community.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 transition shadow-sm ${
                isInterested
                  ? 'bg-terracotta text-cream'
                  : 'bg-forest text-cream hover:bg-forest-dark'
              }`}
            >
              <Heart className={`w-4 h-4 ${isInterested ? 'fill-cream' : ''}`} />
              <span>
                {isInterested ? 'Interested' : 'Mark Interested'} ({community.interestedCount})
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Community Photo Posts */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Images className="w-4 h-4 text-terracotta" />
          <h2 className="font-display text-lg font-bold text-forest-dark">
            Community Posts ({posts.length})
          </h2>
        </div>
        {posts.length === 0 ? (
          <p className="rounded-2xl border border-sage bg-white px-4 py-3 text-xs text-slate-600">
            No photo posts yet.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post) => (
              <article
                key={post.id}
                className="overflow-hidden rounded-2xl border border-sage bg-white shadow-sm"
              >
                <img
                  src={post.imageData}
                  alt={post.caption || `${community.name} community post`}
                  className="aspect-square w-full object-cover"
                />
                <div className="space-y-1 p-3">
                  {post.caption && <p className="text-sm text-slate-800">{post.caption}</p>}
                  <p className="text-[11px] text-slate-500">{post.createdAt}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Format Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Video className="w-4 h-4 text-forest" />
          <h2 className="font-display text-lg font-bold text-forest-dark">
            Community Videos ({filteredVideos.length})
          </h2>
        </div>

        <div className="flex gap-2">
          {[
            { id: 'all', label: 'All Videos' },
            { id: 'landscape', label: '16:9 Landscape' },
            { id: 'portrait', label: '9:16 Portrait' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFormatFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                formatFilter === tab.id
                  ? 'bg-forest text-cream'
                  : 'bg-white border border-sage text-slate-700 hover:bg-sage/20'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Channel Videos Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVideos.map((video) => (
          <article
            key={video.id}
            onClick={() => onPlayVideo(video.id)}
            className="bg-white rounded-2xl border border-sage overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer group flex flex-col"
          >
            <div className="h-48 w-full overflow-hidden">
              <VideoVisualCanvas video={video} community={community} />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 mb-1">
                  {video.orientation === 'portrait' ? (
                    <span className="inline-flex items-center gap-1 text-terracotta">
                      <Smartphone className="w-3 h-3" /> Portrait
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-forest">
                      <Monitor className="w-3 h-3" /> Landscape
                    </span>
                  )}
                  <span>• {video.uploadedAt}</span>
                </div>
                <h3 className="font-bold text-sm text-slate-900 group-hover:text-forest transition line-clamp-2">
                  {video.title}
                </h3>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-sage/30 text-xs text-slate-600">
                <span>{video.views.toLocaleString()} views</span>
                <span className="inline-flex items-center gap-1 font-bold text-terracotta">
                  <Star className="w-3.5 h-3.5 fill-terracotta" /> {video.rating} ({video.ratingCount})
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
