import { Code2, Cpu, Activity, ShieldCheck, Users } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils';

interface TeamMember {
  name: string;
  initials: string;
  role: string;
  specialty: string;
  lead?: boolean;
  icon: typeof Code2;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Ishan Somkuwar',
    initials: 'IS',
    role: 'Technical Head',
    specialty: 'System Architecture, Web Bluetooth BLE & Full-Stack Integration',
    lead: true,
    icon: Code2,
  },
  {
    name: 'Kaustubh Varma',
    initials: 'KV',
    role: 'Embedded Systems Lead',
    specialty: 'ESP32 Firmware, BLE GATT Protocol & Gesture Classification',
    icon: Cpu,
  },
  {
    name: 'Aman Shaikh',
    initials: 'AS',
    role: 'Hardware & Sensor Architect',
    specialty: '5-Finger Flex Sensor Circuitry & ADC Calibration Design',
    icon: Activity,
  },
  {
    name: 'Krishna Yadav',
    initials: 'KY',
    role: 'Integration & QA Engineer',
    specialty: 'Smart Glove Prototyping, Live Hardware Testing & Reliability',
    icon: ShieldCheck,
  },
];

export function TeamFooter() {
  return (
    <footer
      aria-label="Project creators"
      className="mt-6 border-t border-border bg-card/60"
    >
      <div className="mx-auto max-w-screen-xl px-4 py-6 md:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary-text">
              <Users className="h-3.5 w-3.5" />
            </div>
            <div>
              <h2 className="font-heading text-sm font-bold text-foreground">
                Crafted by Team Voxera
              </h2>
              <p className="text-xs text-muted-foreground">
                Turning silent hand gestures into natural spoken words in real time.
              </p>
            </div>
          </div>
          <Badge variant="outline">Team of 4 · SignSpeak</Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map(member => {
            const RoleIcon = member.icon;
            return (
              <div
                key={member.name}
                className={cn(
                  'group flex flex-col justify-between rounded-xl border bg-card p-3.5 shadow-xs transition-colors',
                  member.lead
                    ? 'border-primary/35 hover:border-primary/60'
                    : 'border-border hover:border-primary/30'
                )}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-heading text-xs font-bold tracking-tight',
                        member.lead
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-accent text-primary-text'
                      )}
                      aria-hidden="true"
                    >
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {member.name}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1">
                        <Badge variant={member.lead ? 'default' : 'secondary'}>
                          {member.role}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <RoleIcon
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary-text"
                    aria-hidden="true"
                  />
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                  {member.specialty}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-[11px] text-muted-foreground">
          <span>Voxera SignSpeak · Assistive ESP32 Smart Glove</span>
          <span>Built with ESP32 BLE + Web Bluetooth + Web Speech API</span>
        </div>
      </div>
    </footer>
  );
}
