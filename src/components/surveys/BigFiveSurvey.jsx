import SurveyShell from '../SurveyShell'
import { bigFiveQuestions } from '../../data/bigfive'
import { scoreBigFive } from '../../utils/scoring'

export default function BigFiveSurvey({ onComplete }) {
  return (
    <SurveyShell
      questions={bigFiveQuestions}
      scale={5}
      scaleLabels={['Disagree strongly', 'Agree strongly']}
      onComplete={(answers) => onComplete(scoreBigFive(answers))}
    />
  )
}
