import Agenda, { type AgendaProps } from '../events/page';
export default function Nightlife(props: AgendaProps) {
  return <Agenda {...props} mode="nightlife" />;
}
