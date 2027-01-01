// A browser has no safe place for a secret, so the preview forgets the code with the page.

let kept: string | null = null;

export const readCode = async (): Promise<string | null> => kept;
export const saveCode = async (code: string): Promise<void> => {
  kept = code;
};
export const forgetCode = async (): Promise<void> => {
  kept = null;
};
