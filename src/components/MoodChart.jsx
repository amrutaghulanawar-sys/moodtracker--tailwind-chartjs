import React from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

export default function MoodChart({ data, moods }){
  const labels = data.map(d => d.date.slice(5)) // MM-DD
  const values = data.map(d => d.avg === null ? null : d.avg)
  const chartData = {
    labels,
    datasets: [
      {
        label: 'Average daily mood',
        data: values,
        tension: 0.3,
        fill: true,
        borderWidth: 2,
        pointRadius: 3,
        spanGaps: false,
      }
    ]
  }

  const options = {
    responsive: true,
    scales: {
      y: {
        min: 1,
        max: 5,
        ticks: {
          stepSize: 1,
          callback: function(value){
            const m = moods.find(x=>x.id===value)
            return m ? m.emoji : value
          }
        }
      }
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: function(context){
            const v = context.parsed.y
            const mood = moods.find(m=>Math.round(m.id)===Math.round(v))
            return mood ? `${mood.label} (${v})` : (v ? v : 'No entry')
          }
        }
      }
    }
  }

  return <div style={{width: '100%', height: 260}}><Line data={chartData} options={options} /></div>
}
