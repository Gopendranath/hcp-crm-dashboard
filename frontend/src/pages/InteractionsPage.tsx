import { useState, useMemo } from "react";
import { Eye, Trash2, Calendar } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { interactionService } from "@/services/api";
import type { Interaction, HCP } from "@/types";
import { format } from "date-fns";

import { useInteractions, useHCPs } from "@/hooks";
import { PageHeader, DataTable, FilterBar, ConfirmationDialog } from "@/components/shared";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export function InteractionsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [hcpFilter, setHcpFilter] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingInteraction, setDeletingInteraction] = useState<Interaction | null>(null);

  const { interactions, loading: interactionsLoading, refetch } = useInteractions({
    interaction_type: typeFilter && typeFilter !== "all" ? typeFilter : undefined,
    date: dateFilter || undefined,
    hcp_id: hcpFilter && hcpFilter !== "all" ? hcpFilter : undefined,
  });

  const { hcps } = useHCPs({ enabled: true });

  const filteredInteractions = useMemo(() => {
    if (!search) return interactions;
    const searchLower = search.toLowerCase();
    return interactions.filter((int) => {
      const hcp = hcps.find((h: HCP) => h.id === int.hcp_id);
      return (
        hcp?.name.toLowerCase().includes(searchLower) ||
        int.topics_discussed?.toLowerCase().includes(searchLower) ||
        int.outcomes?.toLowerCase().includes(searchLower)
      );
    });
  }, [interactions, hcps, search]);

  const handleDelete = async () => {
    if (!deletingInteraction) return;

    try {
      await interactionService.deleteInteraction(deletingInteraction.id);
      toast.success("Interaction deleted successfully");
      setDeleteDialogOpen(false);
      setDeletingInteraction(null);
      refetch();
    } catch (error) {
      toast.error("Failed to delete interaction");
      console.error(error);
    }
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
      key: "time",
      header: "Time",
      render: (interaction: Interaction) => interaction.time || "-",
    },
    {
      key: "topics",
      header: "Topics",
      className: "max-w-[200px] truncate",
      render: (interaction: Interaction) => interaction.topics_discussed || "-",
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
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (interaction: Interaction) => (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate("/log-interaction")}
            title="View/Edit"
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setDeletingInteraction(interaction);
              setDeleteDialogOpen(true);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interactions"
        description="View and manage HCP interactions"
        action={
          <Button onClick={() => navigate("/log-interaction")}>
            <Calendar className="h-4 w-4 mr-2" />
            Log Interaction
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search interactions..."
        filters={[
          {
            key: "type",
            label: "Type",
            value: typeFilter,
            options: [
              { value: "all", label: "All Types" },
              { value: "Meeting", label: "Meeting" },
              { value: "Call", label: "Call" },
              { value: "Email", label: "Email" },
            ],
            onChange: setTypeFilter,
            className: "w-[150px]",
          },
          {
            key: "hcp",
            label: "HCP",
            value: hcpFilter,
            options: [
              { value: "all", label: "All HCPs" },
              ...hcps.map((hcp) => ({ value: hcp.id, label: hcp.name })),
            ],
            onChange: setHcpFilter,
            className: "w-[200px]",
          },
        ]}
        extra={
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-[150px]"
          />
        }
      />

      <DataTable
        data={filteredInteractions}
        columns={columns}
        loading={interactionsLoading}
        emptyMessage="No interactions found"
      />

      <ConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Interaction"
        description={`Are you sure you want to delete this interaction with ${deletingInteraction ? getHCPName(deletingInteraction.hcp_id) : ""}? This action cannot be undone.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
