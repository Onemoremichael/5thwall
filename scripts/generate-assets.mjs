import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outputDir = path.join(rootDir, "public", "generated");
const layerDir = path.join(rootDir, "public", "assets", "layers");

dotenv.config({ path: path.join(rootDir, ".env.local"), quiet: true });

const apiKey = process.env.GEMINI_API_KEY?.trim();
const model = process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-3-pro-image";

if (!apiKey) {
  console.error("Missing GEMINI_API_KEY in .env.local.");
  process.exit(1);
}

const description = await readFile(path.join(rootDir, "image_description.md"), "utf8");
const styleBrief = [
  "Original cozy anthropomorphic woodland village.",
  "Watercolor and ink feel with fine hand-drawn outlines, soft washes, visible paper grain, bark hatching, and gentle colored-pencil texture.",
  "Earthy autumn palette: bark browns, ochre, sage, olive, soft blue water, small red and warm yellow accents.",
  "Dense seek-and-find composition with many tiny safe communal micro-stories, but this layer must remain readable in a 2.5D parallax app.",
  "Central world logic: gnarled tree arch bridge over a stream, warm glowing homes, little animal commuters, boats, ducks, birds, reeds, and tiny forest architecture.",
  "Mood: safe, nostalgic, gently bustling, magical, pastoral, and warm.",
  "Avoid copying the provided reference image; make a new original scene with similar production qualities.",
  description
    .split("\n")
    .filter((line) => line.startsWith("- **Animation") || line.startsWith("- **Discrete") || line.startsWith("- **The central"))
    .join("\n"),
].join("\n");

const layerPrompts = [
  {
    id: "canopy",
    fileName: "canopy.jpg",
    appFileName: "canopy.png",
    prompt:
      "A transparent-background upper canopy layer for a cozy original watercolor-and-ink woodland village, dangling willow leaves, soft sky wash, tiny birds, acorn homes, warm handmade linework.",
  },
  {
    id: "tree-arch",
    fileName: "tree-arch.jpg",
    appFileName: "tree-arch.png",
    prompt:
      "A transparent-background central gnarled tree arch bridge, whimsical bark texture, small mushroom windows glowing warm yellow, leaf-roof log train track, original storybook design.",
  },
  {
    id: "stream-banks",
    fileName: "stream-banks.jpg",
    appFileName: "stream-banks.png",
    prompt:
      "A transparent-background middle stream and grassy banks layer, gentle blue water, reeds, lily pads, mossy banks, soft watercolor texture, cozy woodland storybook style.",
  },
  {
    id: "foreground",
    fileName: "foreground.jpg",
    appFileName: "foreground.png",
    prompt:
      "A transparent-background foreground activity layer with tiny original woodland animals, dock, sailboat, bear host, wagon, molehills, hand-drawn ink outlines, warm watercolor.",
  },
  {
    id: "near-water",
    fileName: "near-water.jpg",
    appFileName: "near-water.png",
    prompt:
      "A transparent-background closest water layer with a red rowboat, ripples, lilies, fish shapes, soft blue-green wash, playful original storybook details.",
  },
];

function getImageBufferFromResponse(response) {
  const imageData = response.output_image?.data;

  if (!imageData) {
    throw new Error("Gemini response did not include image data.");
  }

  return Buffer.from(imageData, "base64");
}

const ai = new GoogleGenAI({ apiKey });
await mkdir(outputDir, { recursive: true });
await mkdir(layerDir, { recursive: true });

const manifest = [];

for (const layer of layerPrompts) {
  const filePath = path.join(outputDir, layer.fileName);
  const appFilePath = path.join(layerDir, layer.appFileName);
  const prompt = [
    "Create one production-ready asset for a browser-based 2.5D parallax scene.",
    "The asset must be original, not a direct copy of any existing illustration.",
    "Use a vertical 3:4 composition logic and leave transparency wherever this layer should not cover the scene.",
    "Style reference notes:",
    styleBrief,
    "Specific layer request:",
    layer.prompt,
  ].join("\n\n");

  try {
    console.log(`Generating ${layer.id} with ${model}...`);
    const response = await ai.interactions.create({
      model,
      input: prompt,
      response_format: {
        type: "image",
        aspect_ratio: "3:4",
        image_size: "1K",
      },
    });

    const imageBuffer = getImageBufferFromResponse(response);
    await writeFile(filePath, imageBuffer);
    await sharp(imageBuffer).png().toFile(appFilePath);
    manifest.push({
      id: layer.id,
      generatedSrc: `/generated/${layer.fileName}`,
      appSrc: `/assets/layers/${layer.appFileName}`,
    });
  } catch (error) {
    const status = error?.status;
    const message = error?.message ?? String(error);

    if (status === 429 || message.includes("RESOURCE_EXHAUSTED") || message.includes("quota")) {
      console.error(
        [
          `Gemini quota blocked generation for ${model}.`,
          "The existing placeholder layer assets were left untouched.",
          "Check the key/project quota or billing, then rerun npm run generate:assets.",
        ].join("\n"),
      );
      process.exit(1);
    }

    throw error;
  }
}

await writeFile(path.join(outputDir, "manifest.json"), JSON.stringify({ model, layers: manifest }, null, 2));
console.log(`Generated ${manifest.length} assets in ${path.relative(rootDir, outputDir)}.`);
