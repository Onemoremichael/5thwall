import { Howl, Howler } from "howler";

let ambience: Howl | null = null;

function writeString(view: DataView, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index));
  }
}

function toBase64(bytes: Uint8Array) {
  let binary = "";
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

function buildAmbientDataUri() {
  const sampleRate = 22_050;
  const duration = 4;
  const sampleCount = sampleRate * duration;
  const buffer = new ArrayBuffer(44 + sampleCount * 2);
  const view = new DataView(buffer);

  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + sampleCount * 2, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, sampleCount * 2, true);

  for (let index = 0; index < sampleCount; index += 1) {
    const time = index / sampleRate;
    const fade = Math.sin(Math.PI * (index / sampleCount));
    const shimmer = Math.sin(time * Math.PI * 2 * 164.8) * 0.018;
    const low = Math.sin(time * Math.PI * 2 * 82.4 + Math.sin(time * 0.9)) * 0.014;
    const pseudoNoise = Math.sin(index * 12.9898) * 43758.5453;
    const noise = (pseudoNoise - Math.floor(pseudoNoise) - 0.5) * 0.018;
    const sample = Math.max(-1, Math.min(1, (shimmer + low + noise) * fade));

    view.setInt16(44 + index * 2, sample * 0x7fff, true);
  }

  return `data:audio/wav;base64,${toBase64(new Uint8Array(buffer))}`;
}

function getAmbience() {
  if (!ambience) {
    ambience = new Howl({
      src: [buildAmbientDataUri()],
      format: ["wav"],
      loop: true,
      volume: 0.18,
      html5: false,
    });
  }

  return ambience;
}

export function setAmbienceMuted(muted: boolean) {
  Howler.autoUnlock = true;
  const sound = getAmbience();

  if (!muted && !sound.playing()) {
    sound.play();
  }

  sound.mute(muted);
}
