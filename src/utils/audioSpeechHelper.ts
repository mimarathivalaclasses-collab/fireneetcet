// Speech Synthesis Voice Helper for English Question Explanations

let currentUtterance: SpeechSynthesisUtterance | null = null;

// Clean text for natural English pronunciation (strip math tags, clean LaTeX)
export const cleanTextForSpeech = (text: string): string => {
  if (!text) return "";

  return text
    .replace(/\$\$(.*?)\$\$/g, "$1")
    .replace(/\$(.*?)\$/g, "$1")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "$1 divided by $2")
    .replace(/\\sqrt\{([^}]+)\}/g, "square root of $1")
    .replace(/\^2/g, " squared")
    .replace(/\^3/g, " cubed")
    .replace(/\\theta/g, "theta")
    .replace(/\\pi/g, "pi")
    .replace(/\\times/g, " times ")
    .replace(/\\pm/g, " plus or minus ")
    .replace(/\\approx/g, " approximately ")
    .replace(/\\Delta/g, "delta")
    .replace(/\\lambda/g, "lambda")
    .replace(/\\alpha/g, "alpha")
    .replace(/\\beta/g, "beta")
    .replace(/\\gamma/g, "gamma")
    .replace(/\\mu/g, "mu")
    .replace(/\\omega/g, "omega")
    .replace(/\\sigma/g, "sigma")
    .replace(/\\circ/g, " degrees")
    .replace(/\\cdot/g, " * ")
    .replace(/\\ge/g, " greater than or equal to ")
    .replace(/\\le/g, " less than or equal to ")
    .replace(/[#*`_~]/g, "")
    .trim();
};

// Play speech
export const speakExplanation = (
  text: string,
  options?: {
    lang?: "en-IN" | "en-US";
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (err: unknown) => void;
  }
) => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (options?.onError) {
      options.onError(new Error("Speech synthesis is not supported in this browser."));
    }
    return;
  }

  window.speechSynthesis.cancel();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return;

  const utterance = new SpeechSynthesisUtterance(cleaned);
  currentUtterance = utterance;

  utterance.lang = options?.lang || "en-IN";
  utterance.rate = options?.rate || 0.95;
  utterance.pitch = options?.pitch || 1.0;

  const voices = window.speechSynthesis.getVoices();
  if (voices && voices.length > 0) {
    const targetLang = options?.lang || "en-IN";
    const voiceMatch =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
      voices[0];

    if (voiceMatch) {
      utterance.voice = voiceMatch;
    }
  }

  utterance.onstart = () => {
    if (options?.onStart) options.onStart();
  };

  utterance.onend = () => {
    currentUtterance = null;
    if (options?.onEnd) options.onEnd();
  };

  utterance.onerror = (e) => {
    currentUtterance = null;
    if (options?.onError) options.onError(e);
  };

  window.speechSynthesis.speak(utterance);
};

export const stopExplanation = () => {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  }
};

export const isSpeakingAudio = () => {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    return window.speechSynthesis.speaking;
  }
  return false;
};
