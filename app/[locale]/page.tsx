import Agenda, { type AgendaProps } from './events/page';
export default function Home(props: AgendaProps) {
  return <Agenda {...props} mode="home" />;
}
