import { useState } from "react";
import { Plus, Edit, Trash2, Package } from "lucide-react";
import { toast } from "sonner";
import { materialService } from "@/services/api";
import type { Material } from "@/types";

import { useMaterials } from "@/hooks";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function MaterialsPage() {
  const [typeFilter, setTypeFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [deletingMaterial, setDeletingMaterial] = useState<Material | null>(null);

  const [formData, setFormData] = useState<Partial<Material>>({
    name: "",
    type: "",
    description: "",
  });

  const { materials, loading, refetch } = useMaterials({
    type: typeFilter && typeFilter !== "all" ? typeFilter : undefined,
  });

  const handleSave = async () => {
    if (!formData.name) {
      toast.error("Name is required");
      return;
    }

    try {
      if (editingMaterial) {
        await materialService.updateMaterial(editingMaterial.id, formData);
        toast.success("Material updated successfully");
        setDialogOpen(false);
        refetch();
      } else {
        await materialService.createMaterial(formData);
        toast.success("Material created successfully");
        setDialogOpen(false);
        refetch();
      }
      resetForm();
    } catch (error) {
      toast.error("Failed to save material");
      console.error(error);
    }
  };

  const handleEdit = (material: Material) => {
    setEditingMaterial(material);
    setFormData(material);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingMaterial) return;

    try {
      await materialService.deleteMaterial(deletingMaterial.id);
      toast.success("Material deleted successfully");
      setDeleteDialogOpen(false);
      setDeletingMaterial(null);
      refetch();
    } catch (error) {
      toast.error("Failed to delete material");
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      type: "",
      description: "",
    });
    setEditingMaterial(null);
  };

  const materialTypes = Array.from(
    new Set(materials.map((m) => m.type).filter((t): t is string => Boolean(t)))
  );

  const columns = [
    {
      key: "name",
      header: "Name",
      render: (material: Material) => (
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-muted-foreground" />
          {material.name}
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (material: Material) => (
        <span className="px-2 py-1 bg-secondary rounded text-sm">
          {material.type || "-"}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (material: Material) => (
        <span className="max-w-[300px] truncate">
          {material.description || "-"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (material: Material) => (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleEdit(material)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setDeletingMaterial(material);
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
        title="Materials"
        description="Manage marketing materials and samples"
        action={
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Material
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingMaterial ? "Edit Material" : "Add New Material"}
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
                    placeholder="Product Brochure"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) =>
                      setFormData({ ...formData, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Brochure">Brochure</SelectItem>
                      <SelectItem value="Sample">Sample</SelectItem>
                      <SelectItem value="PDF">PDF</SelectItem>
                      <SelectItem value="Video">Video</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Product information brochure"
                  />
                </div>
                <Button onClick={handleSave} className="w-full">
                  {editingMaterial ? "Update" : "Create"} Material
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <FilterBar
        filters={[
          {
            key: "type",
            label: "Filter by type",
            value: typeFilter,
            options: [
              { value: "all", label: "All Types" },
              ...materialTypes.map((type) => ({ value: type, label: type })),
            ],
            onChange: setTypeFilter,
            className: "w-[200px]",
          },
        ]}
      />

      <DataTable
        data={materials}
        columns={columns}
        loading={loading}
        emptyMessage="No materials found"
      />

      <ConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Material"
        description={`Are you sure you want to delete ${deletingMaterial?.name}? This action cannot be undone.`}
        onConfirm={handleDelete}
      />
    </div>
  );
}
