import React from 'react'
import MoodTracker from './components/MoodTracker.jsx'

export default function App(){
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <MoodTracker />
      </div>
    </div>
  )
}
