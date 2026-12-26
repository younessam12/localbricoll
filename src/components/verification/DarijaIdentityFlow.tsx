"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Camera, CarFront, Check, ChevronLeft, CircleAlert, Clock3, CreditCard, LoaderCircle, RotateCcw, ShieldCheck, ScanLine } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { uiText } from "@/lib/ui-translations";

type IdentityState = "unverified" | "pending" | "verified" | "rejected";
type Capture = Blob | null;
type Challenge = "right" | "left" | "up" | "down" | "blink";
type FaceResult = { faceLandmarks?: Array<Array<{ x: number; y: number }>>; faceBlendshapes?: Array<{ categories: Array<{ categoryName: string; score: number }> }> };
type FaceTask = { detectForVideo: (video: HTMLVideoElement, timestamp: number) => FaceResult; close: () => void };
type FaceTaskApi = { FaceLandmarker: { createFromOptions: (options: Record<string, unknown>) => Promise<FaceTask> } };
type FaceDescriptorResult = { face: Array<{ embedding?: number[] }> };
type HumanInstance = { load: () => Promise<void>; detect: (image: HTMLImageElement) => Promise<FaceDescriptorResult>; match: { similarity: (first: number[], second: number[]) => number } };
type HumanApi = { Human?: new (config: Record<string, unknown>) => HumanInstance; default?: { Human?: new (config: Record<string, unknown>) => HumanInstance } };
type OcrWorker = { recognize: (image: Blob) => Promise<{ data: { text: string } }>; terminate: () => Promise<void> };
type OcrApi = { createWorker: (languages: string, oem?: number, options?: Record<string, unknown>) => Promise<OcrWorker> };
type AiCheck = { faceScore: number | null; faceFound: boolean; ocrName: string; ocrCin: string; nameMatch: boolean | null };
type DocumentType = "id_card" | "passport" | "driving_license";

function loadRemoteModule(url: string) {
  const importRemote = new Function("url", "return import(url)") as (path: string) => Promise<unknown>;
  return importRemote(url);
}

function imageFromBlob(blob: Blob) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image(); const url = URL.createObjectURL(blob);
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("تعذر تحليل الصورة")); };
    image.src = url;
  });
}

function cleanName(value: string) {
  return value.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim();
}

function editSimilarity(a: string, b: string) {
  const left = Array.from(a); const right = Array.from(b);
  if (!left.length || !right.length) return 0;
  let previous = right.map((_, index) => index + 1);
  for (let i = 0; i < left.length; i++) {
    const current = [i + 1];
    for (let j = 0; j < right.length; j++) current[j + 1] = Math.min(current[j] + 1, previous[j + 1] + 1, previous[j] + (left[i] === right[j] ? 0 : 1));
    previous = current;
  }
  return 1 - previous[right.length] / Math.max(left.length, right.length);
}

function extractIdentityText(text: string, accountName: string) {
  const cin = text.match(/\b[A-Z]{1,2}\s*[- ]?\s*\d{5,8}\b/i)?.[0]?.replace(/[\s-]/g, "").toUpperCase() ?? "";
  const lines = text.split(/[\r\n]+/).map((line) => line.replace(/\s+/g, " ").trim()).filter((line) => line.length > 2);
  const labelLine = lines.find((line) => /(?:nom|name|الاسم|النسب|اللقب)/i.test(line));
  const labelValue = labelLine?.replace(/.*?(?:nom|name|الاسم|النسب|اللقب)\s*[:：-]?\s*/i, "").trim();
  const name = labelValue && cleanName(labelValue).length > 2
    ? labelValue
    : lines.filter((line) => !/\d{4,}|\b(?:cin|cnie|royaume|kingdom|maroc|morocco)\b/i.test(line)).sort((a, b) => cleanName(b).length - cleanName(a).length)[0] ?? "";
  const registered = cleanName(accountName); const cardName = cleanName(name);
  const accountTokens = registered.split(" ").filter((part) => part.length > 1);
  const cardTokens = new Set(cardName.split(" ").filter((part) => part.length > 1));
  const overlap = accountTokens.length ? accountTokens.filter((part) => [...cardTokens].some((token) => editSimilarity(part, token) >= 0.78)).length / accountTokens.length : 0;
  const match = Boolean(registered && cardName && (overlap >= 0.5 || editSimilarity(registered, cardName) >= 0.68));
  return { name: name.slice(0, 240), cin, match };
}

