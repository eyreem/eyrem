import { Chat } from '@/features/chat/Chat';
import { Connect } from '@/features/chat/Connect';
import { useAccess } from '@/features/chat/useAccess';

export default function ChatScreen() {
  const { code, problem, connect, refused } = useAccess();

  // The phone finds its code in an instant. Nothing is shown before, so nothing flashes.
  if (code === undefined) return null;
  if (code === null) return <Connect problem={problem} onConnect={connect} />;
  return <Chat code={code} onRefused={refused} />;
}
