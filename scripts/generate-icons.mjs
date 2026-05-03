import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const ICON_SIZES = [16, 32, 48, 128];

function crc32(buffer) {
  let crc = 0xffffffff;

  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }

  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);

  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));

  return Buffer.concat([length, typeBuffer, data, checksum]);
}

function setPixel(pixels, size, x, y, color) {
  if (x < 0 || y < 0 || x >= size || y >= size) {
    return;
  }

  const index = (y * size + x) * 4;
  pixels[index] = color[0];
  pixels[index + 1] = color[1];
  pixels[index + 2] = color[2];
  pixels[index + 3] = color[3];
}

function fillRect(pixels, size, x, y, width, height, color) {
  for (let row = y; row < y + height; row += 1) {
    for (let column = x; column < x + width; column += 1) {
      setPixel(pixels, size, column, row, color);
    }
  }
}

function fillCircle(pixels, size, centerX, centerY, radius, color) {
  const radiusSquared = radius * radius;

  for (let y = Math.floor(centerY - radius); y <= Math.ceil(centerY + radius); y += 1) {
    for (let x = Math.floor(centerX - radius); x <= Math.ceil(centerX + radius); x += 1) {
      const dx = x - centerX;
      const dy = y - centerY;

      if (dx * dx + dy * dy <= radiusSquared) {
        setPixel(pixels, size, x, y, color);
      }
    }
  }
}

function fillTriangle(pixels, size, points, color) {
  const [a, b, c] = points;
  const minX = Math.floor(Math.min(a[0], b[0], c[0]));
  const maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
  const minY = Math.floor(Math.min(a[1], b[1], c[1]));
  const maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
  const area = edge(a, b, c);

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const point = [x + 0.5, y + 0.5];
      const w0 = edge(b, c, point);
      const w1 = edge(c, a, point);
      const w2 = edge(a, b, point);

      if (
        (area >= 0 && w0 >= 0 && w1 >= 0 && w2 >= 0) ||
        (area < 0 && w0 <= 0 && w1 <= 0 && w2 <= 0)
      ) {
        setPixel(pixels, size, x, y, color);
      }
    }
  }
}

function edge(a, b, c) {
  return (c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0]);
}

function createIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const green = [31, 136, 61, 255];
  const dark = [20, 24, 28, 255];
  const white = [255, 255, 255, 255];

  fillCircle(pixels, size, size / 2, size / 2, size * 0.48, dark);
  fillCircle(pixels, size, size / 2, size / 2, size * 0.39, green);

  const unit = size / 16;
  fillRect(pixels, size, Math.round(unit * 4), Math.round(unit * 7), Math.round(unit * 6), Math.max(1, Math.round(unit * 2)), white);
  fillTriangle(
    pixels,
    size,
    [
      [unit * 9, unit * 4.7],
      [unit * 12.3, unit * 8],
      [unit * 9, unit * 11.3]
    ],
    white
  );

  const scanlines = [];
  for (let y = 0; y < size; y += 1) {
    scanlines.push(Buffer.from([0]));
    scanlines.push(pixels.subarray(y * size * 4, (y + 1) * size * 4));
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  header[10] = 0;
  header[11] = 0;
  header[12] = 0;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(scanlines))),
    chunk("IEND", Buffer.alloc(0))
  ]);
}

mkdirSync("icons", { recursive: true });

for (const size of ICON_SIZES) {
  writeFileSync(`icons/icon-${size}.png`, createIcon(size));
}

console.log(`Generated ${ICON_SIZES.length} icons in icons/`);
