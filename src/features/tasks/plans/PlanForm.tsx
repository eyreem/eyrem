import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { MainButton } from '@/design/MainButton';
import { TextField, type FieldRef } from '@/design/TextField';

import { FormTop, type FormTopProps } from '../FormTop';
import { cleanTitle } from '../task';
import { NAME_MAX, type Plan } from './plan';

type Props = {
  /** True once it is saved. What was written stays in the form until then. */
  onSave: (name: string) => Promise<boolean>;
  /** The plan to change. Without it, the form names a new one. */
  plan?: Plan;
  top?: FormTopProps;
};

/** Writes the name of a plan. */
export function PlanForm({ onSave, plan, top }: Props) {
  const [text, setText] = useState(plan?.title ?? '');
  const [saves, setSaves] = useState(0);
  const input = useRef<FieldRef>(null);

  async function save() {
    const name = cleanTitle(text, NAME_MAX);
    if (!name) {
      input.current?.focus();
      return;
    }
    if (await onSave(name)) {
      Keyboard.dismiss();
      setText('');
      setSaves((count) => count + 1);
    }
  }

  return (
    <View style={styles.form}>
      {top && <FormTop {...top} />}
      <View style={styles.line}>
        <TextField
          ref={input}
          label="Plan"
          placeholder={plan ? 'Its name' : 'Name a new plan'}
          value={text}
          onChange={setText}
          max={NAME_MAX}
          autoFocus={Boolean(plan)}
          onDone={() => {
            // "Done" always closes the keyboard. With nothing written, `save` would open it again.
            if (cleanTitle(text, NAME_MAX)) void save();
          }}
        />
        <MainButton
          icon={plan ? 'tick' : 'plus'}
          label={plan ? 'Save the plan' : 'Add the plan'}
          onPress={save}
          successes={saves}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 10, paddingTop: 8, paddingHorizontal: 20 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
