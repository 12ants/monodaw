import { Play, Square, Volume2 } from 'lucide-react';
import { useState, ChangeEvent } from 'react';

interface TransportProps {
  isPlaying: boolean;
  bpm: number;
  onPlayToggle: () => void;
  onBpmChange: (bpm: number) => void;
}

export function Transport({ isPlaying, bpm, onPlayToggle, onBpmChange }: TransportProps) {
  const [localBpm, setLocalBpm] = useState(bpm);

  const handleBpmChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setLocalBpm(val);
    onBpmChange(val);
  };

  return (
    <div className="flex items-center gap-6 border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-center gap-2">
        <button
          onClick={onPlayToggle}
          className={`flex h-10 w-10 items-center justify-center border transition-colors ${
            isPlaying
              ? 'border-green-500 bg-green-500/10 text-green-500'
              : 'border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800'
          }`}
        >
          {isPlaying ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-bold text-zinc-500">BPM</span>
        <div className="relative">
          <input
            type="number"
            value={localBpm}
            onChange={handleBpmChange}
            className="h-10 w-20 border border-zinc-700 bg-black px-2 text-center text-lg font-bold text-green-500 focus:border-green-500 focus:outline-none"
          />
        </div>
        <input
          type="range"
          min="60"
          max="200"
          value={localBpm}
          onChange={handleBpmChange}
          className="h-2 w-32 appearance-none bg-zinc-800 accent-green-500 outline-none"
        />
      </div>

      <div className="ml-auto flex items-center gap-2 text-zinc-500">
        <Volume2 size={16} />
        <span className="text-xs">MASTER</span>
      </div>
    </div>
  );
}
