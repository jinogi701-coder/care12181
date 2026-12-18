// 여러 안내를 한 번에 만든 음성 파일(wav)을 쉬는 자리에서 잘라 여러 파일로 나눈다.
// 실행: node design/split-audio.mts <원본.wav> <자를 시각(초),쉼표로> <저장할 파일1> <저장할 파일2> ...
// 예: node design/split-audio.mts in.wav 10.85,22.5 public/guide/start.wav public/guide/map.wav public/guide/cards.wav
import { readFileSync, writeFileSync } from 'node:fs'

const [src, cutsArg, ...outs] = process.argv.slice(2)
const cuts = cutsArg.split(',').map(Number)
if (outs.length !== cuts.length + 1) throw new Error('저장할 파일 수 = 자를 시각 수 + 1 이어야 합니다')

const b = readFileSync(src)
let o = 12
let fmt: Buffer | null = null
let dataStart = 0
let dataLen = 0
while (o < b.length) {
  const id = b.toString('ascii', o, o + 4)
  const size = b.readUInt32LE(o + 4)
  if (id === 'fmt ') fmt = b.subarray(o + 8, o + 8 + size)
  if (id === 'data') {
    dataStart = o + 8
    dataLen = size
    break
  }
  o += 8 + size + (size & 1)
}
if (!fmt) throw new Error('wav 형식이 아닙니다')
const blockAlign = fmt.readUInt16LE(12)
// 헤더의 byteRate 칸이 틀린 파일이 있어(AI Studio), 표본 수 × 블록 크기로 직접 계산한다
const byteRate = fmt.readUInt32LE(4) * blockAlign
const edges = [0, ...cuts.map((t) => Math.round((t * byteRate) / blockAlign) * blockAlign), dataLen]

outs.forEach((out, i) => {
  const pcm = b.subarray(dataStart + edges[i], dataStart + edges[i + 1])
  const head = Buffer.alloc(12 + 8 + fmt!.length + 8)
  head.write('RIFF', 0)
  head.writeUInt32LE(head.length - 8 + pcm.length, 4)
  head.write('WAVE', 8)
  head.write('fmt ', 12)
  head.writeUInt32LE(fmt!.length, 16)
  fmt!.copy(head, 20)
  head.writeUInt32LE(byteRate, 28) // 바른 byteRate로 고쳐 쓴다
  head.write('data', 20 + fmt!.length)
  head.writeUInt32LE(pcm.length, 24 + fmt!.length)
  writeFileSync(out, Buffer.concat([head, pcm]))
  console.log(out, (pcm.length / byteRate).toFixed(2) + '초')
})
