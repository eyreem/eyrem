import { useCallback, useEffect, useState } from 'react';

import { forgetCode, readCode, saveCode } from './accessCode';
import { checkCode } from './chatClient';

/** Why the code is asked for again, or nothing when it is the first time. */
export type ConnectProblem = 'wrong' | 'offline' | 'not saved' | 'refused';

/** A code is easier to copy in small groups, so the spaces between them do not count. */
const cleanCode = (typed: string) => typed.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * The code that opens the server. It is saved only after the person agreed to what leaves the
 * phone, so a phone that has one may send.
 */
export function useAccess() {
  /** Undefined until the phone has been asked. */
  const [code, setCode] = useState<string | null>();
  const [problem, setProblem] = useState<ConnectProblem | null>(null);

  useEffect(() => {
    readCode().then(setCode, (error: unknown) => {
      console.warn('The code could not be read', error);
      setCode(null);
    });
  }, []);

  return {
    code,
    problem,

    connect: async (typed: string) => {
      const next = cleanCode(typed);
      const answer = next ? await checkCode(next) : 'wrong';
      if (answer !== 'right') {
        setProblem(answer);
        return;
      }
      try {
        await saveCode(next);
      } catch (error) {
        console.warn('The code could not be saved', error);
        setProblem('not saved');
        return;
      }
      setProblem(null);
      setCode(next);
    },

    /** The server does not know this code any more. */
    refused: useCallback(() => {
      setProblem('refused');
      setCode(null);
      forgetCode().catch((error: unknown) => console.warn('The code could not be erased', error));
    }, []),
  };
}
