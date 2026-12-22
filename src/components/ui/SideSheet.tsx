import {
  useState,
  createContext,
  useContext,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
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
import ConfirmDialog from "./ConfirmDialog";

// Lets the sheet content report unsaved changes and in-flights requests
const SheetGuardContext = createContext<{
  setDirty: (dirty: boolean) => void;
  setBusy: (busy: boolean) => void;
} | null>(null);

/**
 * Report unsaved changes to the enclosing SideSheet, so closing it asks to discard them
 *
 * @param isDirty - whether the content has unsaved changes
 */
export function useSheetDirty(isDirty: boolean) {
  const guard = useContext(SheetGuardContext);
  useEffect(() => {
    guard?.setDirty(isDirty);
    return () => guard?.setDirty(false);
  }, [guard, isDirty]);
}

/**
 * Report an in-flight request to the enclosing SideSheet, so it can't be closed meanwhile
 *
 * @param isBusy - whether the content is saving or deleting
 */
export function useSheetBusy(isBusy: boolean) {
  const guard = useContext(SheetGuardContext);
  useEffect(() => {
    guard?.setBusy(isBusy);
    return () => guard?.setBusy(false);
  }, [guard, isBusy]);
}

interface SideSheetProps {
  children: React.ReactNode;
  content: (closeSheet: () => void) => React.ReactNode;
  title: string;
  description?: string | React.ReactNode;
  closeText?: string;
  showFooter?: boolean;
  showCloseButton?: boolean;
}

export function SideSheet({
  children,
  content,
  title,
  description,
  closeText = "Cerrar",
  showFooter = false,
  showCloseButton = true,
}: SideSheetProps) {
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dirtyRef = useRef(false);
  const busyRef = useRef(false);
  const setBusy = useCallback((busy: boolean) => {
    busyRef.current = busy;
  }, []);

  const setDirty = useCallback((dirty: boolean) => {
    dirtyRef.current = dirty;
  }, []);
  const guard = useMemo(() => ({ setDirty, setBusy }), [setDirty, setBusy]);

  // Close without asking (after saving)
  const closeSheet = () => {
    dirtyRef.current = false;
    setOpen(false);
  };

  // Outside click, Esc and the X button land here; ask first if there are unsaved changes
  const handleOpenChange = (nextOpen: boolean) => {
    // Ignore close attempts while a request is in flight
    if (!nextOpen && busyRef.current) return;
    if (!nextOpen && dirtyRef.current) {
      setConfirmOpen(true);
      return;
    }
    setOpen(nextOpen);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent
        side="bottom"
        className="h-auto max-h-[90vh]"
        hideCloseButton={!showCloseButton}
      >
        <SheetGuardContext.Provider value={guard}>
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
        </SheetGuardContext.Provider>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Descartar cambios"
          description="Los cambios que hiciste se perderán."
          confirmText="Descartar"
          cancelText="Seguir editando"
          actionConfirm={closeSheet}
        />
      </SheetContent>
    </Sheet>
  );
}

export default SideSheet;
