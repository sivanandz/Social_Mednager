
import React, { useRef } from 'react';
import { BrandProfile } from '../types';
import { Save, Sparkles, AlertCircle, Type, Users, Megaphone, Palette, Upload, Image as ImageIcon } from 'lucide-react';

interface BrandKitProps {
  brandProfile: BrandProfile;
  setBrandProfile: (profile: BrandProfile) => void;
  setActiveTab: (tab: string) => void;
}

const BrandKit: React.FC<BrandKitProps> = ({ brandProfile, setBrandProfile, setActiveTab }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
        const [parent, child] = name.split('.');
        setBrandProfile({
            ...brandProfile,
            [parent]: {
                ...brandProfile[parent as keyof BrandProfile] as any,
                [child]: value
            }
        });
    } else {
        setBrandProfile({ ...brandProfile, [name]: value });
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBrandProfile({ ...brandProfile, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Sparkles className="text-pink-400 w-8 h-8" />
            Brand Kit
          </h1>
          <p className="text-slate-400">Define your brand's AI persona. These settings will guide all generated content.</p>
        </div>
        <button 
           onClick={() => setActiveTab('studio')}
           className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-900/20 flex items-center gap-2"
        >
          <Save className="w-4 h-4" /> Save & Go to Studio
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Visual Identity Section */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-500/10 rounded-lg"><Palette className="w-5 h-5 text-purple-400" /></div>
                <h2 className="text-xl font-bold text-white">Visual Identity</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Logo Upload */}
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Brand Logo</label>
                    <div className="flex items-start gap-4">
                        <div 
                            className="w-24 h-24 bg-slate-900 border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center overflow-hidden relative group cursor-pointer"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {brandProfile.logo ? (
                                <img src={brandProfile.logo} alt="Logo" className="w-full h-full object-contain p-2" />
                            ) : (
                                <ImageIcon className="w-8 h-8 text-slate-600" />
                            )}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <Upload className="w-6 h-6 text-white" />
                            </div>
                        </div>
                        <div className="flex-1">
                            <input 
                                type="file" 
                                ref={fileInputRef}
                                className="hidden" 
                                accept="image/*"
                                onChange={handleLogoUpload}
                            />
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="text-sm bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors mb-2"
                            >
                                Upload Logo
                            </button>
                            <p className="text-xs text-slate-500">
                                Upload a PNG or JPG. This logo will be automatically overlaid on generated post previews and images to maintain brand consistency.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Brand Colors */}
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Brand Colors</label>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <span className="text-xs text-slate-400 mb-1 block">Primary Color</span>
                            <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-lg border border-slate-700">
                                <input 
                                    type="color" 
                                    name="colors.primary"
                                    value={brandProfile.colors.primary}
                                    onChange={handleChange}
                                    className="w-8 h-8 rounded cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-sm font-mono text-slate-300">{brandProfile.colors.primary}</span>
                            </div>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400 mb-1 block">Secondary Color</span>
                            <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-lg border border-slate-700">
                                <input 
                                    type="color" 
                                    name="colors.secondary"
                                    value={brandProfile.colors.secondary}
                                    onChange={handleChange}
                                    className="w-8 h-8 rounded cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-sm font-mono text-slate-300">{brandProfile.colors.secondary}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Core Identity */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-pink-500/10 rounded-lg"><Megaphone className="w-5 h-5 text-pink-400" /></div>
            <h2 className="text-xl font-bold text-white">Core Identity</h2>
          </div>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Brand Name</label>
              <input 
                type="text" 
                name="name"
                value={brandProfile.name}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. Nexus Tech"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Voice & Tone</label>
              <textarea 
                name="voice"
                value={brandProfile.voice}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none h-24 resize-none"
                placeholder="e.g. Professional yet accessible, innovative, witty, authoritative..."
              />
              <p className="text-xs text-slate-500 mt-2">Describe how your brand speaks to its customers.</p>
            </div>
          </div>
        </div>

        {/* Audience & Keywords */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-500/10 rounded-lg"><Users className="w-5 h-5 text-emerald-400" /></div>
            <h2 className="text-xl font-bold text-white">Audience & Strategy</h2>
          </div>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Target Audience</label>
              <input 
                type="text" 
                name="audience"
                value={brandProfile.audience}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="e.g. Tech-savvy professionals aged 25-40"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Key Themes / Keywords</label>
              <input 
                type="text" 
                name="keywords"
                value={brandProfile.keywords}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="e.g. Innovation, Sustainability, Future, Growth"
              />
            </div>
          </div>
        </div>

        {/* Style Guide */}
        <div className="lg:col-span-2 bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-blue-500/10 rounded-lg"><Type className="w-5 h-5 text-blue-400" /></div>
             <h2 className="text-xl font-bold text-white">Style Guidelines</h2>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-300 mb-2">Specific Instructions (Do's and Don'ts)</label>
             <textarea 
                name="instructions"
                value={brandProfile.instructions}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none h-32"
                placeholder="e.g. Always use the Oxford comma. Never use more than 2 emojis per post. Avoid passive voice. Always end with a call to action."
              />
          </div>
        </div>
      </div>
      
      <div className="mt-8 bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl flex items-start gap-3">
        <AlertCircle className="text-indigo-400 w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-indigo-200">
            <strong>Pro Tip:</strong> The more detailed your Brand Kit, the less editing you'll need to do later. The AI uses these settings to tailor every single post generation in the Content Studio.
        </div>
      </div>
    </div>
  );
};

export default BrandKit;
