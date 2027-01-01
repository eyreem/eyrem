import { useState } from 'react';

import { useBackButton } from '@/design/screen';

/** What is being changed on a screen, if anything. Android's back button leaves it first. */
export function useEditing<Item>() {
  const [editing, setEditing] = useState<Item | null>(null);
  useBackButton(editing ? () => setEditing(null) : null);
  return [editing, setEditing] as const;
}
