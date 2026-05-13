import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface MacroChartProps {
  protein: number;
  carbs: number;
  fat: number;
}

export const MacroChart = ({ protein, carbs, fat }: MacroChartProps) => {
  const data = [
    { name: 'Proteína', value: protein, color: '#3b82f6' }, // blue
    { name: 'Carboidratos', value: carbs, color: '#10b981' }, // green
    { name: 'Gordura', value: fat, color: '#f59e0b' }, // amber
  ];

  // If all are zero, don't show chart or show an empty one
  if (protein === 0 && carbs === 0 && fat === 0) {
    return <div className="h-32 flex items-center justify-center text-gray-400 text-sm">Sem dados de macros</div>;
  }

  return (
    <div className="h-32 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={30}
            outerRadius={50}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number | string | Array<number | string>) => [`${value}g`, '']}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
