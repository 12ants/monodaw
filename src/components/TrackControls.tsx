import { Volume2, VolumeX } from 'lucide-react';
import { Track } from '../lib/audio';
import { clsx } from 'clsx';

interface TrackControlsProps {
  track: Track;
  onMuteToggle: (id: string) => void;
  onSoloToggle: (id: string) => void;
  onVolumeChange: (id: string, volume: number) => void;
}

export function TrackControls({ track, onMuteToggle, onSoloToggle, onVolumeChange }: TrackControlsProps) {
  return (
    <div className="flex h-16 w-48 shrink-0 flex-col justify-between border-r border-zinc-800 bg-zinc-900/50 p-2 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold uppercase tracking-wider text-zinc-400">{track.name}</span>
        <div className="flex gap-1">
          <button
            onClick={() => onMuteToggle(track.id)}
            className={clsx(
              "flex h-5 w-5 items-center justify-center border text-[10px]",
              track.mute
                ? "border-red-500 bg-red-500/20 text-red-500"
                : "border-zinc-700 text-zinc-500 hover:border-zinc-500"
            )}
          >
            M
          </button>
          <button
            onClick={() => onSoloToggle(track.id)}
            className={clsx(
              "flex h-5 w-5 items-center justify-center border text-[10px]",
              track.solo
                ? "border-yellow-500 bg-yellow-500/20 text-yellow-500"
                : "border-zinc-700 text-zinc-500 hover:border-zinc-500"
            )}
          >
            S
          </button>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        {track.mute ? <VolumeX size={12} className="text-red-500" /> : <Volume2 size={12} className="text-zinc-500" />}
        <input
          type="range"
          min="-60"
          max="0"
          value={track.volume}
          onChange={(e) => onVolumeChange(track.id, parseFloat(e.target.value))}
          className="h-1 w-full appearance-none bg-zinc-800 accent-zinc-500 outline-none"
        />
      </div>
    </div>
  );
}
