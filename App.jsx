
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { analyzeVitalSigns } from './geminiService';
import VitalCard from './components/VitalCard';
import VitalsChart from './components/VitalsChart';
import { StatusBar } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';





const App = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [vitals, setVitals] = useState({ hr: 0, spo2: 0, rr: 0 });
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState('idle');
  const [isActive, setIsActive] = useState(false);
  const streamRef = useRef(null);
  const [statusBarHeight, setStatusBarHeight] = useState(0);


  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      StatusBar.getInfo()
        .then(info => setStatusBarHeight(info.height || 0))
        .catch(() => setStatusBarHeight(0));
    }
  }, []);



  const startCamera = async () => {
    try {
      setStatus('initializing');

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      });

      streamRef.current = mediaStream;

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }

      setIsActive(true);
      setStatus('idle');
    } catch (err) {
      console.error("Camera error:", err);
      setStatus('error');
      setIsActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    setStatus('idle');
  };

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.5).split(',')[1];
  }, []);

  useEffect(() => {
    let interval;
    if (isActive) {
      interval = setInterval(async () => {
        const frame = captureFrame();
        if (!frame) return;

        setStatus('analyzing');
        try {
          const result = await analyzeVitalSigns(frame);

          if (result?.error) {
            setStatus(result.error === 'low_light' ? 'low_light' : 'error');
          } else {
            setVitals(result);
            setStatus('idle');

            setHistory(prev => [
              ...prev,
              {
                time: new Date().toLocaleTimeString(),
                ...result
              }
            ].slice(-15));
          }
        } catch (e) {
          console.error('Analysis error:', e);
          setStatus('error');
        }
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isActive, captureFrame]);


  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6" style={{ paddingTop: statusBarHeight }}>


      <header className="flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            VitalScan Mobile
          </h1>
          <p className="text-slate-400 text-sm font-medium">rPPG AI Diagnostic Tool</p>
        </div>
        <button
          onClick={isActive ? stopCamera : startCamera}
          className={`w-full sm:w-auto px-10 py-4 rounded-2xl font-bold transition-all shadow-xl active:scale-95 ${isActive
              ? 'bg-rose-500 text-white shadow-rose-500/20'
              : 'bg-emerald-500 text-white shadow-emerald-500/20'
            }`}
        >
          {status === 'initializing' ? 'Initializing...' : (isActive ? 'Stop Scan' : 'Start Camera')}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative aspect-[4/3] sm:aspect-video bg-slate-900 rounded-[2rem] overflow-hidden border border-slate-800 shadow-2xl">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover scale-x-[-1] ${isActive ? 'block' : 'hidden'}`}
            />

            {!isActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 bg-slate-950/60 p-6 text-center">
                <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-4 border border-slate-700">
                  <svg className="w-10 h-10 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-200">Sensor Disconnected</h3>
                <p className="text-sm text-slate-400 max-w-xs mt-2">Position your face in good lighting and tap Start Camera to begin analysis.</p>
              </div>
            )}

            {isActive && (
              <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
                <div className="bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2 shadow-lg">
                  <div className={`w-2 h-2 rounded-full ${status === 'analyzing' ? 'bg-blue-500 animate-pulse' : 'bg-emerald-500'}`} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-white">
                    {status === 'analyzing' ? 'Processing Signal' : 'Live Bio-Feed'}
                  </span>
                </div>
              </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="bg-slate-900/30 rounded-3xl p-4 border border-slate-800">
            <VitalsChart data={history} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
          <VitalCard
            label="Pulse"
            value={vitals.hr || '--'}
            unit="BPM"
            color="text-rose-500"
            icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>}
          />
          <VitalCard
            label="Oxygen"
            value={vitals.spo2 || '--'}
            unit="%"
            color="text-blue-500"
            icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8z" /></svg>}
          />
          <VitalCard
            label="Breaths"
            value={vitals.rr || '--'}
            unit="RPM"
            color="text-emerald-500"
            icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v18m0-18l4 4m-4-4l-4 4m0 10l4 4m-4-4l4-4" /></svg>}
          />
        </div>
      </div>

      <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800 text-[10px] text-slate-500 text-center leading-relaxed">
        <strong>Note:</strong> To convert this to an APK, use Capacitor (<code>npx cap add android</code>). This app requires camera permissions and a stable internet connection for AI analysis.
      </div>
    </div>
  );
};

export default App;
