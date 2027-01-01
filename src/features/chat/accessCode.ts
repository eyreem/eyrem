import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';

// The code that opens the server. The phone keeps it encrypted, apart from everything else.

const KEY = 'server_code';

export const readCode = (): Promise<string | null> => getItemAsync(KEY);
export const saveCode = (code: string): Promise<void> => setItemAsync(KEY, code);
export const forgetCode = (): Promise<void> => deleteItemAsync(KEY);
