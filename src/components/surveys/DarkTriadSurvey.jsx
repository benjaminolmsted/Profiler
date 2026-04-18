import SurveyShell from '../SurveyShell'
import { darkTriadQuestions } from '../../data/darktriad'
import { scoreDarkTriad } from '../../utils/scoring'

export default function DarkTriadSurvey({ onComplete }) {
  return (
    <SurveyShell
      questions={darkTriadQuestions}
      scale={9}
      scaleLabels={['Strongly disagree', 'Strongly agree']}
      onComplete={(answers) => onComplete(scoreDarkTriad(answers))}
    />
  )
}
