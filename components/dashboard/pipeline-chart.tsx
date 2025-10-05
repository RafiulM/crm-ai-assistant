"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface PipelineData {
  stage: string;
  count: number;
}

interface PipelineChartProps {
  data: PipelineData[];
}

export default function PipelineChart({ data }: PipelineChartProps) {
  const chartData = {
    labels: data.map((item) => item.stage),
    datasets: [
      {
        label: "Number of Leads",
        data: data.map((item) => item.count),
        backgroundColor: [
          "rgba(20, 184, 166, 0.8)",  // teal
          "rgba(59, 130, 246, 0.8)",  // blue
          "rgba(251, 146, 60, 0.8)",  // orange
          "rgba(168, 85, 247, 0.8)",  // purple
          "rgba(34, 197, 94, 0.8)",   // green
          "rgba(239, 68, 68, 0.8)",   // red
        ],
        borderColor: [
          "rgb(20, 184, 166)",
          "rgb(59, 130, 246)",
          "rgb(251, 146, 60)",
          "rgb(168, 85, 247)",
          "rgb(34, 197, 94)",
          "rgb(239, 68, 68)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pipeline by Stage</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <Bar data={chartData} options={options} />
        </div>
      </CardContent>
    </Card>
  );
}