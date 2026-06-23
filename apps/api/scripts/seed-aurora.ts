/**
 * Aurora Riverside Hotel (Bangkok, +07:00) — a second realistic hotel so the
 * product looks multi-tenant. Same shape of messiness as the sample: threads
 * that carry across nights, one free-text relief night (Thai + English), a
 * contradiction, an unauthorized charge, and an after-hours safety case.
 */
import type { RawJsonEvent } from '@dawn-brief/shared';

export const AURORA_EVENTS: RawJsonEvent[] = [
  // ---- Night of 9→10 Jun (morning 2026-06-10) ----
  { id: 'aur_0001', timestamp: '2026-06-09T23:20:00+07:00', type: 'check_in', room: '512', guest: 'Somchai Prasert', description: 'Late check-in, smooth. Deposit THB 2000 pre-authorised on card.', status: 'resolved' },
  { id: 'aur_0002', timestamp: '2026-06-10T00:40:00+07:00', type: 'maintenance', room: null, guest: null, description: 'Guest lift (Lift B) stopped responding on floors 4-7. Out of service, sign placed. Lift A still running. Logged for engineering, could not reach on-call tonight.', status: 'unresolved' },
  { id: 'aur_0003', timestamp: '2026-06-10T01:15:00+07:00', type: 'deposit_issue', room: '318', guest: 'Werner Klein', description: 'Mini-bar charge THB 850 added to folio; guest queried it at desk, said he did not consume. Applied for now, morning team to review against housekeeping check.', status: 'pending' },
  { id: 'aur_0004', timestamp: '2026-06-10T03:05:00+07:00', type: 'complaint', room: '305', guest: null, description: 'Noise from rooftop bar carried to 305. Called bar, music lowered, guest satisfied.', status: 'resolved' },

  // ---- Night of 10→11 Jun (morning 2026-06-11) ----
  { id: 'aur_0005', timestamp: '2026-06-10T23:55:00+07:00', type: 'compliance', room: null, guest: null, description: 'TM30 immigration reporting portal was down most of the night. 3 foreign-guest registrations could not be submitted: rooms 318, 402, 512. Thai law requires submission within 24h of check-in.', status: 'unresolved' },
  { id: 'aur_0006', timestamp: '2026-06-11T00:30:00+07:00', type: 'maintenance', room: '410', guest: 'Priya Sharma', description: 'Aircon dripping water onto floor in 410. Towels down, guest offered move but declined. Needs coil/condensate check in the morning.', status: 'unresolved' },
  { id: 'aur_0007', timestamp: '2026-06-11T02:10:00+07:00', type: 'lost_keycard', room: '226', guest: 'Aiko Tanaka', description: 'Guest lost keycard in the riverside area. Reissued after passport check, old card deactivated.', status: 'resolved' },

  // ---- Night of 12→13 Jun (morning 2026-06-13) ----
  { id: 'aur_0008', timestamp: '2026-06-12T23:40:00+07:00', type: 'maintenance', room: null, guest: null, description: 'Update on Lift B: engineering attended, controller board needs replacing, part ordered from supplier (3-5 days). Lift B remains OUT OF SERVICE. Lift A coping but slow at peak.', status: 'unresolved' },
  { id: 'aur_0009', timestamp: '2026-06-13T00:20:00+07:00', type: 'finance_note', room: '318', guest: 'Werner Klein', description: 'Re: the THB 850 mini-bar charge from 10 Jun. Guest formally disputes it and is threatening a card chargeback. Housekeeping log for that night is inconclusive. Needs a manager decision before checkout on 14 Jun.', status: 'pending' },
  { id: 'aur_0010', timestamp: '2026-06-13T01:05:00+07:00', type: 'compliance', room: null, guest: null, description: 'TM30 portal back online. Backlog of 3 registrations from 10 Jun (rooms 318, 402, 512) still NOT submitted — now past the 24h window. Submit first thing and flag to duty manager.', status: 'unresolved' },
  { id: 'aur_0011', timestamp: '2026-06-13T01:50:00+07:00', type: 'maintenance', room: '410', guest: 'Priya Sharma', description: 'Follow-up on 410 aircon: day shift replaced the condensate pump, tested overnight, no more dripping. Resolved.', status: 'resolved' },
  { id: 'aur_0012', timestamp: '2026-06-13T02:35:00+07:00', type: 'incident', room: '707', guest: 'Daniel O\'Brien', description: 'Guest pressed in-room emergency button, chest pain. Called 1669 ambulance, first-aider attended, guest taken to Bumrungrad conscious. Next of kin in folio notified. Room secured.', status: 'pending' },
  { id: 'aur_0013', timestamp: '2026-06-13T03:30:00+07:00', type: 'damage_report', room: '402', guest: 'Marco Rossi', description: 'Housekeeping reports a burn mark on the desk in 402 after early checkout. Night staff suggests charging THB 4000 to the card on file. No photos logged and no duty-manager approval recorded.', status: 'pending' },
  { id: 'aur_0014', timestamp: '2026-06-13T04:45:00+07:00', type: 'note', room: '512', guest: null, description: 'Guest in 512 requested a 6am taxi to Suvarnabhumi for an early flight; booked with bell desk.', status: 'resolved' },
];

export const AURORA_MD = `# Night logs — Aurora Riverside Hotel

> Relief cover for the night of 11→12 Jun. PMS was intermittent so writing by hand.

## Night of Wed 11 Jun → morning Thu 12 Jun (relief cover)

Fairly steady night. Note a late arrival around midnight in 230, all fine, deposit taken.

A few things to hand over:

- Lift B is still out on floors 4-7, same as the last couple of nights. Put fresh signs up because the old ones fell off. Guests on high floors are grumbling, please chase engineering.

- ห้อง 506 แขกลงมาบอกว่าเซฟในห้องเปิดไม่ได้ พาสปอร์ตกับเงินสดล็อกอยู่ข้างใน เขาต้องเช็คเอาท์เช้านี้ไปสนามบิน ลองรีเซ็ตรหัสแล้วไม่ได้ ต้องรีบตามช่างหรือบริษัทเซฟมาเปิดด่วน.

- Did a walk of the 3rd floor and 312 had the door propped open, bed not slept in and no bags, but the system still shows the guest checked in until Friday. Could be an unrecorded early checkout — someone please reconcile before we keep charging the room.

- Someone from a high floor rang down about the corridor aircon being noisy around 3am, couldn't tell exactly which room and they didn't call back, so I assume it settled.

That's all from me. — relief desk`;
