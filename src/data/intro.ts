// 첫 화면 음성과 타이핑 문구.
// 음성: public/bgm.wav (2.49초, 배경 음악과 같은 파일, 원본은 design/intro-original.wav)
// start/end는 음성 파일을 분석해서 찾은 "말하는 구간"(초)이다. 각 줄은 이 구간 동안 한 글자씩 나타난다.
//
// ⚠️ text는 임시 문구다. 음성에서 실제로 하는 말로 바꿔야 한다.
//    음성을 바꾸면 start/end도 다시 재야 한다.

export const INTRO_AUDIO = '/bgm.wav' // 배경 음악과 같은 파일

export interface IntroLine {
  text: string
  start: number
  end: number
}

export const INTRO_LINES: IntroLine[] = [
  { text: '인플루엔자 지킴이!', start: 0.04, end: 0.86 },
  { text: '함께 시작해 볼까요?', start: 1.44, end: 2.5 },
]

/** 음성이 끝나고 시작 화면으로 넘어가기까지 기다리는 시간(초) */
export const INTRO_HOLD = 1.2
