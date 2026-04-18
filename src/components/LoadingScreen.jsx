const MESSAGES = {
  reading: 'Reading your responses...',
  building: 'Building your profile...',
  writing: 'Writing your paragraph...',
}

export default function LoadingScreen({ variant }) {
  const text = MESSAGES[variant] ?? MESSAGES.reading
  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center px-4">
      <p className="animate-fade-in text-center text-base font-normal text-[#e5e5e5]">
        {text}
      </p>
    </div>
  )
}
