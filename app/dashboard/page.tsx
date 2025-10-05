"use client";

import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthButtons } from "@/components/auth-buttons";
import MetricsCard from "@/components/dashboard/metrics-card";
import PipelineChart from "@/components/dashboard/pipeline-chart";
import RecentLeads from "@/components/dashboard/recent-leads";
import {
  Users,
  TrendingUp,
  Download,
  MessageSquare,
  ArrowLeft,
  Plus,
  BarChart3,
} from "lucide-react";
import Link from "next/link";

interface DashboardData {
  newLeadsToday: number;
  totalLeads: number;
  conversionRate: number;
  pipelineBreakdown: Array<{
    stage: string;
    count: number;
  }>;
  recentLeads: Array<{
    id: string;
    name: string;
    email: string;
    company: string;
    stage: string;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
  }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchDashboardData();
    }
  }, [session]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/dashboard");
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await fetch("/api/leads?export=excel");
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "leads-export.xlsx";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Error exporting leads:", error);
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              AI CRM Assistant
            </h1>
            <div className="flex items-center gap-4">
              <AuthButtons />
              <ThemeToggle />
            </div>
          </div>

          <div className="max-w-md mx-auto text-center">
            <div className="mb-8">
              <BarChart3 className="h-16 w-16 text-teal-600 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Dashboard
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-8">
                Sign in to view your CRM dashboard and analytics.
              </p>
            </div>

            <AuthButtons />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Home
                </Button>
              </Link>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <Link href="/chat">
                <Button variant="ghost" size="sm">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  AI Assistant
                </Button>
              </Link>
              <Button onClick={handleExport} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <ThemeToggle />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-teal-600">
                    {session.user.name?.[0]?.toUpperCase() || "U"}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {session.user.name}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <MetricsCard
                title="New Leads Today"
                value={dashboardData?.newLeadsToday || 0}
                description="Leads added today"
                icon={Users}
              />
              <MetricsCard
                title="Total Leads"
                value={dashboardData?.totalLeads || 0}
                description="All leads in your pipeline"
                icon={BarChart3}
              />
              <MetricsCard
                title="Conversion Rate"
                value={`${dashboardData?.conversionRate || 0}%`}
                description="Closed won / total leads"
                icon={TrendingUp}
              />
            </div>

            {/* Charts and Recent Leads */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PipelineChart data={dashboardData?.pipelineBreakdown || []} />
              <RecentLeads leads={dashboardData?.recentLeads || []} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}