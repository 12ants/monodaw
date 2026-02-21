import * as Tone from 'tone';

// Types
export type Note = string;
export interface Step {
  active: boolean;
  note: Note;
}

export type TrackType = 'synth' | 'membrane' | 'metal';

export interface Track {
  id: string;
  name: string;
  type: TrackType;
  steps: Step[];
  mute: boolean;
  solo: boolean;
  volume: number;
  pan: number;
  instrument: Tone.PolySynth | Tone.MembraneSynth | Tone.MetalSynth | null;
}

export const STEPS_COUNT = 16;
export const INITIAL_BPM = 120;

class AudioEngine {
  private static instance: AudioEngine;
  private tracks: Track[] = [];
  private currentStep = 0;
  private isPlaying = false;
  private stepCallback: ((step: number) => void) | null = null;
  private loopId: number | null = null;

  private constructor() {}

  public static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  public async start() {
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }
    console.log('Audio Engine Context Started');
  }

  public updateTracks(tracks: Track[]) {
    this.tracks = tracks;
    // Update instrument volumes/pan if needed
    this.tracks.forEach(track => {
      if (track.instrument) {
        track.instrument.volume.rampTo(track.mute ? -Infinity : track.volume, 0.1);
      }
    });
  }

  public togglePlay() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  public play() {
    if (Tone.context.state !== 'running') {
      Tone.start();
    }
    Tone.Transport.start();
    this.isPlaying = true;
  }

  public stop() {
    Tone.Transport.stop();
    this.currentStep = 0;
    this.isPlaying = false;
    // Reset UI step
    if (this.stepCallback) this.stepCallback(0);
  }

  public setBpm(bpm: number) {
    Tone.Transport.bpm.value = bpm;
  }

  public setStepCallback(callback: (step: number) => void) {
    this.stepCallback = callback;
  }

  public init() {
    // Clear existing schedule if any (though we usually only init once)
    if (this.loopId !== null) {
      Tone.Transport.clear(this.loopId);
    }

    this.loopId = Tone.Transport.scheduleRepeat((time) => {
      const stepToDraw = this.currentStep;

      // Draw callback for UI sync
      Tone.Draw.schedule(() => {
        if (this.stepCallback) {
          this.stepCallback(stepToDraw);
        }
      }, time);

      // Audio scheduling
      this.tracks.forEach(track => {
        if (track.mute) return;
        
        // Handle Solo logic (if any track is soloed, mute others)
        const isAnySolo = this.tracks.some(t => t.solo);
        if (isAnySolo && !track.solo) return;

        const step = track.steps[this.currentStep];
        if (step && step.active && track.instrument) {
          if (track.type === 'membrane') {
             (track.instrument as Tone.MembraneSynth).triggerAttackRelease(step.note, "8n", time);
          } else if (track.type === 'metal') {
             (track.instrument as Tone.MetalSynth).triggerAttackRelease("16n", time, 0.6); // velocity
          } else if (track.type === 'synth') {
             (track.instrument as Tone.PolySynth).triggerAttackRelease(step.note, "8n", time);
          }
        }
      });

      this.currentStep = (this.currentStep + 1) % STEPS_COUNT;
    }, "16n");
  }

  public createInstrument(type: TrackType): Tone.PolySynth | Tone.MembraneSynth | Tone.MetalSynth {
    let instrument;
    switch (type) {
      case 'synth':
        instrument = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: "sawtooth" },
          envelope: { attack: 0.01, decay: 0.1, sustain: 0.3, release: 1 }
        }).toDestination();
        break;
      case 'membrane':
        instrument = new Tone.MembraneSynth().toDestination();
        break;
      case 'metal':
        instrument = new Tone.MetalSynth({
            envelope: { attack: 0.001, decay: 0.1, release: 0.01 },
            harmonicity: 5.1,
            modulationIndex: 32,
            resonance: 4000,
            octaves: 1.5
        }).toDestination();
        break;
      default:
        throw new Error(`Unknown instrument type: ${type}`);
    }
    return instrument;
  }
}

export const audioEngine = AudioEngine.getInstance();