async function runAiChecks(front: Blob, selfie: Blob, registeredName: string, documentType: DocumentType): Promise<AiCheck> {
  const result: AiCheck = { faceScore: null, faceFound: false, ocrName: "", ocrCin: "", nameMatch: null };
  const [humanModule, ocrModule] = await Promise.all([
    loadRemoteModule("https://cdn.jsdelivr.net/npm/@vladmandic/human@3.3.6/dist/human.esm.js"),
    loadRemoteModule("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.esm.min.js"),
  ]);
  const humanApi = humanModule as HumanApi;
  const HumanConstructor = humanApi.Human ?? humanApi.default?.Human;
  const ocrApi = ocrModule as OcrApi;
  if (!HumanConstructor || typeof ocrApi.createWorker !== "function") throw new Error("أداة التحليل ما تحمّلاتش");
  const human = new HumanConstructor({
    backend: "webgl",
    modelBasePath: "https://cdn.jsdelivr.net/npm/@vladmandic/human@3.3.6/models/",
    face: { enabled: true, detector: { enabled: true, rotation: true, maxDetected: 1 }, mesh: { enabled: true }, description: { enabled: true }, attention: { enabled: false }, iris: { enabled: false }, emotion: { enabled: false } },
    body: { enabled: false }, hand: { enabled: false }, object: { enabled: false }, gesture: { enabled: false }, segmentation: { enabled: false },
  });
  let worker: OcrWorker | null = null;
  try {
    await human.load();
    const [cardImage, selfieImage] = await Promise.all([imageFromBlob(front), imageFromBlob(selfie)]);
    const [cardFaces, selfieFaces] = await Promise.all([human.detect(cardImage), human.detect(selfieImage)]);
    const cardEmbedding = cardFaces.face[0]?.embedding;
    const selfieEmbedding = selfieFaces.face[0]?.embedding;
    result.faceFound = Boolean(cardEmbedding && selfieEmbedding);
    if (cardEmbedding && selfieEmbedding) result.faceScore = Math.max(0, Math.min(100, Math.round(human.match.similarity(cardEmbedding, selfieEmbedding) * 100)));
    worker = await ocrApi.createWorker("ara+eng", 1, { workerPath: "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js", langPath: "https://tessdata.projectnaptha.com/4.0.0", corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@5" });
    if (documentType === "id_card") {
      const recognized = await worker.recognize(front);
      const parsed = extractIdentityText(recognized.data.text, registeredName);
      result.ocrName = parsed.name; result.ocrCin = parsed.cin; result.nameMatch = parsed.match;
    } else {
      const recognized = await worker.recognize(front);
      result.ocrName = recognized.data.text.split(/[\r\n]+/).map((line) => line.trim()).filter(Boolean).slice(0, 3).join(" ").slice(0, 240);
      result.ocrCin = "";
      result.nameMatch = null;
    }
    return result;
  } finally {
    if (worker) await worker.terminate().catch(() => undefined);
  }
}

function GuideIllustration({ kind }: { kind: "intro" | "front" | "back" | "face" | "done" }) {
  if (kind === "face") return <svg viewBox="0 0 220 150" role="img" aria-label="رسم توضيحي للوجه" className="mx-auto h-32 w-full max-w-52"><ellipse cx="110" cy="76" rx="51" ry="64" fill="#eef6f0" stroke="#14432f" strokeWidth="3" strokeDasharray="7 5"/><path d="M89 68h1m40 0h1M97 98q13 10 26 0" stroke="#14432f" strokeWidth="4" strokeLinecap="round" fill="none"/><path d="M23 75h18m138 0h18" stroke="#e47724" strokeWidth="3" strokeLinecap="round"/><path d="m32 67 9 8-9 8m156-16-9 8 9 8" fill="none" stroke="#e47724" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if (kind === "done") return <svg viewBox="0 0 220 150" role="img" aria-label="رسم تأكيد الهوية" className="mx-auto h-32 w-full max-w-52"><path d="M110 15 175 40v42c0 29-24 48-65 63C69 130 45 111 45 82V40z" fill="#eef6f0" stroke="#14432f" strokeWidth="4"/><path d="m77 77 22 22 45-48" fill="none" stroke="#e47724" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  return <svg viewBox="0 0 240 150" role="img" aria-label={kind === "back" ? "رسم البطاقة من اللور" : "رسم البطاقة الوطنية"} className="mx-auto h-32 w-full max-w-56"><rect x="25" y="28" width="190" height="112" rx="16" fill="#eef6f0" stroke="#14432f" strokeWidth="3"/><rect x="43" y="45" width="47" height="58" rx="9" fill="#d2e7d8" stroke="#7fa98c" strokeWidth="2"/>{kind === "back" ? <><path d="M108 58h85M108 77h85M108 96h85M108 115h60" stroke="#14432f" strokeWidth="4" strokeLinecap="round"/><path d="M36 122h165" stroke="#e47724" strokeWidth="4" strokeDasharray="5 5"/></> : <><circle cx="66" cy="65" r="11" fill="#14432f"/><path d="M48 94q18-18 36 0M108 55h85M108 77h72M108 99h85" stroke="#14432f" strokeWidth="4" strokeLinecap="round"/><path d="M193 119h12" stroke="#e47724" strokeWidth="5" strokeLinecap="round"/></>}</svg>;
}

function measureFrame(video: HTMLVideoElement, kind: "card" | "face") {
  if (!video.videoWidth || !video.videoHeight) return { good: false, stable: false, brightness: 0, sharpness: 0, sample: new Uint8Array() };
  const canvas = document.createElement("canvas");
  canvas.width = 96; canvas.height = 64;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { good: false, stable: false, brightness: 0, sharpness: 0, sample: new Uint8Array() };
  const width = kind === "card" ? 0.78 : 0.48;
  const height = kind === "card" ? 0.66 : 0.72;
  const sx = video.videoWidth * (0.5 - width / 2), sy = video.videoHeight * (0.5 - height / 2);
  ctx.drawImage(video, sx, sy, video.videoWidth * width, video.videoHeight * height, 0, 0, 96, 64);
  const pixels = ctx.getImageData(0, 0, 96, 64).data;
  const gray = new Uint8Array(96 * 64); let total = 0;
  for (let i = 0; i < gray.length; i++) { const v = Math.round(pixels[i * 4] * .299 + pixels[i * 4 + 1] * .587 + pixels[i * 4 + 2] * .114); gray[i] = v; total += v; }
  const brightness = total / gray.length; let lapTotal = 0, lapSq = 0, n = 0;
  for (let y = 1; y < 63; y++) for (let x = 1; x < 95; x++) { const i = y * 96 + x; const lap = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - 96] - gray[i + 96]; lapTotal += lap; lapSq += lap * lap; n++; }
  const sharpness = lapSq / n - (lapTotal / n) ** 2;
  const edgeRows = [7, 56], edgeCols = [7, 88]; let edgeScore = 0, edgeCount = 0;
  for (let x = 12; x < 84; x++) { edgeScore += Math.abs(gray[edgeRows[0] * 96 + x] - gray[(edgeRows[0] + 2) * 96 + x]) + Math.abs(gray[edgeRows[1] * 96 + x] - gray[(edgeRows[1] - 2) * 96 + x]); edgeCount += 2; }
  for (let y = 12; y < 52; y++) { edgeScore += Math.abs(gray[y * 96 + edgeCols[0]] - gray[y * 96 + edgeCols[0] + 2]) + Math.abs(gray[y * 96 + edgeCols[1]] - gray[y * 96 + edgeCols[1] - 2]); edgeCount += 2; }
  const edgeCoverage = edgeScore / edgeCount;
  return { good: brightness > 42 && brightness < 235 && sharpness > 90 && (kind === "face" || edgeCoverage > 10), stable: true, brightness, sharpness, sample: gray };
}

function blobFromCanvas(video: HTMLVideoElement, mirror = false): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1280 / video.videoWidth, 960 / video.videoHeight);
    canvas.width = Math.round(video.videoWidth * scale); canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d"); if (!ctx) return reject(new Error("canvas"));
    if (mirror) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("capture")), "image/jpeg", 0.78);
  });
}

