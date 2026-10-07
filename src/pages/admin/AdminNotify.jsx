import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Megaphone, Gauge, Send, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/AuthContext';

export default function AdminNotify() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const speeds = useQuery({ queryKey: ['speed-alerts'], queryFn: () => base44.entities.SpeedAlert.list('-created_date', 30), refetchInterval: 30000 });
  const speedList = speeds.data || [];

  const send = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSending(true);
    setSent(false);
    try {
      await base44.entities.Announcement.create({ title: title.trim(), body: body.trim(), status: 'active', author_name: user?.full_name || 'Transportation Office' });
      setTitle('');
      setBody('');
      setSent(true);
      qc.invalidateQueries({ queryKey: ['announcements'] });
    } finally {
      setSending(false);
    }
  };

  const ack = async (id) => {
    // Optimistic: mark it acknowledged in the cache immediately, roll back on failure
    const key = ['speed-alerts'];
    const prev = qc.getQueryData(key);
    qc.setQueryData(key, (old) => (old || []).map((s) => (s.id === id ? { ...s, acknowledged: true } : s)));
    try {
      await base44.entities.SpeedAlert.update(id, { acknowledged: true });
      qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      qc.setQueryData(key, prev);
      throw e;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black tracking-tight">Notify</h1>
        <p className="text-sm text-muted-foreground">Broadcast a message to all parents and review speeding alerts.</p>
      </div>

      <section className="rounded-3xl border border-white/10 bg-card p-5">
        <div className="mb-4 flex items-center gap-2"><Megaphone className="h-5 w-5 text-primary" /><h2 className="font-display text-lg font-bold">Broadcast message</h2></div>
        <form onSubmit={send} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="ann-title">Title</Label>
            <Input id="ann-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Early dismissal today" className="h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ann-body">Message</Label>
            <Textarea id="ann-body" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your message to parents…" rows={4} />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">Appears as an alert for every parent. Parents with notifications enabled also receive a push on their device.</p>
            <Button type="submit" disabled={sending || !title.trim() || !body.trim()} className="h-11 sm:w-auto"><Send className="h-4 w-4 mr-2" /> {sending ? 'Sending…' : 'Send'}</Button>
          </div>
          {sent && <p className="text-sm text-primary">Message sent to all parents.</p>}
        </form>
      </section>

      <section className="rounded-3xl border border-white/10 bg-card p-5">
        <div className="mb-4 flex items-center gap-2"><Gauge className="h-5 w-5 text-primary" /><h2 className="font-display text-lg font-bold">Speeding alerts</h2></div>
        {speedList.length === 0 ? (
          <p className="text-sm text-muted-foreground">No speeding alerts recorded.</p>
        ) : (
          <div className="space-y-2">
            {speedList.map((s) => (
              <div key={s.id} className={`flex items-center gap-3 rounded-2xl border p-3 ${s.acknowledged ? 'border-white/10 opacity-60' : 'border-primary/40 bg-primary/5'}`}>
                <div className="flex-1">
                  <div className="font-semibold">Bus {s.bus_number} · {Math.round(s.speed_mph)} mph <span className="font-normal text-muted-foreground">in a {Math.round(s.speed_limit_mph)} mph zone</span></div>
                  <div className="text-xs text-muted-foreground">{new Date(s.created_date).toLocaleString()}</div>
                </div>
                {!s.acknowledged && <Button size="sm" variant="secondary" onClick={() => ack(s.id)}><Check className="h-3.5 w-3.5" /> Acknowledge</Button>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}