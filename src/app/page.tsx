"use client";
import { FC, useState, useEffect } from "react";
import { Line, Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Sale, SalesApiResponse } from "@/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Home: FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSales = async (): Promise<void> => {
      try {
        const response = await fetch("/api/sales");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result: SalesApiResponse = await response.json();

        if (result.error) {
          throw new Error(result.error);
        }

        if (result.data) {
          setSales(result.data);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch sales data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, []);

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100 p-10 flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="min-h-screen bg-gray-100 p-10 flex items-center justify-center">
        <div className="text-xl text-red-600">Error: {error}</div>
      </main>
    );
  }

  // Chart data with proper typing
  const lineData = {
    labels: sales.map((d: Sale) => d.date),
    datasets: [
      {
        label: "Revenue",
        data: sales.map((d: Sale) => d.revenue),
        borderColor: "rgb(75, 192, 192)",
        tension: 0.3,
      },
    ],
  };

  const barData = {
    labels: [...new Set(sales.map((d: Sale) => d.product))],
    datasets: [
      {
        label: "Revenue by Product",
        data: [...new Set(sales.map((d: Sale) => d.product))].map((p: string) =>
          sales
            .filter((d: Sale) => d.product === p)
            .reduce((sum: number, d: Sale) => sum + d.revenue, 0)
        ),
        backgroundColor: "rgb(54, 162, 235)",
      },
    ],
  };

  const pieData = {
    labels: [...new Set(sales.map((d: Sale) => d.category))],
    datasets: [
      {
        data: [...new Set(sales.map((d: Sale) => d.category))].map(
          (c: string) =>
            sales
              .filter((d: Sale) => d.category === c)
              .reduce((sum: number, d: Sale) => sum + d.revenue, 0)
        ),
        backgroundColor: ["#f87171", "#34d399", "#60a5fa"],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-gray-100 p-10">
      <header className="mb-10 text-center">
        <h1 className="text-5xl font-bold text-gray-800">BI Landing Page</h1>
        <p className="mt-2 text-gray-600">
          Showcasing frontend + business intelligence skills
        </p>
      </header>

      <section className="grid md:grid-cols-2 gap-10">
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold mb-4">Revenue Trend</h2>
          <Line data={lineData} />
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold mb-4">Revenue by Product</h2>
          <Bar data={barData} />
        </div>

        <div className="bg-white p-6 rounded shadow md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Revenue by Category</h2>
          <Pie data={pieData} />
        </div>
      </section>

      <footer className="mt-16 text-center text-gray-500 text-sm">
        Built with Next.js, TailwindCSS, and Chart.js (TypeScript)
      </footer>
    </main>
  );
};

export default Home;
