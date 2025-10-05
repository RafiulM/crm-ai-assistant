import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, BarChart3, Download, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-teal-600 to-cyan-600 dark:from-teal-400 dark:to-cyan-400 bg-clip-text text-transparent">
            CRM AI Assistant
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Manage your sales leads effortlessly with AI-powered conversational interface.
            No more manual data entry.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/sign-up">
              <Button size="lg" className="bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="lg" variant="outline">
                Sign In
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Card>
            <CardHeader>
              <Bot className="h-12 w-12 text-teal-600 dark:text-teal-400 mb-4" />
              <CardTitle>AI-Powered Chat</CardTitle>
              <CardDescription>
                Manage leads through natural conversation. Create, update, and search using plain English.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="h-12 w-12 text-teal-600 dark:text-teal-400 mb-4" />
              <CardTitle>Real-Time Analytics</CardTitle>
              <CardDescription>
                Track new leads, conversion rates, and pipeline stages with beautiful interactive charts.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Download className="h-12 w-12 text-teal-600 dark:text-teal-400 mb-4" />
              <CardTitle>Excel Export</CardTitle>
              <CardDescription>
                Download your leads as Excel files with one click for reports and analysis.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center">
          <Card className="max-w-2xl mx-auto bg-teal-50 dark:bg-teal-950/20 border-teal-200 dark:border-teal-800">
            <CardHeader>
              <CardTitle className="text-2xl">Ready to streamline your CRM?</CardTitle>
              <CardDescription className="text-base">
                Join today and start managing your leads with the power of AI.
              </CardDescription>
              <div className="pt-4">
                <Link href="/sign-up">
                  <Button size="lg" className="bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600 text-white">
                    Create Free Account
                  </Button>
                </Link>
              </div>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}
