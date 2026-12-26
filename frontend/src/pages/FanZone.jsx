import { MessageSquare } from 'lucide-react';
import ChatBox from '../components/ChatBox';

export default function FanZone() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
          <MessageSquare className="h-7 w-7 text-[#00e676]" />
          Fan Zone
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          React to every boundary and wicket with fellow cricket fans. Prepared for Socket.IO
          real-time chat rooms.
        </p>
      </div>

      <ChatBox />
    </div>
  );
}
