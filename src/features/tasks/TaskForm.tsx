import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/design/Button';
import { IconButton } from '@/design/IconButton';
import { useLook } from '@/design/look';
import { MainButton } from '@/design/MainButton';
import { FONTS, Text } from '@/design/Text';

import { addDays, dayLabel, type Day } from './day';
import { DayPicker } from './DayPicker';
import { cleanTitle, TITLE_MAX, type Task, type TaskDraft } from './task';
import { hourHasPassed } from './time';
import { TimePicker } from './TimePicker';

type Props = {
  today: Day;
  /** True once it is saved. What was written stays in the form until then. */
  onSave: (draft: TaskDraft) => Promise<boolean>;
  /** The task to change. Without it, the form writes a new one. */
  editing?: { task: Task; onRemove: () => void; onCancel: () => void };
};

/** Writes a task: its words and, if wanted, its day. */
export function TaskForm({ today, onSave, editing }: Props) {
  const { palette } = useLook();
  const [text, setText] = useState(editing?.task.title ?? '');
  const [dueDate, setDueDate] = useState(editing?.task.dueDate ?? null);
  const [dueTime, setDueTime] = useState(editing?.task.dueTime ?? null);
  const [picking, setPicking] = useState<'day' | 'hour' | null>(null);
  const [saves, setSaves] = useState(0);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  // Android's back button hides the keyboard but leaves the field focused, and React Native does
  // not open the keyboard for a field that is focused already. So the field lets go too.
  useEffect(() => {
    const hidden = Keyboard.addListener('keyboardDidHide', () => input.current?.blur());
    return () => hidden.remove();
  }, []);

  const tomorrow = addDays(today, 1);
  const otherDay = dueDate !== null && dueDate !== today && dueDate !== tomorrow ? dueDate : null;

  async function save() {
    const title = cleanTitle(text);
    if (!title) {
      input.current?.focus();
      return;
    }
    if (await onSave({ title, dueDate, dueTime })) {
      // The task is written: leave the room to the list, where it now is.
      Keyboard.dismiss();
      setText('');
      chooseDay(null);
      setSaves((count) => count + 1);
    }
  }

  function chooseDay(day: Day | null) {
    setDueDate(day);
    // An hour alone means nothing.
    if (!day) setDueTime(null);
  }

  // A second tap on the chosen day takes the day away.
  const toggle = (day: Day) => chooseDay(day === dueDate ? null : day);

  return (
    <View style={styles.form}>
      {editing && (
        <View style={styles.line}>
          <Text variant="strong" role="heading" style={styles.fill}>
            Change this task
          </Text>
          <Button label="Remove" onPress={editing.onRemove} />
          <IconButton icon="close" label="Cancel" onPress={editing.onCancel} />
        </View>
      )}
      <View style={styles.line}>
        <TextInput
          ref={input}
          accessibilityLabel="Task"
          placeholder="Add a task…"
          placeholderTextColor={palette.soft}
          value={text}
          onChangeText={setText}
          maxLength={TITLE_MAX}
          autoFocus={Boolean(editing)}
          returnKeyType="done"
          onSubmitEditing={() => {
            // "Done" always closes the keyboard. With nothing written, `save` would open it again.
            if (cleanTitle(text)) void save();
          }}
          selectionColor={palette.accent}
          style={[
            styles.fill,
            styles.input,
            { backgroundColor: palette.surface, borderColor: palette.edge, color: palette.text },
          ]}
        />
        <MainButton
          icon={editing ? 'tick' : 'plus'}
          label={editing ? 'Save the task' : 'Add the task'}
          onPress={save}
          successes={saves}
        />
      </View>
      <View style={styles.days}>
        <Button label="Today" selected={dueDate === today} onPress={() => toggle(today)} />
        <Button label="Tomorrow" selected={dueDate === tomorrow} onPress={() => toggle(tomorrow)} />
        <Button
          label={otherDay ? dayLabel(otherDay, today) : 'Pick a day'}
          selected={otherDay !== null}
          onPress={() => (otherDay ? chooseDay(null) : setPicking('day'))}
        />
        {dueDate && (
          <Button
            label={dueTime ?? 'Ring at…'}
            selected={dueTime !== null}
            onPress={() => (dueTime ? setDueTime(null) : setPicking('hour'))}
          />
        )}
      </View>
      {picking === 'hour' && (
        <TimePicker
          isPossible={(time) => !hourHasPassed(dueDate, time, new Date())}
          onChoose={(time) => {
            setDueTime(time);
            setPicking(null);
          }}
          onClose={() => setPicking(null)}
        />
      )}
      {picking === 'day' && (
        <DayPicker
          chosen={dueDate}
          today={today}
          onChoose={(day) => {
            chooseDay(day);
            setPicking(null);
          }}
          onClose={() => setPicking(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 8, paddingHorizontal: 20 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fill: { flex: 1 },
  input: {
    // Browsers give an input a width of its own, too wide for a small screen.
    minWidth: 0,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 24,
    fontFamily: 'Inter_400Regular' satisfies keyof typeof FONTS,
    fontSize: 16,
  },
  // Wide enough for the ears of two neighbours.
  days: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 8 },
});
