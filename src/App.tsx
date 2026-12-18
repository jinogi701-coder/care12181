// 화면 이동: 첫 화면(음성) → 시작 화면 → 단계 지도 → 각 단계 활동
import { useEffect, useState, type ReactNode } from 'react'
import { ScreenGuide } from './components/ScreenGuide'
import { SoundControl } from './components/SoundControl'
import type { GuideId } from './data/guides'
import { STAGES, type StageId } from './data/stages'
import { useProgress } from './progress'
import { CardStage } from './screens/CardStage'
import { IntroScreen } from './screens/IntroScreen'
import { SimulationStage } from './screens/SimulationStage'
import { StageMap } from './screens/StageMap'
import { StagePlaceholder } from './screens/StagePlaceholder'
import { StartScreen } from './screens/StartScreen'

type Screen = { name: 'intro' } | { name: 'start' } | { name: 'map' } | { name: 'stage'; id: StageId }

export default function App() {
  // 모든 화면 왼쪽 아래에 배경 음악 조절기를 띄운다
  return (
    <>
      <Screens />
      <SoundControl />
    </>
  )
}

function Screens(): ReactNode {
  const { progress, isCompleted, isUnlocked, complete, reset, current } = useProgress()
  const [screen, setScreen] = useState<Screen>({ name: 'start' }) // 첫 화면 = 히어로 그림 (교사 결정). 처음 누를 때 배경 음악이 시작된다

  // 화면이 바뀌면 맨 위부터 보이게 한다.
  // 중괄호로 감싸야 한다: scrollTo의 결과를 그대로 돌려주면 일부 브라우저에서 화면이 멈춘다.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  // 화면마다 선생님 음성 안내 + 타이핑 말풍선 (오른쪽 아래). 화면이 바뀌면 새 안내로 바뀐다
  const guideId: GuideId =
    screen.name === 'stage' && isUnlocked(screen.id) ? screen.id : screen.name === 'start' ? 'start' : 'map'

  return (
    <>
      {renderScreen()}
      {screen.name !== 'intro' && <ScreenGuide key={guideId} id={guideId} />}
    </>
  )

  function renderScreen(): ReactNode {
    // 앱을 열면 음성과 타이핑이 나오는 첫 화면부터 보여 준다
    if (screen.name === 'intro') {
      return <IntroScreen onDone={() => setScreen({ name: 'start' })} />
    }

    if (screen.name === 'start') {
      return (
        <StartScreen
          hasProgress={progress.completed.length > 0}
          onStart={() => setScreen({ name: 'map' })}
          onReset={reset}
        />
      )
    }

    if (screen.name === 'stage' && isUnlocked(screen.id)) {
      const index = STAGES.findIndex((s) => s.id === screen.id)
      const finish = () => {
        complete(screen.id)
        setScreen({ name: 'map' })
      }

      if (screen.id === 'cards') {
        return (
          <CardStage
            number={index + 1}
            alreadyDone={isCompleted('cards')}
            onBack={() => setScreen({ name: 'map' })}
            onComplete={finish}
          />
        )
      }

      if (screen.id === 'simulation') {
        return (
          <SimulationStage
            number={index + 1}
            alreadyDone={isCompleted('simulation')}
            onBack={() => setScreen({ name: 'map' })}
            onComplete={finish}
          />
        )
      }

      return (
        <StagePlaceholder
          stage={STAGES[index]}
          number={index + 1}
          onBack={() => setScreen({ name: 'map' })}
          onComplete={finish}
        />
      )
    }

    return (
      <StageMap
        isCompleted={isCompleted}
        isUnlocked={isUnlocked}
        current={current}
        onOpen={(id) => setScreen({ name: 'stage', id })}
        onHome={() => setScreen({ name: 'start' })}
      />
    )
  }
}
