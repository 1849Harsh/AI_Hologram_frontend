import { useCallback, useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker, type HandLandmarkerResult, type NormalizedLandmark } from "@mediapipe/tasks-vision";
import { useInteractionManager } from "../interaction";
import { GESTURES, type GestureType, type HumanInterfaceStatus } from "../types/humanInterface";

const VISION_WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm";
const HAND_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

interface HumanInterfaceState {
  status: HumanInterfaceStatus;
  cameraEnabled: boolean;
  microphoneEnabled: boolean;
  handDetected: boolean;
  handTrackingEnabled: boolean;
  gesture: GestureType;
  audioLevel: number;
  message: string;
  transcript: string;
  speechSupported: boolean;
}

const INITIAL_STATE: HumanInterfaceState = {
  status: "idle",
  cameraEnabled: false,
  microphoneEnabled: false,
  handDetected: false,
  handTrackingEnabled: false,
  gesture: GESTURES.NONE,
  audioLevel: 0,
  message: "Human interface is offline",
  transcript: "",
  speechSupported: false,
};

function landmarkDistance(first: NormalizedLandmark, second: NormalizedLandmark) {
  return Math.hypot(first.x - second.x, first.y - second.y, first.z - second.z);
}

function isExtended(landmarks: NormalizedLandmark[], tip: number, pip: number) {
  return landmarks[tip].y < landmarks[pip].y;
}

function isThumbUp(landmarks: NormalizedLandmark[]) {
  return landmarks[4].y < landmarks[3].y && landmarks[4].y < landmarks[2].y &&
    !isExtended(landmarks, 8, 6) && !isExtended(landmarks, 12, 10) &&
    !isExtended(landmarks, 16, 14) && !isExtended(landmarks, 20, 18);
}

function isThumbDown(landmarks: NormalizedLandmark[]) {
  return landmarks[4].y > landmarks[3].y && landmarks[4].y > landmarks[2].y &&
    !isExtended(landmarks, 8, 6) && !isExtended(landmarks, 12, 10) &&
    !isExtended(landmarks, 16, 14) && !isExtended(landmarks, 20, 18);
}

function detectGesture(result: HandLandmarkerResult): GestureType {
  const landmarks = result.landmarks[0];
  if (!landmarks) return GESTURES.NONE;

  const pinchDistance = landmarkDistance(landmarks[4], landmarks[8]);
  const indexExtended = isExtended(landmarks, 8, 6);
  const middleExtended = isExtended(landmarks, 12, 10);
  const ringExtended = isExtended(landmarks, 16, 14);
  const pinkyExtended = isExtended(landmarks, 20, 18);
  const extendedCount = [indexExtended, middleExtended, ringExtended, pinkyExtended].filter(Boolean).length;

  if (isThumbUp(landmarks)) return GESTURES.THUMBS_UP;
  if (isThumbDown(landmarks)) return GESTURES.THUMBS_DOWN;
  if (pinchDistance < 0.075 && middleExtended && !ringExtended && !pinkyExtended) return GESTURES.OK;
  if (pinchDistance < 0.075) return GESTURES.PINCH;

  if (extendedCount >= 3) return GESTURES.STOP;
  if (indexExtended && middleExtended && !ringExtended && !pinkyExtended) return GESTURES.PEACE;
  if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) return GESTURES.POINT;
  if (extendedCount === 0) return GESTURES.FIST;
  return GESTURES.NONE;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}

function getAudioLevel(analyser: AnalyserNode, buffer: Uint8Array) {
  analyser.getByteTimeDomainData(buffer as Uint8Array<ArrayBuffer>);
  let sum = 0;
  for (const value of buffer) {
    const normalized = (value - 128) / 128;
    sum += normalized * normalized;
  }
  return Math.min(1, Math.sqrt(sum / buffer.length) * 3.5);
}

async function createHandTracker() {
  const vision = await FilesetResolver.forVisionTasks(VISION_WASM_URL);
  const options = {
    baseOptions: { modelAssetPath: HAND_MODEL_URL },
    runningMode: "VIDEO" as const,
    numHands: 1,
    minHandDetectionConfidence: 0.6,
    minHandPresenceConfidence: 0.6,
    minTrackingConfidence: 0.6,
  };

  try {
    return await HandLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { ...options.baseOptions, delegate: "GPU" },
    });
  } catch {
    return HandLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { ...options.baseOptions, delegate: "CPU" },
    });
  }
}

