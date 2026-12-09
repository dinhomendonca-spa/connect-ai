"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Video,
  Mic,
  Monitor,
  Circle,
  Square,
  Download,
  Clapperboard,
  ShieldCheck,
  MessageSquare,
  Users,
  Brain,
  Send,
  Code,
  VideoOff,
  MicOff,
} from "lucide-react";

const button =
  "flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold transition hover:bg-white/10 disabled:opacity-40";

const panel =
  "rounded-3xl border border-white/10 bg-zinc-900/80 p-5";

const sampleTranscript = [
  {
    name: "Ana",
    text: "Vamos apresentar a arquitetura do projeto.",
    translation: "Let's present the project architecture.",
  },
  {
    name: "Lucas",
    text: "O processamento de video acontece no navegador.",
    translation: "Video processing happens in the browser.",
  },
  {
    name: "Ana",
    text: "Vamos documentar os testes e as proximas entregas.",
    translation: "Let's document the tests and next deliveries.",
  },
];

export default function DemoPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const urlRef = useRef("");
  const mountedRef = useRef(false);
  const busyRef = useRef(false);

  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [camera, setCamera] = useState(false);
  const [microphone, setMicrophone] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState("");
  const [extension, setExtension] = useState("webm");
  const [error, setError] = useState("");
  const [chat, setChat] = useState("");
  const [messages, setMessages] = useState([
    { name: "Ana (simulada)", text: "Bem-vindo ao ConnectAI!" },
    { name: "Lucas (simulado)", text: "Experimente os recursos da sala." },
  ]);

  const [captions, setCaptions] = useState(false);
  const [translation, setTranslation] = useState(false);
  const [report, setReport] = useState(false);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      const recorder = recorderRef.current;

      if (recorder && recorder.state !== "inactive") {
        recorder.stop();
      }

      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
      }
    };
  }, []);

  function stopRecording() {
    const recorder = recorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
  }

  function stopMedia() {
    stopRecording();

    const stream = streamRef.current;
    streamRef.current = null;

    stream?.getTracks().forEach((track) => track.stop());

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setActive(false);
    setCamera(false);
    setMicrophone(false);
  }

  async function startMedia(screen = false) {
    if (busyRef.current || recorderRef.current?.state === "recording") {
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setError("");

    try {
      if (!navigator.mediaDevices) {
        throw new Error("Dispositivo ou navegador nao suportado.");
      }

      const stream = screen
        ? await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true,
          })
        : await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      stopMedia();
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setActive(true);
      setCamera(stream.getVideoTracks().length > 0);
      setMicrophone(stream.getAudioTracks().length > 0);

      stream.getVideoTracks().forEach((track) => {
        track.addEventListener("ended", () => {
          if (streamRef.current === stream) {
            stopMedia();
          }
        });
      });
    } catch {
      if (mountedRef.current) {
        setError(
          "Nao foi possivel acessar a midia. Verifique as permissoes e os dispositivos."
        );
      }
    } finally {
      busyRef.current = false;

      if (mountedRef.current) {
        setBusy(false);
      }
    }
  }

  function toggleCamera() {
    const tracks = streamRef.current?.getVideoTracks() ?? [];

    if (!tracks.length) return;

    tracks.forEach((track) => {
      track.enabled = !camera;
    });

    setCamera(!camera);
  }

  function toggleMicrophone() {
    const tracks = streamRef.current?.getAudioTracks() ?? [];

    if (!tracks.length) return;

    tracks.forEach((track) => {
      track.enabled = !microphone;
    });

    setMicrophone(!microphone);
  }

  function startRecording() {
    const stream = streamRef.current;

    if (!stream || recorderRef.current) return;

    try {
      const mimeType = [
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
        "video/mp4",
      ].find((type) => MediaRecorder.isTypeSupported(type));

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      const chunks: Blob[] = [];
      let bytes = 0;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
          bytes += event.data.size;
        }

        if (
          bytes >= 100 * 1024 * 1024 &&
          recorder.state !== "inactive"
        ) {
          recorder.stop();
        }
      };

      recorder.onstop = () => {
        recorderRef.current = null;

        if (!mountedRef.current) return;

        const type = recorder.mimeType || "video/webm";
        const blob = new Blob(chunks, { type });

        if (urlRef.current) {
          URL.revokeObjectURL(urlRef.current);
        }

        urlRef.current = URL.createObjectURL(blob);

        setRecordedUrl(urlRef.current);
        setExtension(type.includes("mp4") ? "mp4" : "webm");
        setRecording(false);
      };

      recorder.onerror = () => {
        if (mountedRef.current) {
          setError("Ocorreu uma falha durante a gravacao.");
        }

        stopRecording();
      };

      recorder.start(1000);
      recorderRef.current = recorder;
      setRecording(true);
      setError("");
    } catch {
      setError("Gravacao indisponivel neste navegador.");
    }
  }

  function sendMessage() {
    const text = chat.trim();

    if (!text) return;

    setMessages((previous) => [
      ...previous.slice(-48),
      { name: "Voce", text },
      {
        name: "Ana (simulada)",
        text: "Mensagem recebida na demonstracao local.",
      },
    ]);

    setChat("");
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-violet-600 p-3">
              <Video size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold">ConnectAI</h1>
              <p className="text-sm text-zinc-400">
                Comunicacao e producao audiovisual
              </p>
            </div>
          </div>

          <span className="rounded-full bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-400">
            DEMONSTRACAO PUBLICA
          </span>
        </header>

        <section className="rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-950/70 to-zinc-900 p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-300">
            Connect. Collaborate. Create.
          </p>

          <h2 className="mt-3 text-3xl font-bold sm:text-5xl">
            Transforme conversas em conteudo.
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-300">
            Experimente camera, compartilhamento de tela,
            gravacao e edicao de video. Sem cadastro e sem
            envio de midia ao servidor.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/demo/studio"
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold hover:bg-violet-500"
            >
              <Clapperboard size={18} />
              Abrir Studio
            </Link>

            <a
              href="https://github.com/dinhomendonca-spa/connect-ai/tree/fix/connectai-quality"
              target="_blank"
              rel="noreferrer"
              className={button}
            >
              <Code size={18} />
              Codigo-fonte
            </a>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <section className={panel}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">ConnectAI Meet</h2>
              <span className="text-xs text-emerald-400">
                Sessao local
              </span>
            </div>

            <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full object-contain"
              />

              {!active && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-zinc-400">
                  <VideoOff size={44} />
                  <p>Ative a camera ou compartilhe a tela</p>
                </div>
              )}

              {recording && (
                <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
                  REC
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                className={button}
                disabled={busy || recording}
                onClick={() => void startMedia()}
              >
                <Video size={18} />
                Iniciar camera
              </button>

              <button
                className={button}
                disabled={!active}
                onClick={toggleCamera}
              >
                {camera ? <Video size={18} /> : <VideoOff size={18} />}
                Video
              </button>

              <button
                className={button}
                disabled={!active}
                onClick={toggleMicrophone}
              >
                {microphone ? <Mic size={18} /> : <MicOff size={18} />}
                Microfone
              </button>

              <button
                className={button}
                disabled={busy || recording}
                onClick={() => void startMedia(true)}
              >
                <Monitor size={18} />
                Compartilhar tela
              </button>

              <button
                className={button}
                disabled={!active}
                onClick={recording ? stopRecording : startRecording}
              >
                {recording ? (
                  <Square size={18} className="text-red-400" />
                ) : (
                  <Circle size={18} className="text-red-400" />
                )}
                {recording ? "Parar gravacao" : "Gravar"}
              </button>

              <button
                className={button}
                disabled={!active}
                onClick={stopMedia}
              >
                Encerrar captura
              </button>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            {recordedUrl && (
              <div className="mt-5 space-y-3 rounded-2xl border border-emerald-500/20 p-4">
                <h3 className="font-bold text-emerald-400">
                  Gravacao local disponivel
                </h3>

                <video
                  src={recordedUrl}
                  controls
                  playsInline
                  className="max-h-80 w-full rounded-xl bg-black"
                />

                <a
                  href={recordedUrl}
                  download={"connectai-recording." + extension}
                  className={button}
                >
                  <Download size={18} />
                  Baixar gravacao
                </a>

                <p className="text-xs text-zinc-400">
                  Importe o arquivo baixado no Studio para editar.
                </p>
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3">
              {["Ana", "Lucas"].map((name) => (
                <div
                  key={name}
                  className="rounded-2xl border border-white/10 bg-zinc-950 p-5 text-center"
                >
                  <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-violet-600/20 text-xl font-bold text-violet-300">
                    {name[0]}
                  </div>
                  <p className="font-semibold">{name}</p>
                  <p className="text-xs text-zinc-500">
                    Participante simulado
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className={panel}>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <MessageSquare size={18} />
              Chat simulado
            </h2>

            <div className="my-4 h-72 space-y-3 overflow-y-auto">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className="rounded-xl bg-white/5 p-3"
                >
                  <p className="text-xs font-bold text-violet-300">
                    {message.name}
                  </p>
                  <p className="mt-1 break-words text-sm text-zinc-300">
                    {message.text}
                  </p>
                </div>
              ))}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
              className="flex gap-2"
            >
              <input
                aria-label="Mensagem"
                value={chat}
                maxLength={500}
                onChange={(event) => setChat(event.target.value)}
                placeholder="Digite uma mensagem..."
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-zinc-950 p-3 text-sm"
              />

              <button
                type="submit"
                aria-label="Enviar mensagem"
                className={button}
              >
                <Send size={18} />
              </button>
            </form>

            <div className="mt-5 flex items-center gap-2 text-xs text-zinc-400">
              <Users size={16} />
              1 visitante real e 2 participantes ficticios.
            </div>
          </section>
        </div>

        <section className={panel}>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Brain size={22} className="text-cyan-400" />
            ConnectAI Intelligence
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            Exemplos simulados. Nenhuma API de IA e utilizada.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className={button}
              onClick={() => setCaptions(!captions)}
            >
              {captions ? "Ocultar" : "Exibir"} transcricao
            </button>

            <button
              className={button}
              onClick={() => {
                setCaptions(true);
                setTranslation(!translation);
              }}
            >
              Traducao PT/EN
            </button>

            <button
              className={button}
              onClick={() => setReport(!report)}
            >
              Gerar relatorio simulado
            </button>
          </div>

          {captions && (
            <div className="mt-4 space-y-3">
              {sampleTranscript.map((entry) => (
                <div
                  key={entry.text}
                  className="rounded-xl bg-white/5 p-3"
                >
                  <strong className="text-sm text-cyan-300">
                    {entry.name}
                  </strong>
                  <p className="mt-1 text-sm">{entry.text}</p>
                  {translation && (
                    <p className="mt-2 text-sm italic text-violet-300">
                      {entry.translation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {report && (
            <article className="mt-4 rounded-2xl border border-cyan-400/20 bg-cyan-500/5 p-5">
              <h3 className="font-bold text-cyan-300">
                Relatorio demonstrativo
              </h3>
              <p className="mt-3 text-sm text-zinc-300">
                A equipe apresentou a arquitetura da plataforma
                e discutiu o processamento local de videos.
              </p>
              <h4 className="mt-4 text-sm font-bold">
                Proximas acoes ficticias
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-300">
                <li>Documentar a arquitetura.</li>
                <li>Validar os recursos audiovisuais.</li>
                <li>Preparar a demonstracao publica.</li>
              </ul>
            </article>
          )}
        </section>

        <section className={panel}>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <ShieldCheck size={22} className="text-emerald-400" />
            Qualidade de engenharia
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["30", "Testes automatizados"],
              ["0", "Vulnerabilidades npm"],
              ["0", "Erros ESLint"],
              ["CI", "Build aprovada"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-zinc-950 p-4"
              >
                <p className="text-3xl font-bold text-emerald-400">
                  {value}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <a
            href="https://github.com/dinhomendonca-spa/connect-ai/actions/runs/48208946788"
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-block text-sm text-violet-300 underline"
          >
            Consultar evidencias no GitHub Actions
          </a>

          <p className="mt-3 text-xs leading-5 text-zinc-500">
            Resultados da branch de qualidade. Auditoria RLS,
            chamadas entre redes distintas e validacao funcional
            completa permanecem pendentes.
          </p>
        </section>

        <footer className="py-6 text-center text-xs leading-6 text-zinc-500">
          ConnectAI — Projeto autoral de Jadson Freire de Mendonca.
          <br />
          Next.js, React, TypeScript, WebRTC, MediaRecorder e FFmpeg.
        </footer>
      </div>
    </main>
  );
}

