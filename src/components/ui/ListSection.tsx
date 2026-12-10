import React from "react";
import { Button } from "@/components/ui/button";
import SideSheet from "@/components/ui/SideSheet";

interface ListSectionProps<T> {
  title: string;
  emptyListText: string;
  items: T[];
  getKey: (item: T) => string;
  // Row content; ListSection already wraps it in the clickable card
  renderItemRow: (item: T) => React.ReactNode;
  // Content in the opened SideSheet for the tapped item
  renderItemSheetContent: (item: T, closeSheet: () => void) => React.ReactNode;
  itemSheetTitle: string;
  // Content in the opened SideSheet for the new item
  renderNewItemSheetContent: (closeSheet: () => void) => React.ReactNode;
  newItemSheetTitle: string;
  // Element that replaces the built-in '+ Nuevo' button when given (e.g. a "Pagada" badge)
  newButtonOverride?: React.ReactNode;
  canAdd?: boolean;
  newButtonHint?: string;
  // Dims the rows and blocks every action (e.g. while saving)
  disabled?: boolean;
}

// Section with a header, a new-item sheet and a list of items that open their own sheet
function ListSection<T>({
  title,
  emptyListText,
  items,
  getKey,
  renderItemRow,
  renderItemSheetContent,
  itemSheetTitle,
  renderNewItemSheetContent,
  newItemSheetTitle,
  newButtonOverride,
  canAdd = true,
  newButtonHint,
  disabled = false,
}: ListSectionProps<T>) {
  return (
    <div className="mt-6 mb-2 border rounded-sm p-2">
      <div className="flex justify-between items-center">
        <h3>{items.length ? `${title} (${items.length})` : emptyListText}</h3>

        {newButtonOverride ?? (
          <SideSheet
            title={newItemSheetTitle}
            content={renderNewItemSheetContent}
          >
            <Button
              variant="default"
              size="sm"
              disabled={disabled || !canAdd}
              title={newButtonHint}
            >
              + Nuevo
            </Button>
          </SideSheet>
        )}
      </div>

      {items.length > 0 && (
        <ul className="mt-2 space-y-2">
          {items.map((item) => (
            <li key={getKey(item)}>
              <SideSheet
                title={itemSheetTitle}
                content={(closeSheet) =>
                  renderItemSheetContent(item, closeSheet)
                }
              >
                <div
                  className={`flex justify-between items-center bg-gray-50 border gap-2 rounded-sm p-2 cursor-pointer ${disabled ? "pointer-events-none opacity-50" : ""}`}
                >
                  {renderItemRow(item)}
                </div>
              </SideSheet>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ListSection;
