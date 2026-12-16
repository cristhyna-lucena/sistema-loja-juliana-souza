import { Queue, Worker, UnrecoverableError } from "bullmq";
import { spawn } from "node:child_process";
import { createWriteStream } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import type { Readable } from "node:stream";
import { MediaStorage } from "./storage";
import { queuePrefix, redisConnection } from "./queue";

// Vídeos do site: celular grava em HEVC (H.265), que o Chrome do computador não mostra
// (toca só o som, tela preta). Depois do envio, o worker converte para H.264, que toca em tudo.
export const VIDEO_QUEUE = "videos-site";

export function chaveVideoSite(empresaId: string, id: string) {
  for (const value of [empresaId, id]) if (!/^[A-Za-z0-9_-]{1,80}$/.test(value)) throw new Error("Identificador de vídeo inválido.");
  return "site/" + empresaId + "/videos/" + id;
}

/** H.264 em yuv420p toca em qualquer navegador; o resto é convertido. */
export function videoPrecisaConverter(codec: string, pixFmt: string) {
  return !(codec === "h264" && pixFmt === "yuv420p");
}

export function createVideoQueue() {
  const queue = new Queue(VIDEO_QUEUE, { connection: redisConnection(), prefix: queuePrefix() });
  queue.on("error", () => {});
  return queue;
}

export async function enqueueVideo(queue: Queue, empresaId: string, id: string) {
  await queue.add("converter", { empresaId, id }, { jobId: "video-" + id, attempts: 3, backoff: { type: "exponential", delay: 30000 }, removeOnComplete: { age: 86400, count: 500 }, removeOnFail: { age: 604800, count: 500 } });
}

function run(cmd: string, args: string[]) {
  return new Promise<string>((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = ""; let err = "";
    child.stdout.on("data", chunk => { out += chunk; });
    child.stderr.on("data", chunk => { err = (err + chunk).slice(-2000); });
    child.on("error", reject);
    child.on("close", code => code === 0 ? resolve(out) : reject(new Error(cmd + " saiu com código " + code + ": " + err)));
  });
}

/** Baixa o vídeo, confere o formato e, se preciso, troca pelo H.264 na mesma chave. */
export async function converterVideoSite(storage: MediaStorage, key: string) {
  const dir = await mkdtemp(join(tmpdir(), "video-site-"));
  try {
    const entrada = join(dir, "entrada"); const saida = join(dir, "saida.mp4");
    const objeto = await storage.object(key);
    if (!objeto.Body) throw new Error("Vídeo vazio no armazenamento.");
    await pipeline(objeto.Body as Readable, createWriteStream(entrada));
    const probe = (await run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,pix_fmt", "-of", "csv=p=0", entrada])).trim();
    if (!probe) throw new UnrecoverableError("O arquivo não tem imagem de vídeo.");
    const [codec = "", pixFmt = ""] = probe.split("\n")[0]!.split(",");
    if (!videoPrecisaConverter(codec, pixFmt)) return { convertido: false, codec };
    // nice: a conversão não pode deixar o site lento.
    await run("nice", ["-n", "10", "ffmpeg", "-v", "error", "-y", "-i", entrada, "-map", "0:v:0", "-map", "0:a:0?", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "22", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", saida]);
    await storage.put(key, await readFile(saida), "video/mp4");
    return { convertido: true, codec };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export function startVideoWorker(storage: MediaStorage) {
  const worker = new Worker(VIDEO_QUEUE, async job => {
    const { empresaId, id } = job.data as { empresaId: string; id: string };
    const resultado = await converterVideoSite(storage, chaveVideoSite(empresaId, id));
    console.log(resultado.convertido ? `Vídeo ${id} convertido de ${resultado.codec} para H.264.` : `Vídeo ${id} já estava em H.264.`);
  }, { connection: redisConnection(true), prefix: queuePrefix(), concurrency: 1, lockDuration: 15 * 60_000 });
  worker.on("error", () => {});
  worker.on("failed", (job, error) => { console.error(`Falha ao converter o vídeo ${job?.data?.id}: ${error.message.slice(0, 300)}`); });
  return { worker, close: () => worker.close() };
}