export function DarijaIdentityFlow({ initialStatus, initialReason, reviewedAt, registeredName }: { initialStatus: IdentityState; initialReason: string | null; reviewedAt: string | null; registeredName: string }) {
  const { lang } = useLang();
  const t = uiText[lang];
  const challengeLabels: Record<Challenge, string> = lang === "ar"
    ? { right: "أدر رأسك إلى اليمين", left: "أدر رأسك إلى اليسار", up: "ارفع رأسك إلى الأعلى", down: "اخفض رأسك", blink: "ارمش بعينيك" }
    : lang === "fr"
      ? { right: "Tournez la tête à droite", left: "Tournez la tête à gauche", up: "Levez la tête", down: "Baissez la tête", blink: "Clignez des yeux" }
      : { right: "Turn your head right", left: "Turn your head left", up: "Raise your head", down: "Lower your head", blink: "Blink your eyes" };
  const [status, setStatus] = useState<IdentityState>(initialStatus);
  const [reason, setReason] = useState(initialReason);
  const [documentType, setDocumentType] = useState<DocumentType>("id_card");
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [front, setFront] = useState<Capture>(null); const [back, setBack] = useState<Capture>(null); const [selfie, setSelfie] = useState<Capture>(null);
  const [stream, setStream] = useState<MediaStream | null>(null); const [cameraError, setCameraError] = useState(""); const [qualityError, setQualityError] = useState(""); const [qualityReady, setQualityReady] = useState(false);
  const [stableMs, setStableMs] = useState(0); const [busy, setBusy] = useState(false); const [aiProgress, setAiProgress] = useState(""); const [error, setError] = useState(""); const [challengeList, setChallengeList] = useState<Challenge[]>([]); const [challengeIndex, setChallengeIndex] = useState(0); const [modelReady, setModelReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null); const priorSample = useRef<Uint8Array | null>(null); const stableStart = useRef(0); const capturedOnce = useRef(false); const detectorRef = useRef<FaceTask | null>(null); const challengeStart = useRef(0); const lastBlink = useRef(false);

  const stopCamera = useCallback(() => { stream?.getTracks().forEach((track) => track.stop()); setStream(null); priorSample.current = null; stableStart.current = 0; capturedOnce.current = false; }, [stream]);
  useEffect(() => () => { stream?.getTracks().forEach((track) => track.stop()); detectorRef.current?.close(); }, [stream]);
  useEffect(() => { if (videoRef.current && stream) { videoRef.current.srcObject = stream; void videoRef.current.play().catch(() => setCameraError("ما قدرناش نشغلو الكاميرا. عاود المحاولة.")); } }, [stream, step]);

  const startCamera = useCallback(async () => {
    setCameraError(""); setQualityError(""); setStableMs(0); setQualityReady(false);
    if (!navigator.mediaDevices?.getUserMedia) { setCameraError("الكاميرا ما متاحةش. حل الصفحة فمتصفح الهاتف وسمح باستعمال الكاميرا."); return; }
    try { const next = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: step === 3 ? "user" : { ideal: "environment" }, width: { ideal: step === 3 ? 960 : 1280 }, height: { ideal: step === 3 ? 1280 : 960 } } }); setStream(next); }
    catch { setCameraError("ما قدرناش نوصلو للكاميرا. سمح باستعمالها من إعدادات المتصفح، وتأكد باللي الصفحة محلولة بـ HTTPS."); }
  }, [step]);

  // Starting the browser camera is an external synchronization for step transitions.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if ((step === 1 || step === 2 || step === 3) && !front && step !== 2 && step !== 3) void startCamera(); if (step === 2 && front && documentType !== "passport" && !back) void startCamera(); if (step === 3 && front && (documentType === "passport" || back) && !selfie) void startCamera(); }, [step, front, back, selfie, startCamera, documentType]);

  const capture = useCallback(async (kind: "front" | "back" | "selfie") => {
    const video = videoRef.current; if (!video) return;
    try { const blob = await blobFromCanvas(video, kind === "selfie"); stopCamera(); setQualityError(""); if (kind === "front") setFront(blob); else if (kind === "back") setBack(blob); else setSelfie(blob); }
    catch { setQualityError("ما قدرناش ناخدو التصويرة. عاود المحاولة."); }
  }, [stopCamera]);

  useEffect(() => {
    if (!stream || step === 3) return;
    const timer = window.setInterval(() => {
      const video = videoRef.current; if (!video || video.readyState < 2 || capturedOnce.current) return;
      const check = measureFrame(video, "card");
      if (!check.good) { stableStart.current = 0; priorSample.current = check.sample; setStableMs(0); setQualityReady(false); setQualityError(check.brightness < 42 ? "الضو ضعيف. صور فبلاصة مضوية." : check.sharpness <= 90 ? "الصورة مغبشة. ثبت الهاتف ونظف العدسة." : "قرب البطاقة وخليها كاملة وسط الإطار."); return; }
      setQualityReady(true);
      const prev = priorSample.current; let motion = 999;
      if (prev?.length === check.sample.length) { let sum = 0; for (let i = 0; i < prev.length; i += 3) sum += Math.abs(prev[i] - check.sample[i]); motion = sum / (prev.length / 3); }
      priorSample.current = check.sample;
      if (motion < 7) { if (!stableStart.current) stableStart.current = Date.now(); const duration = Date.now() - stableStart.current; setStableMs(duration); if (duration >= 1000) { capturedOnce.current = true; void capture(step === 1 ? "front" : "back"); } }
      else { stableStart.current = Date.now(); setStableMs(0); }
    }, 180);
    return () => window.clearInterval(timer);
  }, [stream, step, capture]);

  useEffect(() => {
    if (step !== 3 || !stream) return;
    let live = true;
    const load = async () => {
      try {
        if (!detectorRef.current) {
          const loadModule = new Function("url", "return import(url)") as (url: string) => Promise<FaceTaskApi>;
          const vision = await loadModule("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/+esm");
          const options = { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task", delegate: "GPU" }, runningMode: "VIDEO", numFaces: 1, outputFaceBlendshapes: true };
          try { detectorRef.current = await vision.FaceLandmarker.createFromOptions(options); }
          catch { detectorRef.current = await vision.FaceLandmarker.createFromOptions({ ...options, baseOptions: { ...options.baseOptions, delegate: "CPU" } }); }
        }
        if (live) setModelReady(true);
      } catch { if (live) setCameraError("ما قدرناش نحملو أداة التأكيد. تأكد من الأنترنت وعاود المحاولة."); }
    };
    void load(); return () => { live = false; };
  }, [step, stream]);

  useEffect(() => {
    if (step !== 3 || !stream || !modelReady) return;
    const timer = window.setInterval(() => {
      const video = videoRef.current; const detector = detectorRef.current; if (!video || !detector || video.readyState < 2 || challengeIndex >= challengeList.length) return;
      const result = detector.detectForVideo(video, performance.now()); const face = result.faceLandmarks?.[0];
      if (!face) { setQualityReady(false); setQualityError("قرب وجهك وخليه كامل داخل البيضاوي."); challengeStart.current = 0; return; }
      const minX = Math.min(...face.map((p) => p.x)), maxX = Math.max(...face.map((p) => p.x));
      const minY = Math.min(...face.map((p) => p.y)), maxY = Math.max(...face.map((p) => p.y));
      const centerX = (minX + maxX) / 2, centerY = (minY + maxY) / 2, faceWidth = maxX - minX, faceHeight = maxY - minY;
      const yaw = (face[1].x - (face[33].x + face[263].x) / 2) / Math.max(.08, Math.abs(face[33].x - face[263].x)); const pitch = (face[1].y - (face[33].y + face[263].y) / 2) / Math.max(.05, Math.abs(face[33].x - face[263].x));
      if (faceWidth < .38 || faceHeight < .42) { setQualityReady(false); setQualityError("قرب وجهك أكثر، خاصو يعمر الإطار كامل."); challengeStart.current = 0; return; }
      if (faceWidth > .78 || faceHeight > .88) { setQualityReady(false); setQualityError("بعد وجهك شوية، راك قريب بزاف."); challengeStart.current = 0; return; }
      if (Math.abs(centerX - .5) > .12 || Math.abs(centerY - .5) > .14) { setQualityReady(false); setQualityError("حرك وجهك للوسط ديال البيضاوي."); challengeStart.current = 0; return; }
      const frontCentered = Math.abs(yaw) < .14;
      if (!frontCentered && challengeList[challengeIndex] !== "right" && challengeList[challengeIndex] !== "left") { setQualityReady(false); setQualityError("خلي وجهك فالوسط وواجه الكاميرا مباشرة."); challengeStart.current = 0; return; }
      setQualityReady(true); setQualityError("");
      const challenge = challengeList[challengeIndex]; const blend = result.faceBlendshapes?.[0]?.categories ?? []; const blink = (blend.find((c) => c.categoryName === "eyeBlinkLeft")?.score ?? 0) > .55 && (blend.find((c) => c.categoryName === "eyeBlinkRight")?.score ?? 0) > .55; const passed = challenge === "right" ? yaw > .2 : challenge === "left" ? yaw < -.2 : challenge === "up" ? pitch < .34 : challenge === "down" ? pitch > .64 : blink && !lastBlink.current;
      lastBlink.current = blink;
      if (passed) { if (!challengeStart.current) challengeStart.current = Date.now(); if (Date.now() - challengeStart.current > 500) { if (challengeIndex + 1 >= challengeList.length && !measureFrame(video, "face").good) { setQualityError("الصورة مغبشة ولا الضو ضعيف. قرب للضو وثبت راسك."); challengeStart.current = 0; return; } const next = challengeIndex + 1; setChallengeIndex(next); challengeStart.current = 0; if (next >= challengeList.length) { capturedOnce.current = true; void capture("selfie"); } } } else challengeStart.current = 0;
    }, 120);
    return () => window.clearInterval(timer);
  }, [step, stream, modelReady, challengeIndex, challengeList, capture]);

  function begin() { const all: Challenge[] = ["right", "left", "up", "down", "blink"]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } setChallengeList(all.slice(0, 3)); setChallengeIndex(0); setFront(null); setBack(null); setSelfie(null); setStep(1); }
  function changeDocument() { stopCamera(); setFront(null); setBack(null); setSelfie(null); setStep(0); setError(""); }
  function retake(kind: "front" | "back" | "selfie") { if (kind === "front") { setFront(null); setBack(null); setSelfie(null); setStep(1); } else if (kind === "back") { setBack(null); setSelfie(null); setStep(2); } else { setSelfie(null); setStep(3); } }
  async function submit() { const requiresBack = documentType !== "passport"; if (!front || !selfie || (requiresBack && !back)) return; setBusy(true); setError(""); setAiProgress("كنحللو التصاور فالتيليفون ديالك…"); const data = new FormData(); data.append("document_type", documentType); data.append("id_front", front, "id-front.jpg"); if (back && requiresBack) data.append("id_back", back, "id-back.jpg"); data.append("selfie", selfie, "selfie.jpg"); try { let ai: AiCheck = { faceScore: null, faceFound: false, ocrName: "", ocrCin: "", nameMatch: null }; try { ai = await runAiChecks(front, selfie, registeredName, documentType); } catch { console.warn("Identity analysis unavailable"); } data.set("ai_face_score", ai.faceScore === null ? "" : String(ai.faceScore)); data.set("ai_face_found", String(ai.faceFound)); data.set("ai_ocr_name", ai.ocrName); data.set("ai_ocr_cin", ai.ocrCin); data.set("ai_name_match", ai.nameMatch === null ? "" : String(ai.nameMatch)); const res = await fetch("/api/verify-identity", { method: "POST", body: data }); const json = await res.json().catch(() => ({})); if (!res.ok) { setError(json.error ?? "ما قدرناش نرسلو الطلب دابا."); return; } const nextStatus = ["unverified", "pending", "verified", "rejected"].includes(json.status) ? json.status as IdentityState : "pending"; setStatus(nextStatus); setReason(typeof json.reason === "string" ? json.reason : null); setStep(4); } catch { setError("وقع مشكل فالأنترنت. عاود المحاولة."); } finally { setBusy(false); setAiProgress(""); } }

  const stepLabel = step === 1
    ? documentType === "passport" ? t.stepPassportPage : documentType === "driving_license" ? t.stepDrivingFront : t.stepCinFront
    : step === 2
      ? documentType === "driving_license" ? t.stepDrivingBack : t.stepCinBack
      : t.stepFace;
  const currentCapture = step === 1 ? front : step === 2 ? back : selfie;
  const previewUrl = currentCapture ? URL.createObjectURL(currentCapture) : null;
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  if (step !== 4 && (status === "verified" || status === "pending")) return <main className="mx-auto max-w-2xl px-4 py-10"><section className="rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-sm sm:p-10"><div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-[#14432f]">{status === "verified" ? <BadgeCheck className="h-8 w-8"/> : <Clock3 className="h-8 w-8"/>}</div><h1 className="mt-5 text-2xl font-black text-zinc-900">{status === "verified" ? t.identityVerified : t.identityPending}</h1><p className="mt-3 text-sm leading-7 text-stone-600">{status === "verified" ? t.identityDone : t.identityDone}</p><p className="mt-4 text-xs text-stone-400">{reviewedAt ? new Date(reviewedAt).toLocaleDateString(lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-US") : ""}</p><Link href="/" className="mt-7 inline-flex rounded-xl bg-[#14432f] px-6 py-3 text-sm font-bold text-white">{t.home}</Link></section></main>;

  if (step === 4) return <main className="mx-auto max-w-2xl px-4 py-10"><section className="rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-sm sm:p-10"><GuideIllustration kind="done"/><h1 className="mt-3 text-2xl font-black text-[#14432f]">{status === "verified" ? t.identityVerified : status === "rejected" ? t.identityRejected : t.identityPending}</h1><p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-stone-600">{status === "verified" ? t.identityDone : status === "rejected" ? reason || t.identityRetry : t.identityDone}</p><Link href="/" className="mt-7 inline-flex rounded-xl bg-[#14432f] px-6 py-3 text-sm font-bold text-white">{t.home}</Link></section></main>;

  const totalSteps = documentType === "passport" ? 3 : 4;
  return <main className="mx-auto max-w-3xl px-4 py-7 sm:py-10"><section className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm"><header className="border-b border-stone-100 px-5 py-5 sm:px-8"><div className="flex items-center justify-between"><p className="text-xs font-bold text-stone-500">{t.identityTitle}</p>{step > 0 ? <div className="flex items-center gap-3"><p className="text-sm font-black text-[#14432f]">{t.stepLabel} {step} / {totalSteps}</p><button type="button" onClick={changeDocument} className="text-xs font-bold text-stone-500 underline underline-offset-4">{t.docChange}</button></div> : null}</div>{step > 0 && <div className="mt-3 h-2 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-[#14432f] transition-all" style={{ width: `${(step / totalSteps) * 100}%` }}/></div>}</header>
    <div className="px-5 py-7 sm:px-8 sm:py-9">
      {step === 0 ? <div>
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#eef6f0] text-[#14432f]"><ShieldCheck className="h-7 w-7"/></div>
          <h1 className="mt-4 text-2xl font-black text-zinc-900 sm:text-3xl">{t.identityChooseTitle}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-stone-600">{t.identityChooseIntro}</p>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {([
            { type: "id_card" as DocumentType, title: t.docCinTitle, description: t.docCinDesc, icon: CreditCard },
            { type: "passport" as DocumentType, title: t.docPassportTitle, description: t.docPassportDesc, icon: ScanLine },
            { type: "driving_license" as DocumentType, title: t.docDrivingTitle, description: t.docDrivingDesc, icon: CarFront },
          ]).map(({ type, title, description, icon: Icon }) => {
            const selected = documentType === type;
            return <button key={type} type="button" onClick={() => setDocumentType(type)} aria-pressed={selected} className={`relative min-h-48 rounded-3xl border p-5 text-start transition sm:min-h-56 ${selected ? "border-[#14432f] bg-[#f3f8f4] shadow-[0_10px_30px_rgba(20,67,47,.10)] ring-2 ring-[#14432f]/10" : "border-stone-200 bg-white hover:border-[#14432f]/50 hover:bg-stone-50"}`}>
              {selected && <span className="absolute end-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#14432f] px-2.5 py-1 text-[10px] font-black text-white"><Check className="h-3 w-3"/>{t.docSelected}</span>}
              <div className={`grid h-14 w-14 place-items-center rounded-2xl ${selected ? "bg-[#14432f] text-white" : "bg-stone-100 text-[#14432f]"}`}><Icon className="h-7 w-7"/></div>
              <h2 className="mt-5 text-base font-black text-zinc-900">{title}</h2>
              <p className="mt-2 text-xs leading-6 text-stone-600">{description}</p>
            </button>;
          })}
        </div>
        <div className="mx-auto mt-5 flex max-w-2xl items-center gap-3 rounded-2xl bg-stone-50 p-4"><ShieldCheck className="h-6 w-6 shrink-0 text-[#14432f]"/><p className="text-xs leading-6 text-stone-600">{t.identityPrivatePhotos}</p></div>
        {status === "rejected" && <p className="mx-auto mt-4 max-w-2xl rounded-xl bg-rose-50 p-3 text-sm leading-6 text-rose-800">{t.identityRejected}: {reason || t.identityRetry}</p>}
        <div className="mt-7 flex justify-center"><button onClick={begin} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#14432f] px-7 text-sm font-bold text-white hover:bg-[#0d3524]">{t.identityStart}<ChevronLeft className="h-4 w-4"/></button></div>
      </div> : <div><h1 className="text-center text-xl font-black text-zinc-900">{stepLabel}</h1><p className="mt-2 text-center text-sm leading-6 text-stone-600">{step === 1 ? documentType === "passport" ? t.passportInstruction : documentType === "driving_license" ? t.drivingFrontInstruction : t.cinFrontInstruction : step === 2 ? documentType === "driving_license" ? t.drivingBackInstruction : t.cinBackInstruction : t.identityFace}</p>{step !== 3 && <div className="mt-4"><GuideIllustration kind={step === 1 ? "front" : "back"}/></div>}
        {step === 3 && <div className="mx-auto mt-3 max-w-md rounded-xl bg-[#f3f8f4] px-4 py-3 text-center text-sm font-bold text-[#14432f]">{modelReady ? challengeIndex < challengeList.length ? challengeLabels[challengeList[challengeIndex]] : "كمل التأكيد…" : "كنوجدو التأكيد الآمن…"}</div>}
        {currentCapture ? <div className="mt-5"><img src={previewUrl ?? ""} alt={stepLabel} className="mx-auto max-h-72 rounded-2xl border border-stone-200 object-contain"/><div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row"><button onClick={() => retake(step === 1 ? "front" : step === 2 ? "back" : "selfie")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 px-5 text-sm font-bold text-stone-700"><RotateCcw className="h-4 w-4"/>{t.identityRetake}</button><button onClick={() => step === 1 ? setStep(documentType === "passport" ? 3 : 2) : step === 2 ? setStep(3) : void submit()} disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#14432f] px-5 text-sm font-bold text-white disabled:opacity-60">{busy ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Check className="h-4 w-4"/>}{busy ? aiProgress || t.identitySubmitting : step === 3 ? t.identitySubmit : t.identityConfirm}</button></div></div> : <div className="mt-5"><div className={step === 3 ? "relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden rounded-[2rem] bg-zinc-950" : "relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-2xl bg-zinc-950"}><video ref={videoRef} autoPlay playsInline muted className={step === 3 ? "h-full w-full -scale-x-100 object-cover" : "h-full w-full object-cover"}/>{step === 3 ? <div className={`pointer-events-none absolute inset-x-[13%] inset-y-[5%] rounded-[50%] border-4 transition-colors ${qualityReady ? "border-emerald-400" : "border-white/90"} shadow-[0_0_0_999px_rgba(0,0,0,.45)]`}/> : <div className="pointer-events-none absolute left-[9%] right-[9%] top-[18%] aspect-[1.586] rounded-xl border-2 border-white/90 shadow-[0_0_0_999px_rgba(0,0,0,.35)]"><span className="absolute -left-1 -top-1 h-5 w-5 rounded-tl-lg border-l-4 border-t-4 border-[#e47724]"/><span className="absolute -right-1 -top-1 h-5 w-5 rounded-tr-lg border-r-4 border-t-4 border-[#e47724]"/><span className="absolute -bottom-1 -left-1 h-5 w-5 rounded-bl-lg border-b-4 border-l-4 border-[#e47724]"/><span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-br-lg border-b-4 border-r-4 border-[#e47724]"/></div>}{step === 3 && <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 400" preserveAspectRatio="none"><ellipse cx="150" cy="200" rx="111" ry="180" fill="none" stroke="#34d399" strokeWidth="5" strokeDasharray={`${challengeIndex / 3 * 920} 920`} transform="rotate(-90 150 200)"/></svg>}{!stream && <div className="absolute inset-0 grid place-items-center"><button onClick={() => void startCamera()} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#14432f]"><Camera className="h-5 w-5"/>شعل الكاميرا</button></div>}</div>
          {step !== 3 && <ul className="mx-auto mt-4 grid max-w-xl gap-2 text-xs leading-6 text-stone-600 sm:grid-cols-3"><li className="rounded-xl bg-stone-50 px-3 py-2">بلاصة مضوية</li><li className="rounded-xl bg-stone-50 px-3 py-2">بلا انعكاس الضو</li><li className="rounded-xl bg-stone-50 px-3 py-2">البطاقة كاملة تبان</li></ul>}
          {cameraError && <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900"><CircleAlert className="mt-1 h-4 w-4 shrink-0"/>{cameraError}</div>}{qualityError && <p className="mt-3 text-center text-sm font-semibold text-amber-800">{qualityError}</p>}
          {stream && step !== 3 && <div className="mt-4 flex flex-col items-center gap-3"><p className="text-xs text-stone-500">{stableMs >= 1000 ? "التصويرة واجدة" : "ثبت الهاتف داخل الإطار باش ناخدو التصويرة بوحدنا"}</p><button onClick={() => void capture(step === 1 ? "front" : "back")} disabled={!qualityReady} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#14432f] px-7 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"><Camera className="h-5 w-5"/>خد التصويرة</button></div>}
          {stream && step === 3 && <p className="mt-4 text-center text-xs text-stone-500">منين يولي الإطار خضر راك مقاد. تبع الحركة اللي فوق، والتصويرة غادي تاخد بوحدها منين تسالي.</p>}
        </div>}
        {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</p>}
      </div>}
    </div></section></main>;
}