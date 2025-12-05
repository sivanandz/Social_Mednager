
import React from 'react';
import { Platform, BrandProfile } from '../types';
import { Heart, MessageCircle, Repeat, Send, MoreHorizontal, Globe, ThumbsUp, Share } from 'lucide-react';

interface PostPreviewProps {
  platform: Platform;
  content: string;
  hashtags?: string[];
  imageUrl?: string;
  brandProfile?: BrandProfile;
}

const PostPreview: React.FC<PostPreviewProps> = ({ platform, content, hashtags = [], imageUrl, brandProfile }) => {
  const fullText = `${content} \n\n${hashtags.map(t => `#${t}`).join(' ')}`;
  const brandName = brandProfile?.name || 'Brand Name';
  const brandColor = brandProfile?.colors.primary || '#4f46e5';

  const renderHeader = () => {
    switch (platform) {
      case Platform.TWITTER:
      case Platform.BLUESKY:
        return (
          <div className="flex gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-slate-300 flex-shrink-0 overflow-hidden">
                {brandProfile?.logo ? (
                    <img src={brandProfile.logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-slate-300" />
                )}
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-bold text-slate-900">{brandName}</span>
                <span className="text-slate-500 text-sm">@{brandName.replace(/\s/g, '').toLowerCase()} · 1m</span>
              </div>
            </div>
            <MoreHorizontal className="ml-auto text-slate-400 w-4 h-4" />
          </div>
        );
      case Platform.LINKEDIN:
        return (
          <div className="flex gap-3 mb-3">
            <div className="w-10 h-10 rounded bg-slate-300 flex-shrink-0 overflow-hidden">
                 {brandProfile?.logo ? (
                    <img src={brandProfile.logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-slate-300" />
                )}
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-slate-900 text-sm">{brandName}</span>
              <span className="text-slate-500 text-xs">Industry Leader • 120,432 followers</span>
              <div className="flex items-center gap-1 text-slate-500 text-xs mt-0.5">
                <span>1m •</span> <Globe className="w-3 h-3" />
              </div>
            </div>
            <MoreHorizontal className="ml-auto text-slate-400 w-4 h-4" />
          </div>
        );
      case Platform.INSTAGRAM:
        return (
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full p-[2px]" style={{ background: `linear-gradient(45deg, ${brandColor}, #f09433 50%, #bc1888 100%)` }}>
                <div className="w-full h-full rounded-full bg-white border-2 border-white overflow-hidden">
                    {brandProfile?.logo ? (
                        <img src={brandProfile.logo} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                         <div className="w-full h-full bg-slate-200" />
                    )}
                </div>
              </div>
              <span className="font-semibold text-sm text-slate-900">{brandName.replace(/\s/g, '').toLowerCase()}</span>
            </div>
            <MoreHorizontal className="w-4 h-4 text-slate-900" />
          </div>
        );
      default:
        return (
          <div className="flex gap-3 mb-2">
             <div className="w-10 h-10 rounded-full bg-slate-300 flex-shrink-0 overflow-hidden">
                {brandProfile?.logo && <img src={brandProfile.logo} alt="Logo" className="w-full h-full object-cover" />}
             </div>
             <div className="font-bold text-slate-900">{brandName}</div>
          </div>
        );
    }
  };

  const renderFooter = () => {
    switch (platform) {
      case Platform.TWITTER:
      case Platform.BLUESKY:
        return (
          <div className="flex justify-between text-slate-500 mt-3 max-w-[80%]">
            <MessageCircle className="w-4 h-4" />
            <Repeat className="w-4 h-4" />
            <Heart className="w-4 h-4" />
            <Share className="w-4 h-4" />
          </div>
        );
      case Platform.LINKEDIN:
        return (
          <div className="mt-3 pt-2 border-t border-slate-100 flex justify-around text-slate-600">
            <div className="flex items-center gap-1 text-sm font-semibold"><ThumbsUp className="w-4 h-4" /> Like</div>
            <div className="flex items-center gap-1 text-sm font-semibold"><MessageCircle className="w-4 h-4" /> Comment</div>
            <div className="flex items-center gap-1 text-sm font-semibold"><Repeat className="w-4 h-4" /> Repost</div>
            <div className="flex items-center gap-1 text-sm font-semibold"><Send className="w-4 h-4" /> Send</div>
          </div>
        );
      case Platform.INSTAGRAM:
        return (
          <div className="mt-3">
             <div className="flex justify-between mb-2 text-slate-900">
                <div className="flex gap-3">
                  <Heart className="w-6 h-6" />
                  <MessageCircle className="w-6 h-6" />
                  <Send className="w-6 h-6" />
                </div>
             </div>
             <div className="text-sm font-bold text-slate-900 mb-1">1,234 likes</div>
             <div className="text-sm text-slate-900">
               <span className="font-bold mr-2">{brandName.replace(/\s/g, '').toLowerCase()}</span>
               {content.slice(0, 50)}... <span className="text-slate-500 cursor-pointer">more</span>
             </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white text-slate-800 p-4 rounded-xl border border-slate-200 shadow-sm max-w-md mx-auto">
      {renderHeader()}
      
      <div className="text-sm whitespace-pre-wrap leading-relaxed text-slate-800">
        {platform !== Platform.INSTAGRAM && fullText}
      </div>

      {imageUrl && (
        <div className={`mt-3 overflow-hidden relative ${platform === Platform.INSTAGRAM ? 'aspect-square' : 'aspect-video'} rounded-lg bg-slate-100 border border-slate-100`}>
          <img src={imageUrl} alt="Campaign Visual" className="w-full h-full object-cover" />
          
          {/* Brand Logo Overlay Watermark */}
          {brandProfile?.logo && (
            <div className="absolute bottom-3 right-3 w-12 h-12 bg-white/90 backdrop-blur-sm p-1 rounded-lg shadow-lg">
                <img src={brandProfile.logo} alt="Watermark" className="w-full h-full object-contain" />
            </div>
          )}
        </div>
      )}

      {renderFooter()}
    </div>
  );
};

export default PostPreview;
