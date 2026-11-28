/**
 * Crisp, warm Web Speech API Voice Guide for CRUMB THEORY.
 * Selects a clear, warm female narrator voice and supports Play, Pause, Resume, and Stop.
 */

export interface VoiceState {
  supported: boolean;
  speaking: boolean;
  paused: boolean;
  currentText: string;
  currentLabel: string;
  voiceName: string;
  rate: number;
}

type Listener = (state: VoiceState) => void;

class CrumbVoiceNarrator {
  private listeners = new Set<Listener>();
  private state: VoiceState = {
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    speaking: false,
    paused: false,
    currentText: '',
    currentLabel: 'Crumb Theory Guide',
    voiceName: 'Warm Studio Narrator',
    rate: 1.0,
  };
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private lastSpokenText = '';
  private lastSpokenLabel = 'Crumb Theory Guide';

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.pickVoice();
      window.speechSynthesis.onvoiceschanged = () => this.pickVoice();
    }
  }

  private pickVoice() {
    if (!this.state.supported) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    // Prioritize clear, warm female English voices across Chrome, Safari, Edge, and macOS/Windows
    const femalePriority = [
      'Google UK English Female',
      'Samantha',
      'Victoria',
      'Karen',
      'Moira',
      'Microsoft Aria',
      'Microsoft Jenny',
      'Microsoft Sonia',
      'Microsoft Zira',
      'Google US English',
      'Tessa',
      'Serena',
    ];

    for (const name of femalePriority) {
      const found = voices.find((v) =>
        v.name.toLowerCase().includes(name.toLowerCase())
      );
      if (found) {
        this.preferredVoice = found;
        this.state.voiceName = found.name;
        this.notify();
        return;
      }
    }

    const fallback =
      voices.find((v) => v.lang.startsWith('en-IN')) ||
      voices.find((v) => v.lang.startsWith('en-GB')) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      voices[0];

    if (fallback) {
      this.preferredVoice = fallback;
      this.state.voiceName = fallback.name;
      this.notify();
    }
  }

  private notify() {
    const snap = { ...this.state };
    this.listeners.forEach((fn) => fn(snap));
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): VoiceState {
    return { ...this.state };
  }

  setRate(rate: number) {
    this.state.rate = rate;
    this.notify();
  }

  pause() {
    if (!this.state.supported || !this.state.speaking || this.state.paused) return;
    try {
      window.speechSynthesis.pause();
      this.state.paused = true;
      this.notify();
    } catch {
      this.stop();
    }
  }

  resume() {
    if (!this.state.supported) return;
    if (this.state.paused) {
      try {
        window.speechSynthesis.resume();
        this.state.paused = false;
        this.notify();
      } catch {
        if (this.lastSpokenText) {
          this.speak(this.lastSpokenText, undefined, this.lastSpokenLabel);
        }
      }
    } else if (!this.state.speaking && this.lastSpokenText) {
      this.speak(this.lastSpokenText, undefined, this.lastSpokenLabel);
    }
  }

  togglePlayPause(fallbackText?: string, fallbackLabel?: string) {
    if (this.state.speaking && !this.state.paused) {
      this.pause();
    } else if (this.state.speaking && this.state.paused) {
      this.resume();
    } else if (fallbackText) {
      this.speak(fallbackText, undefined, fallbackLabel);
    } else if (this.lastSpokenText) {
      this.speak(this.lastSpokenText, undefined, this.lastSpokenLabel);
    }
  }

  stop() {
    if (this.state.supported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel quirk
      }
    }
    this.state.speaking = false;
    this.state.paused = false;
    this.state.currentText = '';
    this.notify();
  }

  speak(text: string, onDone?: () => void, label?: string) {
    if (!this.state.supported) {
      onDone?.();
      return;
    }

    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }

    if (!this.preferredVoice) this.pickVoice();

    const cleanLabel = label || 'Crumb Theory Voice Guide';
    this.lastSpokenText = text;
    this.lastSpokenLabel = cleanLabel;

    const utterance = new SpeechSynthesisUtterance(text);
    if (this.preferredVoice) utterance.voice = this.preferredVoice;
    utterance.rate = this.state.rate;
    utterance.pitch = 1.05;
    utterance.volume = 1;

    utterance.onstart = () => {
      this.state.speaking = true;
      this.state.paused = false;
      this.state.currentText = text;
      this.state.currentLabel = cleanLabel;
      this.notify();
    };

    utterance.onpause = () => {
      this.state.paused = true;
      this.notify();
    };

    utterance.onresume = () => {
      this.state.paused = false;
      this.notify();
    };

    utterance.onend = () => {
      this.state.speaking = false;
      this.state.paused = false;
      this.state.currentText = '';
      this.notify();
      onDone?.();
    };

    utterance.onerror = () => {
      this.state.speaking = false;
      this.state.paused = false;
      this.state.currentText = '';
      this.notify();
      onDone?.();
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const voiceNarrator = new CrumbVoiceNarrator();

export const CRISP_SECTION_SCRIPTS: Record<string, string> = {
  top: 'Welcome to Crumb Theory, where baking meets knowledge. Drag our real 3D Burnt Basque Cheesecake on its porcelain stand to inspect every side, watch the cream glaze drip, or tap to slice and burst the molten custard core.',
  'break-crumb':
    'Inside every crumb lies pure baking science. Pull the break slider or scroll down to split our artisan golden loaf in half and inspect the airy honeycomb crumb structure and falling golden crumbs.',
  collections:
    'Explore our signature eggless creations: Burnt Basque Cheesecake, Lemon, Chocolate Walnut, and Cinnamon Apple Tea Cakes. Click any cake to open its 3D slice and live gram batch scaler.',
  ebook:
    'Welcome to the 3D Crumb Theory Ebook Library. Hover or click any hardcover volume to swing open its cover 135 degrees, flip readable recipe pages, or filter across all 28 plus guides.',
  science:
    'Master four core baking pillars: emulsification, oven thermodynamics, eggless structure, and crumb texture. Reserve your seat in our online masterclass or offline studio batch.',
  faq:
    'Have questions about WhatsApp PDF delivery, eggless gram measurements, or beginner classes? Browse our quick answers or message us directly on WhatsApp.',
  community:
    'Access all official Crumb Theory WhatsApp groups, the free baking class classroom, our broadcast channel, and Instagram handle crumb theory dot in from one hub.',
};
