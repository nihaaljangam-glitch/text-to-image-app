import React, { useState } from 'react';
import { Sparkles, Image as ImageIcon, MessageSquare, Loader2, Wand2 } from 'lucide-react';
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function App() {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [generatedText, setGeneratedText] = useState(null);
  const [mode, setMode] = useState('image'); // 'image' or 'text'

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    if (mode === 'image') {
      setGeneratedImage(null);
    } else {
      setGeneratedText(null);
    }

    try {
      if (mode === 'image') {
        const response = await fetch(
          "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0",
          {
            headers: {
              Authorization: `Bearer ${import.meta.env.VITE_HUGGING_FACE_TOKEN}`,
              "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify({ inputs: prompt }),
          }
        );
        
        if (!response.ok) {
          const errorText = await response.text();
          let errorMessage = errorText || "Failed to generate image";
          try {
            const parsed = JSON.parse(errorText);
            if (parsed.error) errorMessage = Array.isArray(parsed.error) ? parsed.error.join(', ') : parsed.error;
          } catch (e) {
            // Keep raw text
          }
          throw new Error(errorMessage);
        }
        
        const blob = await response.blob();
        setGeneratedImage(URL.createObjectURL(blob));
      } else {
        const response = await fetch(
          "https://router.huggingface.co/v1/chat/completions",
          {
            headers: {
              Authorization: `Bearer ${import.meta.env.VITE_HUGGING_FACE_TOKEN}`,
              "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify({ 
              model: "meta-llama/Meta-Llama-3-8B-Instruct",
              messages: [{ role: "user", content: prompt }],
              max_tokens: 500
            }),
          }
        );
        
        if (!response.ok) {
          const errorText = await response.text();
          let errorMessage = errorText || "Failed to generate text";
          try {
            const parsed = JSON.parse(errorText);
            if (parsed.error) errorMessage = Array.isArray(parsed.error) ? parsed.error.join(', ') : parsed.error;
          } catch (e) {
            // Keep raw text
          }
          throw new Error(errorMessage);
        }
        
        const data = await response.json();
        setGeneratedText(data.choices[0].message.content);
        setIsLoading(false);
      }
    } catch (error) {
      console.error(`Error generating ${mode}:`, error);
      alert(`Error: ${error.message}`);
      setIsLoading(false);
    }
  };

  const isContentReady = mode === 'image' ? !!generatedImage : !!generatedText;

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans relative flex flex-col items-center justify-center p-4 sm:p-8 xl:p-12 z-0 overflow-x-hidden">
      
      {/* Premium Gradient Orbs Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-1] flex items-center justify-center">
        <div className="absolute w-[800px] h-[800px] bg-teal-500/20 rounded-full blur-[120px] opacity-40 mix-blend-screen translate-x-32 -translate-y-32" />
        <div className="absolute w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[100px] opacity-30 mix-blend-screen -translate-x-32 translate-y-32" />
        <div className="absolute inset-0 bg-[#020617]/40 backdrop-blur-[50px] mix-blend-multiply" />
      </div>

      <div className="w-full max-w-4xl flex flex-col items-center justify-center relative z-10 animate-fade-in mx-auto text-center">
        
        {/* Toggle Tabs */}
        <div className="flex bg-slate-900/60 p-1 rounded-full backdrop-blur-xl border border-white/10 w-fit mx-auto mb-8 shadow-inner shadow-black/50">
          <button 
            type="button"
            onClick={() => setMode('text')}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer",
              mode === 'text' 
                ? "bg-gradient-to-b from-slate-700 to-slate-800 text-teal-400 shadow-md border border-white/10" 
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            )}
          >
            <MessageSquare className="w-4 h-4" />
            Language Model
          </button>
          <button 
            type="button"
            onClick={() => setMode('image')}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer",
              mode === 'image' 
                ? "bg-gradient-to-b from-slate-700 to-slate-800 text-blue-400 shadow-md border border-white/10" 
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            )}
          >
            <ImageIcon className="w-4 h-4" />
            Image Generation
          </button>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 drop-shadow-xl">
          AI <span className={cn(
            "bg-clip-text text-transparent drop-shadow-2xl transition-colors duration-500",
            mode === 'image' ? "bg-gradient-to-r from-blue-400 to-cyan-300" : "bg-gradient-to-r from-teal-400 to-emerald-300"
          )}>
            {mode === 'image' ? 'Image' : 'Text'}
          </span> Studio
        </h1>
        <p className="text-slate-400 text-lg md:text-xl font-medium mb-12 max-w-xl mx-auto">
          Unleash your creativity. Describe what you want to see, and let the AI build it in real-time.
        </p>

        {/* Input Form with Glassmorphism */}
        <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row w-full max-w-3xl mx-auto gap-4 relative z-20 mb-12">
          <div className="relative flex-1 group">
            <div className="absolute inset-0 bg-gradient-to-r from-teal-500/40 to-blue-600/40 rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 -z-10" />
            <input
              type="text"
              placeholder={`Describe the ${mode} you envision...`}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading}
              className="relative w-full bg-slate-900/60 backdrop-blur-xl border border-white/10 focus:border-teal-500/60 text-slate-100 px-6 py-4 xl:py-5 rounded-2xl text-lg outline-none placeholder:text-slate-500 transition-all duration-300 shadow-inner hover:bg-slate-900/80"
            />
          </div>
          <button 
            type="submit" 
            disabled={isLoading || !prompt.trim()}
            className="group relative px-8 py-4 xl:py-5 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-white text-lg font-bold rounded-2xl shadow-[0_0_40px_rgba(14,165,233,0.3)] hover:shadow-[0_0_60px_rgba(14,165,233,0.5)] active:scale-95 disabled:opacity-50 disabled:active:scale-100 disabled:pointer-events-none transition-all duration-300 flex items-center justify-center gap-3 border border-white/20 whitespace-nowrap z-10"
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Wand2 className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />}
            {isLoading ? 'Generating' : 'Generate'}
          </button>
        </form>

        {/* Preview Area Component */}
        <div className={cn(
          "w-full max-w-3xl mx-auto rounded-3xl border border-white/10 bg-slate-900/50 backdrop-blur-2xl relative overflow-hidden transition-all duration-500 shadow-2xl hover:border-white/20",
          (mode === 'image' && (generatedImage || isLoading || !isContentReady)) ? "aspect-square sm:aspect-video" 
          : "min-h-[400px] text-left p-8 sm:p-12"
        )}>
          
          {/* Empty State */}
          {!isLoading && !isContentReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner mb-2 group-hover:scale-110 transition-transform duration-500">
                 {mode === 'image' ? <ImageIcon className="w-8 h-8 opacity-50" /> : <MessageSquare className="w-8 h-8 opacity-50" />}
              </div>
              <p className="text-lg font-medium tracking-wide">Your {mode} will appear here</p>
            </div>
          )}

          {/* Glowing Skeleton Loader */}
          {isLoading && !isContentReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-md z-10">
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent animate-[pulse_2s_ease-in-out_infinite]" />
              <Loader2 className="w-14 h-14 text-teal-400 animate-spin drop-shadow-xl mb-4 relative z-20" />
              <p className="text-teal-300 font-semibold tracking-widest uppercase text-sm drop-shadow-md relative z-20">Synthesizing...</p>
            </div>
          )}
          
          {/* Image Content */}
          {mode === 'image' && generatedImage && (
             <div className={cn("absolute inset-0 flex items-center justify-center bg-black/40 overflow-hidden", isLoading && "opacity-0")}>
              <img 
                src={generatedImage} 
                alt="Generated UI" 
                className="w-full h-full object-cover sm:object-contain bg-black shadow-inner animate-scale-in transition-transform duration-700 hover:scale-[1.05]"
                onLoad={() => setIsLoading(false)}
                onError={() => { setIsLoading(false); alert("Image load failed"); }}
              />
            </div>
          )}

          {/* Text Content */}
          {mode === 'text' && generatedText && (
            <div className={cn("w-full h-full text-slate-200 leading-loose text-lg whitespace-pre-wrap animate-fade-up font-medium", isLoading && "hidden")}>
              {generatedText}
            </div>
          )}

          {/* Background Overlay loading for regeneration */}
          {isLoading && isContentReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950/60 backdrop-blur-sm z-20 transition-opacity duration-300">
              <Loader2 className="w-10 h-10 text-teal-400 animate-spin drop-shadow-2xl" />
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
