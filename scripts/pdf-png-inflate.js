// Inserted into pdfmake by vendor-pdf.js. Inflate within the existing PDF worker.
async function inflatePngWithinLimit(data, limit) {
  const reader = new Blob([data]).stream()
    .pipeThrough(new DecompressionStream('deflate'))
    .getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) throw new Error('The inflated PNG exceeds its declared pixel dimensions.');
      chunks.push(value);
    }
    const result = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }
    return result;
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

function png_js_browser_inflate(data, limit, callback) {
  inflatePngWithinLimit(data, limit).then(
    result => callback(null, result),
    error => callback(error)
  );
  return () => {};
}
