import { RegisterPage } from '@/components/variants/RegisterPage';

// the register, reading itself as it scrolls, with the amihan drifting behind the title and the booking band
export default function Home() {
  return <RegisterPage mode="reads" wind />;
}
