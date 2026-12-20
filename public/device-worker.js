import { parseFile } from './device-files.js'
self.onmessage = async ({ data }) => {
  try {
    self.postMessage({
      result: await parseFile(data.file, data.options, (progress) => self.postMessage({ progress })),
    })
  } catch {
    self.postMessage({
      error: 'Arquivo inválido, incompatível ou acima do limite. Para ZIP complexo, extraia export.xml.',
    })
  }
}
