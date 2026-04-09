import Calendar from '../components/Calendar';

export default function Home() {
  return (
    <main style={{ minHeight: '100vh', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Calendar />
    </main>
  );
}
