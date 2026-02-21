import { useEffect, useState, useRef, useCallback } from 'react';
import { Play, Power } from 'lucide-react';
import { audioEngine, Track, STEPS_COUNT, INITIAL_BPM } from './lib/audio';
import { Transport } from './components/Transport';
import { Sequencer } from './components/Sequencer';

// Initial Tracks Configuration
const createInitialTracks = (): Track[] => [
  {
    id: 'kick',
    name: 'KICK',
    type: 'membrane',
    steps: Array(STEPS_COUNT).fill({ active: false, note: 'C2' }),
    mute: false,
    solo: false,
    volume: -6,
    pan: 0,
    instrument: null,
  },
  {
    id: 'snare',
    name: 'SNARE',
    type: 'metal',
    steps: Array(STEPS_COUNT).fill({ active: false, note: 'C4' }),
    mute: false,
    solo: false,
    volume: -12,
    pan: 0,
    instrument: null,
  },
  {
    id: 'hihat',
    name: 'HIHAT',
    type: 'metal',
    steps: Array(STEPS_COUNT).fill({ active: false, note: 'C6' }),
    mute: false,
    solo: false,
    volume: -18,
    pan: 0,
    instrument: null,
  },
  {
    id: 'bass',
    name: 'BASS',
    type: 'synth',
    steps: Array(STEPS_COUNT).fill({ active: false, note: 'C2' }),
    mute: false,
    solo: false,
    volume: -10,
    pan: 0,
    instrument: null,
  },
  {
    id: 'lead',
    name: 'LEAD',
    type: 'synth',
    steps: Array(STEPS_COUNT).fill({ active: false, note: 'E4' }),
    mute: false,
    solo: false,
    volume: -12,
    pan: 0,
    instrument: null,
  },
];

export default function App() {
  const [isStarted, setIsStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(INITIAL_BPM);
  const [currentStep, setCurrentStep] = useState(0);
  const [tracks, setTracks] = useState<Track[]>(createInitialTracks());
  
  // Refs for audio engine sync
  const tracksRef = useRef(tracks);

  // Initialize Audio Engine
  const handleStart = async () => {
    await audioEngine.start();
    
    // Create instruments for tracks
    const initializedTracks = tracks.map(t => ({
      ...t,
      instrument: audioEngine.createInstrument(t.type)
    }));
    
    setTracks(initializedTracks);
    tracksRef.current = initializedTracks;
    
    audioEngine.updateTracks(initializedTracks);
    audioEngine.setStepCallback((step) => setCurrentStep(step));
    audioEngine.init();
    
    setIsStarted(true);
  };

  const togglePlay = () => {
    const playing = audioEngine.togglePlay();
    setIsPlaying(playing);
  };

  const handleBpmChange = (newBpm: number) => {
    setBpm(newBpm);
    audioEngine.setBpm(newBpm);
  };

  const handleStepToggle = (trackId: string, stepIndex: number) => {
    const newTracks = tracks.map(track => {
      if (track.id === trackId) {
        const newSteps = [...track.steps];
        newSteps[stepIndex] = { 
          ...newSteps[stepIndex], 
          active: !newSteps[stepIndex].active 
        };
        return { ...track, steps: newSteps };
      }
      return track;
    });
    
    setTracks(newTracks);
    tracksRef.current = newTracks;
    audioEngine.updateTracks(newTracks);
  };

  const handleMuteToggle = (trackId: string) => {
    const newTracks = tracks.map(t => 
      t.id === trackId ? { ...t, mute: !t.mute } : t
    );
    setTracks(newTracks);
    audioEngine.updateTracks(newTracks);
  };

  const handleSoloToggle = (trackId: string) => {
    const newTracks = tracks.map(t => 
      t.id === trackId ? { ...t, solo: !t.solo } : t
    );
    setTracks(newTracks);
    audioEngine.updateTracks(newTracks);
  };

  const handleVolumeChange = (trackId: string, volume: number) => {
    const newTracks = tracks.map(t => 
      t.id === trackId ? { ...t, volume } : t
    );
    setTracks(newTracks);
    audioEngine.updateTracks(newTracks);
  };

  if (!isStarted) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-black text-green-500 font-mono">
        <div className="mb-8 text-6xl font-bold tracking-tighter">MONODAW</div>
        <button
          onClick={handleStart}
          className="flex items-center gap-4 border border-green-500 px-8 py-4 text-xl hover:bg-green-500 hover:text-black transition-colors"
        >
          <Power size={24} />
          INITIALIZE SYSTEM
        </button>
        <div className="mt-8 text-xs text-zinc-600">v1.0.0 // READY</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col bg-zinc-950 p-8 font-mono text-zinc-300">
      <header className="mb-8 flex items-end justify-between border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter text-white">MONODAW</h1>
          <p className="text-xs text-zinc-500">SEQUENCER // WORKSTATION</p>
        </div>
        <div className="text-right text-xs text-zinc-600">
          DSP: ACTIVE<br/>
          LATENCY: 12ms
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4">
        <Transport 
          isPlaying={isPlaying} 
          bpm={bpm} 
          onPlayToggle={togglePlay} 
          onBpmChange={handleBpmChange}
        />
        
        <div className="flex-1 overflow-hidden rounded-sm border border-zinc-800 bg-black p-1">
          <Sequencer 
            tracks={tracks} 
            currentStep={currentStep}
            onStepToggle={handleStepToggle}
            onMuteToggle={handleMuteToggle}
            onSoloToggle={handleSoloToggle}
            onVolumeChange={handleVolumeChange}
          />
        </div>
      </div>
      
      <footer className="mt-4 flex justify-between text-[10px] text-zinc-700">
        <div>MEMORY: 64KB OK</div>
        <div>SYSTEM READY</div>
      </footer>
    </div>
  );
}
