import React, { useEffect, useState } from 'react';

interface ReactionToastProps {
  reaction: {
    senderName: string;
    emoji: string;
    message: string;
    timestamp: number;
  } | null;
}

export const ReactionToast: React.FC<ReactionToastProps> = ({ reaction }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!reaction) return;
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
    }, 4000);
    return () => clearTimeout(timer);
  }, [reaction]);

  if (!visible || !reaction) return null;

  return (
    <div
      id="study-room-reaction-toast"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5 px-4 py-2 rounded-full bg-neutral-900/90 text-white shadow-xl backdrop-blur-md border border-white/10 text-xs font-medium animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      <span className="text-base">{reaction.emoji}</span>
      <span>
        <strong>{reaction.senderName}</strong>: {reaction.message}
      </span>
    </div>
  );
};
