import SurveyShell from '../SurveyShell'
import { ncsQuestions } from '../../data/ncs'
import { scoreNcs } from '../../utils/scoring'

export default function NCSSurvey({ onComplete }) {
  return (
    <SurveyShell
      questions={ncsQuestions}
      scale={9}
      scaleLabels={['Strongly disagree', 'Strongly agree']}
      onComplete={(answers) => onComplete(scoreNcs(answers))}
    />
  )
}
