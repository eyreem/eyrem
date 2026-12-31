import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { dayOf, type Day } from './day';

const CHECK_EVERY_MS = 60_000;

/** The day it is, even when the app stays open past midnight or the phone changes time zone. */
export function useToday(): Day {
  const [today, setToday] = useState(() => dayOf(new Date()));

  useEffect(() => {
    const look = () => setToday(dayOf(new Date()));
    const timer = setInterval(look, CHECK_EVERY_MS);
    const app = AppState.addEventListener('change', look);

    return () => {
      clearInterval(timer);
      app.remove();
    };
  }, []);

  return today;
}
