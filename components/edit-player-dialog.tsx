import { useState } from "react";
import { Player } from "@/models/player";
import { Button } from "@/components/ui/button";
import { Edit, Plus } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { useIsMobile } from "@/hooks/use-mobile"
import { useKeyboardInset } from "@/hooks/use-keyboard-inset"

export function EditPlayerDialog({
    player,
    onPlayerChange,
    mode = "edit"
}: {
    player: Player,
    onPlayerChange?: (player: Player) => void,
    mode?: "edit" | "create"
}) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState(player.name);
    const isMobile = useIsMobile();
    const keyboardInset = useKeyboardInset(isMobile && open);

    const button = mode === "edit" ? (
        <Button variant="outline" className="h-16 w-16 my-2 rounded-l-none cursor-pointer border-l-0">
            <Edit />
        </Button>
    ) : (
        <Button variant="outline" className="mx-2">
            <Plus />
        </Button>
    );

    const title = mode === "edit" ? "Edit Player" : "Create Player";

    const handleSave = (event: React.FormEvent) => {
        event.preventDefault();
        const formData = new FormData(event.target as HTMLFormElement);
        const name = formData.get("player") as string;
        if (onPlayerChange) {
            onPlayerChange({ ...player, name });
        }
        if (mode === "edit") {
            setOpen(false);
        } else {
            setName("");
        }
    };

    const buttonText = mode === "edit" ? "Save" : "Add";

    const nameInput = (
        <Input
            type="text"
            // Avoid "name" in name/placeholder: iOS Safari keys its contact
            // autofill suggestion off those attributes and ignores autoComplete="off".
            name="player"
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Player"
        />
    );

    if (isMobile) {
        // Bottom sheet on mobile, lifted above the virtual keyboard ourselves:
        // vaul's repositionInputs doesn't handle iOS reliably.
        return (
            <Drawer open={open} onOpenChange={setOpen} repositionInputs={false}>
                <DrawerTrigger asChild={true}>{button}</DrawerTrigger>
                <DrawerContent style={{ bottom: keyboardInset }}>
                    <DrawerHeader className="text-left">
                        <DrawerTitle>{title}</DrawerTitle>
                    </DrawerHeader>
                    <form onSubmit={handleSave} className="px-4">
                        {nameInput}
                        <DrawerFooter className="px-0">
                            <Button type="submit">{buttonText}</Button>
                            <DrawerClose asChild={true}>
                                <Button type="button" variant="outline">Cancel</Button>
                            </DrawerClose>
                        </DrawerFooter>
                    </form>
                </DrawerContent>
            </Drawer>
        );
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild={true}>{button}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSave}>
                    <div className="mb-4">{nameInput}</div>
                    <DialogFooter>
                        <Button type="submit">{buttonText}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
