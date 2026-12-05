import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";

interface SideSheetProps {
  children: React.ReactNode;
  content: (closeSheet: () => void) => React.ReactNode;
  title: string;
  description?: string | React.ReactNode;
  closeText?: string;
  showFooter?: boolean;
  closeOnInteractOutside?: boolean;
  showCloseButton?: boolean;
}

export function SideSheet({
  children,
  content,
  title,
  description,
  closeText = "Cerrar",
  showFooter = false,
  closeOnInteractOutside = true,
  showCloseButton = true,
}: SideSheetProps) {
  const [open, setOpen] = useState(false);

  const closeSheet = () => setOpen(false);

  const handleOnInteractOutside = (event: Event) => {
    if (!closeOnInteractOutside) event.preventDefault();
  };

  const handleOnEscapeKeyDown = (event: KeyboardEvent) => {
    if (!closeOnInteractOutside) event.preventDefault();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent
        side="bottom"
        className="h-auto max-h-[90vh]"
        hideCloseButton={!showCloseButton}
        onInteractOutside={handleOnInteractOutside}
        onEscapeKeyDown={handleOnEscapeKeyDown}
      >
        <SheetHeader className="pb-0">
          <SheetTitle>{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>
        <div className="flex flex-1 min-h-0 flex-col overflow-y-auto">
          {content(closeSheet)}
        </div>
        {showFooter && (
          <SheetFooter className="flex-row justify-between gap-2 border-t-2">
            <Button variant="default" onClick={closeSheet} className="grow">
              {closeText}
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default SideSheet;