export function useHumanInterface() {
  const manager = useInteractionManager();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioBufferRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const previousGestureRef = useRef<GestureType>(GESTURES.NONE);
  const lastTelemetryRef = useRef(0);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef("");
  const [state, setState] = useState(INITIAL_STATE);

  const stop = useCallback(() => {
    if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    landmarkerRef.current?.close();
    landmarkerRef.current = null;
    void audioContextRef.current?.close();
    audioContextRef.current = null;
    analyserRef.current = null;
    audioBufferRef.current = null;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    finalTranscriptRef.current = "";
    setState({ ...INITIAL_STATE });
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState((current) => ({ ...current, status: "unavailable", message: "Camera and microphone are not supported here" }));
      return;
    }

    setState((current) => ({ ...current, status: "starting", message: "Requesting local sensor access…" }));
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {
          // The stream can still be used after a browser blocks autoplay.
        }
      }

      let microphoneEnabled = false;
      try {
        const audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        audioContext.createMediaStreamSource(stream).connect(analyser);
        audioContextRef.current = audioContext;
        analyserRef.current = analyser;
        audioBufferRef.current = new Uint8Array(analyser.fftSize);
        microphoneEnabled = stream.getAudioTracks().some((track) => track.readyState === "live");
      } catch {
        microphoneEnabled = false;
      }

      setState((current) => ({ ...current, status: "active", cameraEnabled: stream.getVideoTracks().length > 0, microphoneEnabled, message: "Camera active · starting hand tracking…" }));

      const Recognition = (window as Window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor }).SpeechRecognition ??
        (window as Window & { webkitSpeechRecognition?: SpeechRecognitionConstructor }).webkitSpeechRecognition;
      if (Recognition && microphoneEnabled) {
        const recognition = new Recognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";
        recognition.onresult = (event) => {
          let interimTranscript = "";
          for (let index = event.resultIndex; index < event.results.length; index += 1) {
            const result = event.results[index];
            if (result.isFinal) {
              finalTranscriptRef.current += `${result[0].transcript} `;
            } else {
              interimTranscript += result[0].transcript;
            }
          }
          const transcript = `${finalTranscriptRef.current}${interimTranscript}`.trim();
          if (transcript) setState((current) => ({ ...current, transcript }));
        };
        recognition.onerror = () => setState((current) => ({ ...current, message: "Microphone active · speech transcript unavailable" }));
        recognition.onend = () => {
          if (streamRef.current) {
            try { recognition.start(); } catch { /* browser is already restarting */ }
          }
        };
        recognitionRef.current = recognition;
        try { recognition.start(); } catch { /* speech permission may be unavailable */ }
        setState((current) => ({ ...current, speechSupported: true }));
      }

      try {
        landmarkerRef.current = await createHandTracker();
        setState((current) => ({ ...current, handTrackingEnabled: true, message: "Human interface active" }));
      } catch {
        setState((current) => ({ ...current, message: "Camera active · hand tracking unavailable" }));
      }
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      const denied = error instanceof DOMException && error.name === "NotAllowedError";
      const inUse = error instanceof DOMException && error.name === "NotReadableError";
      const unavailable = error instanceof DOMException && error.name === "NotFoundError";
      const message = denied
        ? "Sensor access was declined"
        : inUse
          ? "Camera or microphone is already in use"
          : unavailable
            ? "No camera or microphone was found"
            : "Unable to access local sensors";
      setState((current) => ({ ...current, status: denied ? "denied" : "error", message }));
    }
  }, []);

  useEffect(() => {
    if (state.status !== "active") return undefined;
    let running = true;
    const detect = () => {
      if (!running) return;
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;
      let gesture: GestureType = GESTURES.NONE;
      let handDetected = false;
      if (video && landmarker && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        const result = landmarker.detectForVideo(video, performance.now());
        handDetected = result.landmarks.length > 0;
        gesture = detectGesture(result);
        if (gesture !== previousGestureRef.current) {
          manager.dispatch({ type: "GESTURE_DETECTED", gesture, pointer: { x: 0, y: 0 }, timestamp: Date.now() });
          previousGestureRef.current = gesture;
        }
      }
      const audioLevel = analyserRef.current && audioBufferRef.current ? getAudioLevel(analyserRef.current, audioBufferRef.current) : 0;
      const now = performance.now();
      if (now - lastTelemetryRef.current >= 100) {
        const presence = Math.max(audioLevel, handDetected ? 0.35 : 0);
        manager.dispatch({ type: "HUMAN_PRESENCE", intensity: presence, pointer: { x: 0, y: 0 }, timestamp: Date.now() });
        setState((current) => ({ ...current, handDetected, gesture, audioLevel }));
        lastTelemetryRef.current = now;
      }
      animationFrameRef.current = requestAnimationFrame(detect);
    };
    animationFrameRef.current = requestAnimationFrame(detect);
    return () => {
      running = false;
      if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [manager, state.status]);

  useEffect(() => stop, [stop]);

  return { ...state, videoRef, start, stop };
}
