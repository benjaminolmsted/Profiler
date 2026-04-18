import SurveyShell from '../SurveyShell'
import { schwartzQuestions, schwartzStem } from '../../data/schwartz'
import { scoreSchwartz } from '../../utils/scoring'

export default function SchwartzSurvey({ onComplete }) {
  return (
    <SurveyShell
      questions={schwartzQuestions}
      scale={6}
      scaleLabels={['Not like me at all', 'Very much like me']}
      stem={schwartzStem}
      onComplete={(answers) => onComplete(scoreSchwartz(answers))}
    />
  )
}
