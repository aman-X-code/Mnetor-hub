// Example usage of the ToggleTheme component

import { ToggleTheme } from "./toggle-theme"

export function ThemeToggleExamples() {
  return (
    <div className="space-y-4 p-4">
      <h2 className="text-lg font-semibold">Theme Toggle Examples</h2>
      
      {/* Default circle-spread animation */}
      <div className="flex items-center gap-4">
        <span>Circle Spread (default):</span>
        <ToggleTheme />
      </div>

      {/* Different animation types */}
      <div className="flex items-center gap-4">
        <span>Fade In/Out:</span>
        <ToggleTheme animationType="fade-in-out" />
      </div>

      <div className="flex items-center gap-4">
        <span>Swipe Left:</span>
        <ToggleTheme animationType="swipe-left" />
      </div>

      <div className="flex items-center gap-4">
        <span>Round Morph:</span>
        <ToggleTheme animationType="round-morph" />
      </div>

      <div className="flex items-center gap-4">
        <span>Wave Ripple:</span>
        <ToggleTheme animationType="wave-ripple" />
      </div>

      {/* Custom styling */}
      <div className="flex items-center gap-4">
        <span>Custom Styled:</span>
        <ToggleTheme 
          className="bg-primary/10 hover:bg-primary/20 border border-primary/20" 
          duration={600}
        />
      </div>
    </div>
  )
}