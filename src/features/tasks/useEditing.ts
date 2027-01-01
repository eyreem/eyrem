import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';

/** What is being changed on a screen, if anything. Android's back button leaves it first. */
export function useEditing<Item>() {
  const [editing, setEditing] = useState<Item | null>(null);

  useEffect(() => {
    if (!editing) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setEditing(null);
      return true;
    });
    return () => back.remove();
  }, [editing]);

  return [editing, setEditing] as const;
}
