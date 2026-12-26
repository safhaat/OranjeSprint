import { useState } from 'react';
import { Ear, Gamepad2, Layers, Magnet } from 'lucide-react';
import { DeHetRush } from '../components/games/DeHetRush';
import { VerbMagnet } from '../components/games/VerbMagnet';
import { PhonemeSniper } from '../components/games/PhonemeSniper';

type GameId = 'rush' | 'magnet' | 'sniper';

const GAMES: { id: GameId; label: string; sub: string; icon: React.ReactNode; color: string }[] = [
  { id: 'rush', label: 'de/het Rush', sub: '45 seconden, combo x5', icon: <Layers size={18} />, color: 'orange' },
  { id: 'magnet', label: 'Verb Magnet', sub: 'Syntax Surgery', icon: <Magnet size={18} />, color: 'purple' },
  { id: 'sniper', label: 'Phoneme Sniper', sub: 'ui / eu / uu / oe', icon: <Ear size={18} />, color: 'sky' },
];

export function Arcade() {
  const [game, setGame] = useState<GameId>('rush');

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-28 pt-4">
      <div className="flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brandPurple/15 text-brandPurple">
          <Gamepad2 size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-black leading-tight text-ink">Arcade</h1>
          <p className="text-xs font-bold text-muted">Korte spellen voor tussendoor. Geen streak-risico, wel scherper worden.</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {GAMES.map((g) => {
          const active = game === g.id;
          const activeCls =
            g.color === 'orange'
              ? 'border-brandOrangeDark bg-brandOrange text-white'
              : g.color === 'purple'
                ? 'border-brandPurpleDark bg-brandPurple text-white'
                : 'border-brandSkyDark bg-brandSky text-white';
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setGame(g.id)}
              className={`press3d flex flex-col items-center gap-0.5 rounded-2xl border-2 px-2 py-2.5 text-center ${active ? activeCls : 'border-line bg-surface text-muted'}`}
            >
              {g.icon}
              <span className="text-[11px] font-black leading-tight">{g.label}</span>
              <span className={`text-[9px] font-bold leading-tight ${active ? 'text-white/80' : 'text-muted'}`}>{g.sub}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        {game === 'rush' && <DeHetRush />}
        {game === 'magnet' && <VerbMagnet />}
        {game === 'sniper' && <PhonemeSniper />}
      </div>

      <p className="mt-4 text-center text-[11px] font-bold text-muted">
        Tip: gebruik de Arcade als opwarmer vóór je dagelijkse sessie of als je maar 3 minuten hebt.
      </p>
    </div>
  );
}
