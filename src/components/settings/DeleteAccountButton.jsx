import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { base44 } from '@/api/base44Client';
import { clearProfile } from '@/lib/transit/storage';

export default function DeleteAccountButton() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    clearProfile();
    try { localStorage.clear(); } catch {}
    try { await base44.auth.logout(); } catch {}
    window.location.href = '/';
  };

  return (
    <AlertDialog open={open} onOpenChange={(o) => !busy && setOpen(o)}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className="h-12 w-full rounded-2xl text-destructive/80 hover:text-destructive">
          <Trash2 className="h-4 w-4" /> Delete account
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="rounded-3xl border-white/10">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-lg font-black">Delete account?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes your saved children, address, and notification settings from this device and signs you out of the app. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <AlertDialogAction className="bg-destructive text-destructive-foreground" disabled={busy} onClick={handleDelete}>
            {busy ? 'Deleting…' : 'Delete everything'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}