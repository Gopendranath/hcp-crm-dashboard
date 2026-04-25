import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Search, X } from "lucide-react";

interface MaterialsSelectorProps {
  materialsDialogOpen: boolean;
  onMaterialsDialogOpenChange: (open: boolean) => void;
  availableMaterials: any[];
  selectedMaterials: any[];
  onAddMaterial: (material: any) => void;
  onRemoveMaterial: (index: number) => void;
  formDataMaterials?: any[];
}

export function MaterialsSelector({
  materialsDialogOpen,
  onMaterialsDialogOpenChange,
  availableMaterials,
  selectedMaterials,
  onAddMaterial,
  onRemoveMaterial,
  formDataMaterials,
}: MaterialsSelectorProps) {
  return (
    <div className="space-y-2">
      <Label>Materials Shared</Label>
      <Dialog open={materialsDialogOpen} onOpenChange={onMaterialsDialogOpenChange}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
            <Search className="h-4 w-4 mr-2" />
            Search/Add Materials
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Materials</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-100 overflow-y-auto">
            {availableMaterials.map((material) => (
              <div
                key={material.id}
                className="flex items-center justify-between p-3 border rounded"
              >
                <span>{material.name}</span>
                <Button
                  size="sm"
                  onClick={() => onAddMaterial(material)}
                  disabled={selectedMaterials.find((m) => m.id === material.id)}
                >
                  {selectedMaterials.find((m) => m.id === material.id)
                    ? "Added"
                    : "Add"}
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      <div className="space-y-2">
        {(formDataMaterials || []).map((material: any, index: number) => (
          <div
            key={index}
            className="flex items-center justify-between p-2 border rounded"
          >
            <span className="text-sm">{material.name}</span>
            <button
              onClick={() => onRemoveMaterial(index)}
              className="text-muted-foreground hover:text-destructive"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
