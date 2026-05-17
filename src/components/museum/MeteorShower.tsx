import { useState, useEffect, useRef } from 'react';

interface Meteor {
  id: number;
  startX: number;
  startY: number;
  length: number;
  duration: number;
  angle: number;
  opacity: number;
}

export function MeteorShower() {
  const [meteors, setMeteors] = useState<Meteor[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const innerTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const spawnMeteor = () => {
      const delay = 6000 + Math.random() * 9000;
      timerRef.current = setTimeout(() => {
        const meteor: Meteor = {
          id: Date.now(),
          startX: Math.random() * 80 + 10,
          startY: Math.random() * 25,
          length: 80 + Math.random() * 120,
          duration: 0.6 + Math.random() * 0.8,
          angle: 25 + Math.random() * 20,
          opacity: 0.5 + Math.random() * 0.5,
        };
        setMeteors(prev => [...prev.slice(-2), meteor]);
        const innerTimer = setTimeout(() => {
          setMeteors(prev => prev.filter(m => m.id !== meteor.id));
        }, (meteor.duration + 0.5) * 1000);
        innerTimersRef.current.push(innerTimer);
        spawnMeteor();
      }, delay);
    };

    spawnMeteor();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      innerTimersRef.current.forEach(t => clearTimeout(t));
    };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {meteors.map(meteor => (
        <div
          key={meteor.id}
          className="meteor-trail"
          style={{
            left: `${meteor.startX}%`,
            top: `${meteor.startY}%`,
            width: meteor.length,
            transform: `rotate(${meteor.angle}deg)`,
            transformOrigin: 'left center',
            animation: `meteor-shoot ${meteor.duration}s ease-out forwards`,
            background: `linear-gradient(90deg,
              rgba(255,255,255,${meteor.opacity}) 0%,
              rgba(255,255,255,${meteor.opacity * 0.4}) 40%,
              rgba(255,255,255,0) 100%)`,
            boxShadow: `0 0 6px rgba(255,255,255,${meteor.opacity * 0.5})`,
          }}
        />
      ))}
    </div>
  );
}
