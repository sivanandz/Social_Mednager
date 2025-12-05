
import React, { useState } from 'react';
import { Platform, GeneratedContent, BrandProfile } from '../types';
import { generateMultiPlatformContent, generateCampaignImage } from '../services/geminiService';
import PostPreview from '../components/PostPreview';
import { Sparkles, Image as ImageIcon, CheckCircle2, Loader2, Send, Palette } from 'lucide-react';

interface ContentStudioProps {
  brandProfile: BrandProfile;
}

const ContentStudio: React.FC<ContentStudioProps> = ({ brandProfile }) => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Professional yet engaging');
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([Platform.LINKEDIN, Platform.TWITTER]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedData, setGeneratedData] = useState<Record<string, GeneratedContent> | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);

  const platforms = Object.values(Platform);

  const togglePlatform = (p: Platform) => {
    setSelectedPlatforms(prev => 
      prev.includes(p) ? prev.filter(i => i !== p) : [...prev, p]
    );
  };

  const handleGenerate = async () => {
    if (!topic || selectedPlatforms.length === 0) return;
    
    setIsGenerating(true);
    setGeneratedData(null); // Reset
    setGeneratedImage(null);

    try {
      // Parallel execution for text and image if needed
      // Pass brandProfile to the service
      const textPromise = generateMultiPlatformContent(topic, selectedPlatforms, tone, brandProfile);
      
      // We start image generation only if needed, but for this demo let's always generate one for visual platforms
      // or if the user asked. Let's trigger it automatically for a "Complete Campaign" feel.
      setLoadingImage(true);
      const imagePromise = generateCampaignImage(topic, brandProfile);

      const [textData, imageUrl] = await Promise.all([textPromise, imagePromise]);
      
      setGeneratedData(textData);
      setGeneratedImage(imageUrl);

    } catch (e) {
      console.error(e);
      alert("Failed to generate content. Please check your API key.");
    } finally {
      setIsGenerating(false);
      setLoadingImage(false);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Sparkles className="text-indigo-400 w-8 h-8" />
            Content Studio
            </h1>
            <p className="text-slate-400">Generate tailored posts for multiple platforms instantly using Gemini 2.5.</p>
        </div>
        
        {/* Brand Indicator Badge */}
        <div className="bg-slate-800 border border-slate-700 px-4 py-2 rounded-xl flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden" style={{backgroundColor: brandProfile.colors.primary}}>
                 {brandProfile.logo ? (
                     <img src={brandProfile.logo} alt="Brand" className="w-full h-full object-cover" />
                 ) : (
                     <Palette className="w-4 h-4 text-white" />
                 )}
             </div>
             <div>
                 <div className="text-xs text-slate-500 uppercase font-bold tracking-wider">Active Brand</div>
                 <div className="text-sm font-semibold text-white">{brandProfile.name}</div>
             </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* LEFT COLUMN: Controls */}
        <div className="xl:col-span-1 space-y-6">
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Campaign Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Topic / Promotion</label>
                <textarea 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Launching our new eco-friendly sneaker line made from recycled ocean plastic."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none h-32 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Post Tone Modifier</label>
                <select 
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
                >
                  <option>Professional yet engaging</option>
                  <option>Fun and witty</option>
                  <option>Urgent and promotional</option>
                  <option>Inspirational and storytelling</option>
                  <option>Casual and authentic</option>
                </select>
                <p className="text-xs text-slate-500 mt-2">This modifies your default Brand Voice for this specific campaign.</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Target Platforms</h2>
            <div className="grid grid-cols-2 gap-3">
              {platforms.map(p => (
                <button
                  key={p}
                  onClick={() => togglePlatform(p)}
                  className={`flex items-center gap-2 p-3 rounded-xl text-sm transition-all border
                    ${selectedPlatforms.includes(p) 
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' 
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                >
                  {selectedPlatforms.includes(p) ? <CheckCircle2 className="w-4 h-4" /> : <div className="w-4 h-4 rounded-full border border-slate-600" />}
                  {p}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !topic}
            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg
              ${isGenerating || !topic 
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/40 hover:scale-[1.02]'
              }`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" /> Generate Magic
              </>
            )}
          </button>
        </div>

        {/* RIGHT COLUMN: Results */}
        <div className="xl:col-span-2 space-y-6">
           {/* Visual Asset Section */}
           {(loadingImage || generatedImage) && (
             <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                <h3 className="text-white font-medium mb-4 flex items-center gap-2">
                   <ImageIcon className="w-5 h-5 text-indigo-400" /> 
                   Campaign Visual (Gemini 2.5 Flash Image)
                </h3>
                {loadingImage && !generatedImage ? (
                  <div className="h-64 bg-slate-900 rounded-xl animate-pulse flex items-center justify-center border border-slate-800">
                    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                  </div>
                ) : (
                  <div className="relative group overflow-hidden rounded-xl">
                    <img 
                      src={generatedImage!} 
                      alt="Generated" 
                      className="w-full h-80 object-cover border border-slate-700" 
                    />
                     {/* Watermark in Visual Preview too */}
                    {brandProfile.logo && (
                        <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-md p-2 rounded-lg shadow-lg w-16 h-16 flex items-center justify-center">
                            <img src={brandProfile.logo} className="max-w-full max-h-full object-contain" />
                        </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                      <button className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-slate-200">Download</button>
                      <button className="bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-lg font-medium hover:bg-white/30">Regenerate</button>
                    </div>
                  </div>
                )}
             </div>
           )}

           {/* Post Previews Grid */}
           {generatedData && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedPlatforms.map(platform => {
                   const data = generatedData[platform] || generatedData[Object.keys(generatedData).find(k => k.toLowerCase().includes(platform.toLowerCase().split(' ')[0])) || ''];
                   
                   if (!data) return null;

                   return (
                     <div key={platform} className="space-y-3">
                        <div className="flex items-center justify-between text-slate-400 text-sm px-1">
                           <span className="font-medium text-white">{platform}</span>
                           <button className="hover:text-white transition-colors">Edit</button>
                        </div>
                        <PostPreview 
                          platform={platform} 
                          content={data.text} 
                          hashtags={data.hashtags}
                          imageUrl={generatedImage || undefined}
                          brandProfile={brandProfile}
                        />
                        <div className="flex gap-2">
                          <button className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-sm font-medium transition-colors">Schedule</button>
                          <button className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                             <Send className="w-3 h-3" /> Post Now
                          </button>
                        </div>
                     </div>
                   );
                })}
             </div>
           )}

           {!generatedData && !isGenerating && (
             <div className="h-96 flex flex-col items-center justify-center text-slate-500 bg-slate-800/30 rounded-2xl border-2 border-dashed border-slate-800">
                <Sparkles className="w-12 h-12 mb-4 opacity-50" />
                <p className="text-lg font-medium">Ready to create?</p>
                <p className="text-sm">Select platforms and enter a topic to start.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ContentStudio;
