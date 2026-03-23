import React, { useState, useRef, useCallback } from 'react';
import { Camera, Upload, RefreshCw, User, Sparkles, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { analyzeSkin } from './services/gemini';

type Step = 'welcome' | 'age' | 'photo' | 'analyzing' | 'result';

export default function App() {
  const [step, setStep] = useState<Step>('welcome');
  const [age, setAge] = useState<string>('');
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleStart = () => setStep('age');

  const handleAgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (age && parseInt(age) > 0) {
      setStep('photo');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result as string;
        setImage(imageData);
        // Automatically trigger analysis as soon as photo is selected/clicked
        triggerAnalysis(imageData);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerAnalysis = async (imageData?: string) => {
    const currentImage = imageData || image;
    if (!currentImage || !age) return;
    
    setStep('analyzing');
    setError(null);
    
    try {
      const analysis = await analyzeSkin(age, currentImage);
      setResult(analysis || "No analysis generated.");
      setStep('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep('photo');
    }
  };

  const reset = () => {
    setStep('welcome');
    setAge('');
    setImage(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl overflow-hidden border border-brand-200">
        
        {/* Header */}
        <div className="bg-brand-100 p-6 border-bottom border-brand-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center text-white">
              <Sparkles size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-brand-900 leading-tight">SkinCare AI</h1>
              <p className="text-xs text-brand-600 font-medium tracking-wide uppercase">Personalized Advisor</p>
            </div>
          </div>
          {step !== 'welcome' && (
            <button 
              onClick={reset}
              className="p-2 hover:bg-brand-200 rounded-full transition-colors text-brand-600"
              title="Reset"
            >
              <RefreshCw size={20} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            
            {/* Step: Welcome */}
            {step === 'welcome' && (
              <motion.div 
                key="welcome"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center space-y-6"
              >
                <div className="relative inline-block">
                  <img 
                    src="https://picsum.photos/seed/skincare/800/600" 
                    alt="Skincare" 
                    className="w-full h-48 object-cover rounded-2xl mb-4"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl" />
                </div>
                <h2 className="text-3xl font-bold text-brand-900">Start Your Skin Care Journey</h2>
                <p className="text-brand-600 leading-relaxed">
                  Our AI will analyze your skin based on your age and photo to provide personalized skincare recommendations and exercises.
                </p>
                <button 
                  onClick={handleStart}
                  className="w-full py-4 bg-brand-900 text-white rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-brand-800 transition-all shadow-lg hover:shadow-xl active:scale-[0.98]"
                >
                  Get Started <ChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {/* Step: Age */}
            {step === 'age' && (
              <motion.div 
                key="age"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2 text-brand-500 mb-2">
                  <User size={18} />
                  <span className="text-sm font-semibold uppercase tracking-wider">Step 1 of 2</span>
                </div>
                <h2 className="text-2xl font-bold text-brand-900">What is your age?</h2>
                <form onSubmit={handleAgeSubmit} className="space-y-4">
                  <input 
                    type="number" 
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Enter your age (e.g., 25)"
                    className="w-full p-4 bg-brand-50 border-2 border-brand-200 rounded-2xl focus:border-brand-500 outline-none transition-all text-lg"
                    autoFocus
                    required
                  />
                  <button 
                    type="submit"
                    className="w-full py-4 bg-brand-900 text-white rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-brand-800 transition-all shadow-lg"
                  >
                    Next <ChevronRight size={20} />
                  </button>
                </form>
              </motion.div>
            )}

            {/* Step: Photo */}
            {step === 'photo' && (
              <motion.div 
                key="photo"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2 text-brand-500 mb-2">
                  <Camera size={18} />
                  <span className="text-sm font-semibold uppercase tracking-wider">Step 2 of 2</span>
                </div>
                <h2 className="text-2xl font-bold text-brand-900">Upload a photo of your skin</h2>
                
                {error && (
                  <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3 text-sm">
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}

                <div className="flex flex-col items-center justify-center">
                  <button 
                    onClick={() => galleryInputRef.current?.click()}
                    className="w-full flex flex-col items-center justify-center p-12 bg-brand-50 border-2 border-dashed border-brand-300 rounded-3xl hover:bg-brand-100 transition-all group"
                  >
                    <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mb-4 text-brand-600 shadow-sm group-hover:scale-110 transition-transform">
                      <Upload size={40} />
                    </div>
                    <span className="text-xl font-bold text-brand-900">Upload from Gallery</span>
                    <span className="text-sm text-brand-500 mt-2 text-center">Select a photo for instant AI analysis</span>
                  </button>
                </div>
                
                <input 
                  type="file" 
                  ref={galleryInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
              </motion.div>
            )}

            {/* Step: Analyzing */}
            {step === 'analyzing' && (
              <motion.div 
                key="analyzing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 space-y-8"
              >
                <div className="relative w-24 h-24 mx-auto">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-brand-200 border-t-brand-600 rounded-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center text-brand-600">
                    <Sparkles size={32} />
                  </div>
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-brand-900">Analyzing your skin...</h2>
                  <p className="text-brand-500">Our AI is preparing suggestions based on your photo and age.</p>
                </div>
                <div className="flex flex-col gap-3 max-w-xs mx-auto">
                  {[
                    "Identifying skin type...",
                    "Detecting issues...",
                    "Selecting suitable products...",
                    "Preparing exercises..."
                  ].map((text, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.5 }}
                      className="flex items-center gap-3 text-sm text-brand-600"
                    >
                      <CheckCircle2 size={16} className="text-brand-400" />
                      {text}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step: Result */}
            {step === 'result' && result && (
              <motion.div 
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-brand-500">
                    <CheckCircle2 size={18} className="text-green-500" />
                    <span className="text-sm font-semibold uppercase tracking-wider">Analysis Complete</span>
                  </div>
                  <span className="text-xs bg-brand-100 text-brand-600 px-2 py-1 rounded-full font-medium">Age: {age}</span>
                </div>

                <div className="prose prose-brand max-w-none markdown-body bg-brand-50 p-6 rounded-3xl border border-brand-200 overflow-y-auto max-h-[60vh]">
                  <ReactMarkdown>{result}</ReactMarkdown>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-3">
                  <AlertCircle className="text-amber-600 shrink-0" size={20} />
                  <p className="text-xs text-amber-800 leading-relaxed">
                    <strong>Important Notice:</strong> This AI analysis is for informational purposes only. Please consult a professional dermatologist before starting any medication or treatment.
                  </p>
                </div>

                <button 
                  onClick={reset}
                  className="w-full py-4 border-2 border-brand-900 text-brand-900 rounded-2xl font-semibold hover:bg-brand-50 transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw size={20} /> Start Again
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
      
      <p className="mt-8 text-brand-400 text-sm font-medium">© 2026 SkinCare AI Advisor • Built with Gemini</p>
    </div>
  );
}
