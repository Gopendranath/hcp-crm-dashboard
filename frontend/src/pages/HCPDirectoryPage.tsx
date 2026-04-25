import { useState } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { hcpService } from "@/services/api";
import type { HCP } from "@/types";

import { useHCPs } from "@/hooks";
import { PageHeader, DataTable, FilterBar, ConfirmationDialog } from "@/components/shared";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function HCPDirectoryPage() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingHCP, setEditingHCP] = useState<HCP | null>(null);
  const [deletingHCP, setDeletingHCP] = useState<HCP | null>(null);

  const [formData, setFormData] = useState<Partial<HCP>>({
    name: "",
  });

  const { hcps, loading, refetch } = useHCPs({
    search: search || undefined,
  });

  const handleSave = async () => {
    if (!formData.name) {
      toast.error("Name is required");
      return;
    }

    try {
      if (editingHCP) {
        await hcpService.updateHCP(editingHCP.id, formData);
        toast.success("HCP updated successfully");
        setDialogOpen(false);
        refetch();
      } else {
        await hcpService.createHCP(formData);
        toast.success("HCP created successfully");
        setDialogOpen(false);
        refetch();
      }
      resetForm();
    } catch (error) {
      toast.error("Failed to save HCP");
      console.error(error);
    }
  };

  const handleEdit = (hcp: HCP) => {
    setEditingHCP(hcp);
    setFormData(hcp);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingHCP) return;

    try {
      await hcpService.deleteHCP(deletingHCP.id);
      toast.success("HCP deleted successfully");
      setDeleteDialogOpen(false);
      setDeletingHCP(null);
      refetch();
    } catch (error) {
      toast.error("Failed to delete HCP");
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
    });
    setEditingHCP(null);
  };

  const columns = [
    { key: "name", header: "Name", className: "font-medium" },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (hcp: HCP) => (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleEdit(hcp)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setDeletingHCP(hcp);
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
        title="HCP Directory"
        description="Manage healthcare professionals"
        action={
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add HCP
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingHCP ? "Edit HCP" : "Add New HCP"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Dr. John Smith"
                  />
                </div>
                <Button onClick={handleSave} className="w-full">
                  {editingHCP ? "Update" : "Create"} HCP
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search HCPs..."
      />

      <DataTable
        data={hcps}
        columns={columns}
        loading={loading}
        emptyMessage="No HCPs found"
      />

      <ConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete HCP"
        description={`Are you sure you want to delete ${deletingHCP?.name}? This action cannot be undone.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
