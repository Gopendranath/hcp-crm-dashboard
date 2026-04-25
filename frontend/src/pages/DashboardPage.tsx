import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Interaction } from "@/types";
import { format } from "date-fns";

import { useHCPs, useInteractions } from "@/hooks";
import { DataTable } from "@/components/shared";

export function DashboardPage() {
  const navigate = useNavigate();

  const { hcps, loading: hcpsLoading } = useHCPs({ enabled: true });
  const { interactions, loading: interactionsLoading } = useInteractions({ enabled: true });

  const loading = hcpsLoading || interactionsLoading;

  const getTodayInteractions = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    return interactions.filter((int) => int.date === today);
  };

  const getPendingFollowUps = () => {
    return interactions.filter(
      (int) => int.follow_up_actions && int.follow_up_actions.trim().length > 0
    );
  };

  const getPositiveSentimentCount = () => {
    return interactions.filter((int) => int.sentiment === "Positive").length;
  };

  const getSentimentPercentage = () => {
    if (interactions.length === 0) return 0;
    const positive = getPositiveSentimentCount();
    return Math.round((positive / interactions.length) * 100);
  };

  const getHCPName = (hcpId: string) => {
    const hcp = hcps.find((h) => h.id === hcpId);
    return hcp?.name || "Unknown HCP";
  };

  const getSentimentColor = (sentiment?: string) => {
    switch (sentiment) {
      case "Positive":
        return "bg-green-100 text-green-800";
      case "Negative":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const recentInteractions = useMemo(
    () =>
      interactions
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5),
    [interactions]
  );

  const columns = [
    {
      key: "hcp",
      header: "HCP",
      className: "font-medium",
      render: (interaction: Interaction) => getHCPName(interaction.hcp_id),
    },
    {
      key: "type",
      header: "Type",
      render: (interaction: Interaction) => (
        <Badge variant="outline">{interaction.interaction_type}</Badge>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (interaction: Interaction) =>
        interaction.date ? format(new Date(interaction.date), "dd-MM-yyyy") : "-",
    },
    {
      key: "sentiment",
      header: "Sentiment",
      render: (interaction: Interaction) =>
        interaction.sentiment ? (
          <Badge className={getSentimentColor(interaction.sentiment)}>
            {interaction.sentiment}
          </Badge>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total HCPs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : hcps.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interactions Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : getTodayInteractions().length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Follow-ups</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : getPendingFollowUps().length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Positive Sentiment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : `${getSentimentPercentage()}%`}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Interactions</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            data={recentInteractions}
            columns={columns}
            loading={loading}
            emptyMessage="No interactions yet"
            onRowClick={() => navigate("/interactions")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
