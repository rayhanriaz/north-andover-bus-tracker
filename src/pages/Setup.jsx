import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useParent } from '@/lib/transit/ParentContext';
import { uid } from '@/lib/transit/format';
import PageLoader from '@/components/transit/PageLoader';
import SetupShell from '@/components/setup/SetupShell';
import StepNames from '@/components/setup/StepNames';
import StepAddress from '@/components/setup/StepAddress';
import StepBuses from '@/components/setup/StepBuses';
import StepStops from '@/components/setup/StepStops';
import StepConfirm from '@/components/setup/StepConfirm';
import StepNotifications from '@/components/setup/StepNotifications';

const TITLES = [
  ["Who rides the bus?", "Add each child you'd like to track."],
  ['Where does your child live?', 'We use your address to suggest the right bus stop.'],
  ['Which bus?', 'Enter the bus your child normally rides.'],
  ['Confirm the stop', 'We picked the closest scheduled stop on each route.'],
  ['Stay in the loop', 'Enable notifications for weather, substitutions and arrival alerts.'],
  ['Transportation Setup', 'Everything look right?'],
];

export default function Setup() {
  const { data, profile, update } = useParent();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [kids, setKids] = useState(profile?.children?.length ? profile.children : [{ id: uid(), name: '' }]);
  const [address, setAddress] = useState(profile?.address?.text || '');
  const [geo, setGeo] = useState(profile?.address?.geo || null);
  const [notif, setNotif] = useState(profile?.prefs?.notifications || false);
  if (!data.ready) return <PageLoader />;

  const next = () => setStep((s) => s + 1);
  const start = () => {
    update({ ...(profile || {}), address: { text: address.trim(), geo }, children: kids.map((k) => ({ ...k, name: k.name.trim() })), prefs: { ...profile?.prefs, notifications: notif } });
    navigate('/');
  };

  return (
    <SetupShell step={step} total={6} title={TITLES[step][0]} subtitle={TITLES[step][1]} onBack={step ? () => setStep(step - 1) : null}>
      {step === 0 && <StepNames kids={kids} setKids={setKids} onNext={next} />}
      {step === 1 && <StepAddress address={address} setAddress={setAddress} setGeo={setGeo} onNext={next} />}
      {step === 2 && <StepBuses kids={kids} setKids={setKids} routes={data.routes} onNext={next} />}
      {step === 3 && <StepStops kids={kids} setKids={setKids} routes={data.routes} geo={geo} onNext={next} />}
      {step === 4 && <StepNotifications enabled={notif} setEnabled={setNotif} onNext={next} />}
      {step === 5 && <StepConfirm kids={kids} routes={data.routes} onStart={start} />}
    </SetupShell>
  );
}