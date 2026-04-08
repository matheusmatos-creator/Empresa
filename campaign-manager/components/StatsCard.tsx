interface Props {
  label: string
  value: number | string
  sub?: string
  icon: React.ReactNode
  color: string
}

export default function StatsCard({ label, value, sub, icon, color }: Props) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-start gap-4">
      <div className={`${color} p-2.5 rounded-lg shrink-0`}>{icon}</div>
      <div>
        <p className="text-gray-400 text-sm">{label}</p>
        <p className="text-white text-2xl font-bold mt-0.5">{value}</p>
        {sub && <p className="text-gray-500 text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
