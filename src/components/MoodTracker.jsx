import React, { useEffect, useMemo, useState } from 'react'
import MoodChart from './MoodChart.jsx'
import { v4 as uuidv4 } from 'uuid'

const MOODS = [
  { id: 5, label: 'Excellent', emoji: '🤩' },
  { id: 4, label: 'Happy', emoji: '😊' },
  { id: 3, label: 'Okay', emoji: '😐' },
  { id: 2, label: 'Sad', emoji: '😔' },
  { id: 1, label: 'Terrible', emoji: '😢' },
]

const STORAGE_KEY = 'moodtracker_entries_v2'

function todayKey(d = new Date()){
  return d.toISOString().slice(0,10)
}

export default function MoodTracker(){
  const [entries, setEntries] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : {}
    } catch (e) {
      return {}
    }
  })

  const [selectedMood, setSelectedMood] = useState(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  function addEntry(moodId){
    const now = new Date()
    const day = todayKey(now)
    const newEntry = {
      id: uuidv4(),
      mood: moodId,
      note: note || '',
      ts: now.toISOString()
    }
    const dayEntries = entries[day] ? [...entries[day], newEntry] : [newEntry]
    setEntries(prev => ({ ...prev, [day]: dayEntries }))
    setSelectedMood(null)
    setNote('')
  }

  function deleteEntry(day, id){
    const copy = { ...entries }
    copy[day] = copy[day].filter(e => e.id !== id)
    if(copy[day].length === 0) delete copy[day]
    setEntries(copy)
  }

  function clearAll(){
    if(!confirm('Clear ALL saved entries? This cannot be undone.')) return
    setEntries({})
  }

  // prepare last 30 days: each day can have multiple entries
  const windowDays = 30
  const series = useMemo(() => {
    const arr = []
    const now = new Date()
    for(let i = windowDays - 1; i >= 0; i--){
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = d.toISOString().slice(0,10)
      const dayEntries = entries[key] || []
      // compute average mood for the day if multiple entries
      const avg = dayEntries.length ? Math.round(dayEntries.reduce((s,e)=>s+e.mood,0)/dayEntries.length * 100)/100 : null
      arr.push({ date: key, avg, entries: dayEntries })
    }
    return arr
  }, [entries])

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold">MoodTracker — Emotion Journal</h1>
          <p className="text-sm text-gray-500">Add multiple mood entries per day. Stored locally in your browser.</p>
        </div>
        <div className="text-sm text-gray-600">Today: <span className="font-medium">{todayKey()}</span></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="p-4 rounded-xl border">
            <div className="mb-3 font-medium">Add a mood entry</div>
            <div className="flex gap-2">
              {MOODS.map(m => (
                <button key={m.id} onClick={()=>setSelectedMood(m.id)}
                  className={`flex-1 p-3 rounded-xl border text-center ${selectedMood===m.id ? 'bg-indigo-600 text-white' : 'bg-white'}`}>
                  <div className="text-2xl">{m.emoji}</div>
                  <div className="text-xs mt-1">{m.label}</div>
                </button>
              ))}
            </div>

            {selectedMood && (
              <div className="mt-3">
                <textarea value={note} onChange={(e)=>setNote(e.target.value)} rows={3}
                  placeholder="Optional note (what's happening?)" className="w-full p-2 border rounded resize-none"/>
                <div className="flex gap-2 mt-2">
                  <button className="px-3 py-1 bg-indigo-600 text-white rounded" onClick={()=>addEntry(selectedMood)}>Save entry</button>
                  <button className="px-3 py-1 border rounded" onClick={()=>{ setSelectedMood(null); setNote('') }}>Cancel</button>
                </div>
              </div>
            )}

            <div className="mt-4 text-sm text-gray-600">
              Tip: Add several entries a day (e.g., morning, afternoon, evening) to track mood changes.
            </div>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-gray-50 text-sm text-gray-700">
            <div className="flex items-center justify-between">
              <div>Stored days: <span className="font-medium">{Object.keys(entries).length}</span></div>
              <button className="text-sm text-red-600" onClick={clearAll}>Clear all</button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="p-4 rounded-xl border mb-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-medium">Mood trend — last {series.length} days</div>
              <div className="text-sm text-gray-500">Avg per day (null = no entries)</div>
            </div>
            <MoodChart data={series} moods={MOODS} />
          </div>

          <div className="p-4 rounded-xl border">
            <div className="font-medium mb-2">Recent entries (most recent first)</div>
            <div className="grid gap-2 max-h-96 overflow-auto">
              {Object.keys(entries).sort((a,b)=>b.localeCompare(a)).map(day => (
                <div key={day} className="p-2 rounded flex items-start justify-between border bg-white">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="font-medium">{day}</div>
                      <div className="text-xs text-gray-500">{entries[day].length} entries</div>
                    </div>
                    <div className="space-y-2">
                      {entries[day].slice().reverse().map(e => (
                        <div key={e.id} className="p-2 rounded border bg-gray-50 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="text-2xl">{MOODS.find(m=>m.id===e.mood)?.emoji}</div>
                            <div>
                              <div className="text-sm">{MOODS.find(m=>m.id===e.mood)?.label} — <span className="text-xs text-gray-500">{new Date(e.ts).toLocaleTimeString()}</span></div>
                              {e.note && <div className="text-xs text-gray-700 mt-1">"{e.note}"</div>}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 ml-4">
                            <button className="px-2 py-1 text-xs border rounded" onClick={()=>deleteEntry(day,e.id)}>Delete</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
