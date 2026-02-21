import { clsx } from 'clsx';
import { Track, STEPS_COUNT } from '../lib/audio';
import { TrackControls } from './TrackControls';

interface SequencerProps {
  tracks: Track[];
  currentStep: number;
  onStepToggle: (trackId: string, stepIndex: number) => void;
  onMuteToggle: (id: string) => void;
  onSoloToggle: (id: string) => void;
  onVolumeChange: (id: string, volume: number) => void;
}

export function Sequencer({ 
  tracks, 
  currentStep, 
  onStepToggle,
  onMuteToggle,
  onSoloToggle,
  onVolumeChange
}: SequencerProps) {
  return (
    <div className="flex flex-col border border-zinc-800 bg-black">
      {tracks.map((track) => (
        <div key={track.id} className="flex border-b border-zinc-800 last:border-b-0">
          <TrackControls 
            track={track} 
            onMuteToggle={onMuteToggle}
            onSoloToggle={onSoloToggle}
            onVolumeChange={onVolumeChange}
          />
          
          <div className="flex flex-1 items-center gap-1 bg-zinc-950 p-1">
            {track.steps.map((step, index) => {
              const isCurrent = currentStep === index;
              const isBeat = index % 4 === 0;
              
              return (
                <button
                  key={index}
                  onClick={() => onStepToggle(track.id, index)}
                  className={clsx(
                    "relative h-full flex-1 border transition-all duration-75",
                    // Active State
                    step.active 
                      ? "border-green-500 bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]" 
                      : "bg-transparent hover:bg-zinc-900",
                    // Border color for inactive
                    !step.active && (isBeat ? "border-zinc-700" : "border-zinc-800"),
                    // Current step indicator
                    isCurrent && !step.active && "bg-zinc-800",
                    isCurrent && step.active && "brightness-125"
                  )}
                >
                  {isCurrent && (
                    <div className="absolute inset-0 bg-white/10" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
