export default function LoadingIndicator() {
  return (
    <div className="flex items-center gap-3 py-4">
      <div className="flex gap-1">
        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:150ms]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:300ms]" />
      </div>

      <span className="text-sm text-gray-400">
        Analyzing financial documents...
      </span>
    </div>
  )
}