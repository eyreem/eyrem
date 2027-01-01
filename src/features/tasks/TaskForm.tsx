import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/design/Button';
import { IconButton } from '@/design/IconButton';
import { useLook } from '@/design/look';
import { MainButton } from '@/design/MainButton';
import { FONTS, Text } from '@/design/Text';

import { dayLabel, type Day } from './day';
import { DayPicker } from './DayPicker';
import { HourButton } from './HourButton';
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

/** Writes a task: its words and, if wanted, its day and the hour it rings. */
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

  const otherDay = dueDate !== today ? dueDate : null;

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
        <View
          style={[
            styles.fill,
            styles.field,
            { backgroundColor: palette.surface, borderColor: palette.edge },
          ]}
        >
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
            style={[styles.fill, styles.input, { color: palette.text }]}
          />
          <HourButton
            time={dueTime}
            onPress={() => (dueTime ? setDueTime(null) : setPicking('hour'))}
          />
        </View>
        <MainButton
          icon={editing ? 'tick' : 'plus'}
          label={editing ? 'Save the task' : 'Add the task'}
          onPress={save}
          successes={saves}
        />
      </View>
      <View style={styles.days}>
        <View style={styles.fill}>
          <Button label="Today" selected={dueDate === today} onPress={() => toggle(today)} />
        </View>
        <View style={styles.fill}>
          <Button
            label={otherDay ? dayLabel(otherDay, today) : 'Pick a day'}
            selected={otherDay !== null}
            onPress={() => setPicking('day')}
          />
        </View>
      </View>
      {picking === 'hour' && (
        <TimePicker
          // An hour without a day is an hour of today.
          isPossible={(time) => !hourHasPassed(dueDate ?? today, time, new Date())}
          onChoose={(time) => {
            setDueDate(dueDate ?? today);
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
            toggle(day);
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
  field: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 26 },
  input: {
    // Browsers give an input a width of its own, too wide for a small screen.
    minWidth: 0,
    minHeight: 50,
    paddingLeft: 16,
    paddingVertical: 8,
    fontFamily: 'Inter_400Regular' satisfies keyof typeof FONTS,
    fontSize: 16,
  },
  // Two equal halves, so a longer date moves nothing. The gap leaves room for the ears of both.
  days: { flexDirection: 'row', gap: 16 },
});
