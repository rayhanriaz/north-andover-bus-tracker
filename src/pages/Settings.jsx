import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Shield, RotateCcw, MapPin, Bus, Bell, BellOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useParent } from '@/lib/transit/ParentContext';
import { clearProfile } from '@/lib/transit/storage';
import { amRouteForBus } from '@/lib/transit/routeSelect';
import ChildEditor from '@/components/settings/ChildEditor';
import AddressCard from '@/components/settings/AddressCard';
import DemoScenarios from '@/components/settings/DemoScenarios';

export default function Settings() {
  const { profile, update, data } = useParent();
  const [editing, setEditing] = useState(null); // child object, 'new', or null
  const kids = profile.children;
  const stopName = (k) => amRouteForBus(data.routes, k.busNumber)?.stops.find((s) => s.id === k.stopId)?.name;

  const saveChild = (c) => {
    const exists = kids.some((k) => k.id === c.id);
    update({ ...profile, children: exists ? kids.map((k) => (k.id === c.id ? c : k)) : [...kids, c] });
    setEditing(null);
  };
  const remove = (id) => update({ ...profile, children: kids.filter((k) => k.id !== id) });
  const reset = () => { clearProfile(); window.location.href = '/setup'; };
  const toggleNotif = async (val) => {
    if (val && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch {}
    }
    update({ ...profile, prefs: { ...profile?.prefs, notifications: val } });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 py-6">
      <div>
        <h1 className="font-display text-4xl font-black tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Transportation settings are saved on this device only.</p>
      </div>
      <section className="rounded-3xl border border-white/10 bg-card p-2">
        {kids.map((k) => (
          <div key={k.id} className="flex items-center gap-3 rounded-2xl p-3">
            <div className="min-w-0 flex-1">
              <div className="font-display text-lg font-extrabold">{k.name}</div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Bus className="h-3 w-3" /> Bus {k.busNumber}</div>
              <div className="flex items-center gap-1.5 truncate text-xs text-muted-foreground"><MapPin className="h-3 w-3" /> {stopName(k) || 'No stop selected'}</div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setEditing(k)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
            {kids.length > 1 && <Button variant="ghost" size="icon" onClick={() => remove(k.id)} aria-label="Remove"><Trash2 className="h-4 w-4 text-muted-foreground" /></Button>}
          </div>
        ))}
        <button onClick={() => setEditing('new')} className="flex w-full items-center justify-center gap-2 rounded-2xl p-3.5 text-sm font-semibold text-primary hover:bg-white/5">
          <Plus className="h-4 w-4" /> Add Child
        </button>
      </section>
      <AddressCard address={profile.address} onSave={(address) => update({ ...profile, address })} />
      <section className="rounded-3xl border border-white/10 bg-card p-4">
        <div className="flex items-center gap-4">
          <div className={`grid h-11 w-11 place-items-center rounded-2xl ${profile?.prefs?.notifications ? 'bg-primary text-white' : 'bg-white/10 text-muted-foreground'}`}>
            {profile?.prefs?.notifications ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
          </div>
          <div className="flex-1">
            <div className="font-display text-base font-bold">Notifications</div>
            <p className="text-xs text-muted-foreground">Weather, substitutions, route changes and arrival alerts.</p>
          </div>
          <button onClick={() => toggleNotif(!profile?.prefs?.notifications)} className={`h-7 w-12 rounded-full p-1 transition ${profile?.prefs?.notifications ? 'bg-primary' : 'bg-white/15'}`}>
            <div className={`h-5 w-5 rounded-full bg-white transition-transform ${profile?.prefs?.notifications ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>
      </section>
      {data.buses.some((b) => b.is_demo) && (
        <DemoScenarios demoWeather={profile.prefs?.demoWeather} onToggleWeather={(v) => update({ ...profile, prefs: { ...profile.prefs, demoWeather: v } })} />
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button variant="secondary" className="h-12 flex-1 rounded-2xl" onClick={reset}><RotateCcw className="h-4 w-4" /> Start setup over</Button>
        <Button asChild variant="ghost" className="h-12 flex-1 rounded-2xl text-muted-foreground"><Link to="/admin"><Shield className="h-4 w-4" /> Transportation office</Link></Button>
      </div>
      <ChildEditor open={!!editing} onOpenChange={(o) => !o && setEditing(null)} initial={editing === 'new' ? null : editing} routes={data.routes} geo={profile.address?.geo} onSave={saveChild} />
    </div>
  );
}