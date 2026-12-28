import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

interface UseTextToSpeechReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string) => void;
  stop: () => void;
}

/* =========================================================
   CLEAN MARKDOWN BEFORE SPEAKING
========================================================= */

const cleanTextForSpeech = (text: string): string => {
  let clean = text;

  // Replace code blocks with a natural description.
  clean = clean.replace(
    /```[\s\S]*?```/g,
    "I've displayed the code on screen. "
  );

  // Remove inline code formatting.
  clean = clean.replace(/`([^`]+)`/g, "$1");

  // Convert Markdown links to visible text.
  clean = clean.replace(
    /\[([^\]]+)\]\([^)]+\)/g,
    "$1"
  );

  // Remove images.
  clean = clean.replace(
    /!\[([^\]]*)\]\([^)]+\)/g,
    "$1"
  );

  // Remove headings.
  clean = clean.replace(/^#{1,6}\s*/gm, "");

  // Remove bold and italic formatting.
  clean = clean.replace(/\*\*\*(.*?)\*\*\*/g, "$1");
  clean = clean.replace(/\*\*(.*?)\*\*/g, "$1");
  clean = clean.replace(/\*(.*?)\*/g, "$1");
  clean = clean.replace(/__(.*?)__/g, "$1");
  clean = clean.replace(/_(.*?)_/g, "$1");

  // Remove strikethrough.
  clean = clean.replace(/~~(.*?)~~/g, "$1");

  // Remove blockquote markers.
  clean = clean.replace(/^>\s*/gm, "");

  // Remove horizontal rules.
  clean = clean.replace(/^[-*_]{3,}\s*$/gm, "");

  // Remove list formatting.
  clean = clean.replace(/^\s*[-*+]\s+/gm, "");
  clean = clean.replace(/^\s*\d+\.\s+/gm, "");

  // Remove HTML tags.
  clean = clean.replace(/<[^>]*>/g, "");

  // Remove remaining Markdown characters.
  clean = clean.replace(/[{}[\]#*_~`|]/g, "");

  // Normalize whitespace.
  clean = clean.replace(/[ \t]+/g, " ");
  clean = clean.replace(/\n{2,}/g, ". ");
  clean = clean.replace(/\n/g, " ");

  // Clean repeated punctuation.
  clean = clean.replace(/\.{2,}/g, ".");
  clean = clean.replace(/\s+([,.!?])/g, "$1");

  return clean.trim();
};

/* =========================================================
   AERIX TEXT TO SPEECH
========================================================= */

export const useTextToSpeech =
  (): UseTextToSpeechReturn => {

    const [isSpeaking, setIsSpeaking] =
      useState(false);

    const [isSupported] = useState(
      () =>
        typeof window !== "undefined" &&
        "speechSynthesis" in window
    );

    const utteranceRef =
      useRef<SpeechSynthesisUtterance | null>(null);

    const mountedRef = useRef(true);

    const speechIdRef = useRef(0);

    const voicesRef =
      useRef<SpeechSynthesisVoice[]>([]);

    /* =====================================================
       LOAD AVAILABLE VOICES
    ===================================================== */

    const loadVoices = useCallback(() => {
      if (!isSupported) return;

      voicesRef.current =
        window.speechSynthesis.getVoices();

    }, [isSupported]);

    /* =====================================================
       SELECT PREFERRED VOICE
    ===================================================== */

    const getPreferredVoice = useCallback(() => {

      if (!isSupported) return null;

      const voices = voicesRef.current;

      if (!voices.length) return null;

      const preferredLanguages = [
        "en-IN",
        "en-GB",
        "en-US",
      ];

      for (const language of preferredLanguages) {

        const voice = voices.find(
          (item) =>
            item.lang.toLowerCase() ===
            language.toLowerCase()
        );

        if (voice) return voice;
      }

      return (
        voices.find((voice) =>
          voice.lang.toLowerCase().startsWith("en")
        ) ?? null
      );

    }, [isSupported]);

    /* =====================================================
       STOP CURRENT SPEECH
    ===================================================== */

    const stop = useCallback(() => {

      // Invalidate previous speech callbacks.
      speechIdRef.current += 1;

      if (isSupported) {
        window.speechSynthesis.cancel();
      }

      utteranceRef.current = null;

      if (mountedRef.current) {
        setIsSpeaking(false);
      }

    }, [isSupported]);

    /* =====================================================
       SPEAK TEXT
    ===================================================== */

    const speak = useCallback(
      (text: string) => {

        if (!isSupported || !text.trim()) return;

        const cleanText = cleanTextForSpeech(text);

        if (!cleanText) return;

        const synthesis =
          window.speechSynthesis;

        // Cancel any previous speech.
        synthesis.cancel();

        const currentSpeechId =
          ++speechIdRef.current;

        loadVoices();

        const utterance =
          new SpeechSynthesisUtterance(cleanText);

        utteranceRef.current = utterance;

        const preferredVoice =
          getPreferredVoice();

        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        utterance.lang =
          preferredVoice?.lang ?? "en-IN";

        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onstart = () => {

          if (
            !mountedRef.current ||
            currentSpeechId !== speechIdRef.current
          ) return;

          setIsSpeaking(true);
        };

        utterance.onend = () => {

          if (
            !mountedRef.current ||
            currentSpeechId !== speechIdRef.current
          ) return;

          setIsSpeaking(false);

          utteranceRef.current = null;
        };

        utterance.onerror = (event) => {

          if (
            !mountedRef.current ||
            currentSpeechId !== speechIdRef.current
          ) return;

          setIsSpeaking(false);

          utteranceRef.current = null;

          if (
            event.error === "canceled" ||
            event.error === "interrupted"
          ) return;

          console.error(
            "AERIX speech synthesis error:",
            event.error
          );
        };

        setIsSpeaking(true);

        synthesis.speak(utterance);

      },
      [
        isSupported,
        loadVoices,
        getPreferredVoice,
      ]
    );

    /* =====================================================
       VOICE AVAILABILITY
    ===================================================== */

    useEffect(() => {

      if (!isSupported) return;

      const synthesis =
        window.speechSynthesis;

      loadVoices();

      const handleVoicesChanged = () => {
        loadVoices();
      };

      synthesis.addEventListener(
        "voiceschanged",
        handleVoicesChanged
      );

      return () => {
        synthesis.removeEventListener(
          "voiceschanged",
          handleVoicesChanged
        );
      };

    }, [isSupported, loadVoices]);

    /* =====================================================
       COMPONENT CLEANUP
    ===================================================== */

    useEffect(() => {

      mountedRef.current = true;

      return () => {

        mountedRef.current = false;

        speechIdRef.current += 1;

        if (
          typeof window !== "undefined" &&
          "speechSynthesis" in window
        ) {
          window.speechSynthesis.cancel();
        }

        utteranceRef.current = null;
      };

    }, []);

    /* =====================================================
       RETURN
    ===================================================== */

    return {
      isSpeaking,
      isSupported,
      speak,
      stop,
    };
  };

export default useTextToSpeech;