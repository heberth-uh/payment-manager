import { useProductDraft } from "@/contexts/product/ProductDraftContext";
import { Badge } from "@/components/ui/badge";
import { BadgePlus, Pencil } from "lucide-react";

// Marks a draft product as new or edited compared to the loaded sale
function DraftStatusBadge({ productId }: { productId: string }) {
  const { getDraftStatus } = useProductDraft();
  const status = getDraftStatus(productId);

  return (
    <>
      {status === "new" && (
        <Badge variant="outline">
          <BadgePlus />
          Nuevo
        </Badge>
      )}
      {status === "edited" && (
        <Badge variant="outline">
          <Pencil />
          Editado
        </Badge>
      )}
    </>
  );
}

export default DraftStatusBadge;
