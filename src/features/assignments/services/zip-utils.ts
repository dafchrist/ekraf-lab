import { strFromU8, unzipSync } from "fflate";
import * as yauzl from "yauzl";

export type ZipParseResult = {
  entries: Array<{
    path: string;
    bytes: Uint8Array;
  }>;
  parser: "yauzl" | "fflate";
};

export function isLikelyZipBytes(bytes: Uint8Array) {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07) &&
    (bytes[3] === 0x04 || bytes[3] === 0x06 || bytes[3] === 0x08)
  );
}

async function extractWithYauzl(bytes: Uint8Array) {
  const buffer = Buffer.from(bytes);

  return new Promise<Array<{ path: string; bytes: Uint8Array }>>((resolve, reject) => {
    yauzl.fromBuffer(buffer, { lazyEntries: true }, (openError, zipFile) => {
      if (openError || !zipFile) {
        reject(openError ?? new Error("Gagal membuka arsip ZIP."));
        return;
      }

      const entries: Array<{ path: string; bytes: Uint8Array }> = [];
      let settled = false;

      function fail(error: Error) {
        if (settled) return;
        settled = true;
        zipFile.close();
        reject(error);
      }

      zipFile.on("error", (error) => fail(error));

      zipFile.on("entry", (entry) => {
        if (entry.fileName.endsWith("/")) {
          zipFile.readEntry();
          return;
        }

        zipFile.openReadStream(entry, (streamError, stream) => {
          if (streamError || !stream) {
            fail(streamError ?? new Error("Gagal membaca entry ZIP."));
            return;
          }

          const chunks: Buffer[] = [];
          stream.on("data", (chunk) => {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          });
          stream.on("error", (error) => fail(error));
          stream.on("end", () => {
            entries.push({
              path: entry.fileName,
              bytes: new Uint8Array(Buffer.concat(chunks)),
            });
            zipFile.readEntry();
          });
        });
      });

      zipFile.on("end", () => {
        if (settled) return;
        settled = true;
        resolve(entries);
      });

      zipFile.readEntry();
    });
  });
}

function extractWithFflate(bytes: Uint8Array) {
  const unzipped = unzipSync(bytes);
  return Object.entries(unzipped)
    .filter(([path]) => !path.endsWith("/"))
    .map(([path, content]) => ({ path, bytes: content }));
}

export async function parseZipBytes(bytes: Uint8Array): Promise<ZipParseResult> {
  try {
    const entries = await extractWithYauzl(bytes);
    return { entries, parser: "yauzl" };
  } catch {
    const entries = extractWithFflate(bytes);
    return { entries, parser: "fflate" };
  }
}

export async function validateZipBytes(bytes: Uint8Array) {
  if (!isLikelyZipBytes(bytes)) {
    return {
      valid: false,
      reason: "Signature file tidak cocok dengan format ZIP standar.",
    };
  }

  try {
    const parsed = await parseZipBytes(bytes);
    if (parsed.entries.length === 0) {
      return {
        valid: false,
        reason: "Arsip ZIP valid, tetapi tidak berisi file yang bisa dibaca.",
      };
    }
    return {
      valid: true,
      parser: parsed.parser,
      entryCount: parsed.entries.length,
    };
  } catch (error) {
    return {
      valid: false,
      reason: error instanceof Error ? error.message : "ZIP tidak bisa dibaca.",
    };
  }
}

export function tryDecodeText(bytes: Uint8Array) {
  try {
    return strFromU8(bytes);
  } catch {
    return null;
  }
}
